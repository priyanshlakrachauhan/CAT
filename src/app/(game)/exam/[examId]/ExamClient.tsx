'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import { formatTime } from '@/lib/utils'
import { Clock, AlertTriangle, ChevronLeft, ChevronRight, Flag } from 'lucide-react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'
import type { ExamPaper, ExamQuestion } from '@/types'

interface ExamClientProps {
  exam: ExamPaper
  questions: ExamQuestion[]
  userId: string
  previousAttempt: { score: number; submitted_at: string } | null
}

type QuestionStatus = 'unattempted' | 'answered' | 'marked' | 'skipped'

const SECTION_ORDER: ('varc' | 'lrdi' | 'qa')[] = ['varc', 'lrdi', 'qa']
const SECTION_LABELS = { varc: '🔥 VARC', lrdi: '🌿 LRDI', qa: '❄️ QA' }

export default function ExamClient({ exam, questions, userId, previousAttempt }: ExamClientProps) {
  const router = useRouter()
  const [started, setStarted] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [currentSection, setCurrentSection] = useState<'varc' | 'lrdi' | 'qa'>('varc')
  const [currentQIndex, setCurrentQIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [statuses, setStatuses] = useState<Record<string, QuestionStatus>>({})
  const [markedForReview, setMarkedForReview] = useState<Set<string>>(new Set())
  const [timeLeft, setTimeLeft] = useState(exam.duration_minutes * 60)
  const [score, setScore] = useState<number | null>(null)
  const [sectionScores, setSectionScores] = useState<Record<string, number>>({})
  const [saving, setSaving] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const sectionQs = (section: string) => questions.filter(q => q.section === section)
  const currentSectionQs = sectionQs(currentSection)
  const currentQ = currentSectionQs[currentQIndex]

  // Timer
  useEffect(() => {
    if (!started || submitted) return
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current!)
          handleSubmit()
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, submitted])

  const handleAnswer = (optIdx: number) => {
    if (!currentQ || submitted) return
    setAnswers(prev => ({ ...prev, [currentQ.id]: optIdx }))
    setStatuses(prev => ({ ...prev, [currentQ.id]: 'answered' }))
  }

  const handleMarkReview = () => {
    if (!currentQ) return
    setMarkedForReview(prev => {
      const next = new Set(prev)
      if (next.has(currentQ.id)) next.delete(currentQ.id)
      else next.add(currentQ.id)
      return next
    })
    setStatuses(prev => ({
      ...prev,
      [currentQ.id]: markedForReview.has(currentQ.id) ? (answers[currentQ.id] !== undefined ? 'answered' : 'unattempted') : 'marked',
    }))
  }

  const handleSubmit = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current)
    setSaving(true)
    setShowConfirm(false)

    const correct = questions.filter(q => answers[q.id] === q.correct_answer).length
    const sScores: Record<string, number> = {}
    SECTION_ORDER.forEach(sec => {
      const secQs = sectionQs(sec)
      sScores[sec] = secQs.filter(q => answers[q.id] === q.correct_answer).length
    })

    setScore(correct)
    setSectionScores(sScores)
    setSubmitted(true)

    try {
      const supabase = createClient()
      await supabase.from('exam_attempts').insert({
        user_id: userId,
        exam_id: exam.id,
        answers,
        score: correct,
        section_scores: sScores,
        started_at: new Date(Date.now() - (exam.duration_minutes * 60 - timeLeft) * 1000).toISOString(),
        submitted_at: new Date().toISOString(),
      })
      const xp = correct * 20
      try { await supabase.rpc('increment_xp', { user_id: userId, amount: xp }) } catch { /* xp optional */ }
      toast.success(`Exam submitted! Score: ${correct}/${questions.length} • +${xp} XP`)
    } catch {
      toast.error('Failed to save exam attempt')
    } finally {
      setSaving(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, questions, userId, exam.id, timeLeft, exam.duration_minutes])

  const getStatus = (qId: string): QuestionStatus => {
    if (markedForReview.has(qId)) return 'marked'
    return statuses[qId] ?? 'unattempted'
  }

  const paletteColor = (status: QuestionStatus, isCurrent: boolean) => cn(
    'q-palette-btn',
    status === 'answered' && 'answered',
    status === 'marked' && 'marked',
    status === 'skipped' && 'skipped',
    status === 'unattempted' && 'unattempted',
    isCurrent && 'current'
  )

  if (!started) {
    return (
      <div className="max-w-2xl mx-auto py-8 text-center animate-slide-up space-y-6">
        <div className="text-6xl animate-float">📜</div>
        <h1 className="font-fantasy text-3xl font-bold text-white">{exam.title}</h1>
        <p className="text-slate-400">{exam.description}</p>

        {previousAttempt && (
          <div className="rounded-xl border border-green-500/30 bg-green-900/15 p-4">
            <p className="text-sm text-green-400">
              Previous score: <strong>{previousAttempt.score}/{exam.total_questions}</strong> on {new Date(previousAttempt.submitted_at).toLocaleDateString()}
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-amber-500/30 bg-amber-900/15 p-6 text-left space-y-3">
          <h2 className="font-fantasy font-bold text-amber-300 mb-4">⚔️ Exam Rules</h2>
          {[
            `Duration: ${exam.duration_minutes} minutes`,
            `Total Questions: ${exam.total_questions}`,
            'Sections: VARC → LRDI → QA (switch freely)',
            '+1 mark for correct, 0 for unattempted',
            'Timer starts when you click Enter Exam Hall',
          ].map(rule => (
            <div key={rule} className="flex items-start gap-2 text-sm text-slate-300">
              <span className="text-amber-400 flex-shrink-0">•</span>
              {rule}
            </div>
          ))}
        </div>

        <Button variant="gold" size="xl" fullWidth onClick={() => setStarted(true)}>
          ⚔️ Enter Exam Hall
        </Button>
        <Button variant="secondary" onClick={() => router.back()}>← Back</Button>
      </div>
    )
  }

  if (submitted) {
    const pct = questions.length > 0 ? Math.round(((score ?? 0) / questions.length) * 100) : 0
    return (
      <div className="max-w-2xl mx-auto py-8 text-center animate-slide-up space-y-6">
        <div className="text-6xl animate-float">{pct >= 80 ? '🏆' : pct >= 60 ? '🌟' : '📖'}</div>
        <h1 className="font-fantasy text-3xl font-bold text-white">Exam Complete!</h1>

        <div className="rounded-2xl border border-amber-500/30 bg-amber-900/15 p-8">
          <div className="font-fantasy text-5xl font-bold text-amber-400 mb-2">{score}</div>
          <div className="text-slate-400 mb-4">out of {questions.length} ({pct}%)</div>

          <div className="grid grid-cols-3 gap-3 mt-4">
            {SECTION_ORDER.map(sec => (
              <div key={sec} className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="text-lg mb-1">{sec === 'varc' ? '🔥' : sec === 'lrdi' ? '🌿' : '❄️'}</div>
                <div className="font-fantasy font-bold text-white">{sectionScores[sec] ?? 0}</div>
                <div className="text-xs text-slate-500">{sec.toUpperCase()}</div>
              </div>
            ))}
          </div>
        </div>

        <Button variant="primary" fullWidth onClick={() => router.push('/exam')}>
          ← Back to Exam Hall
        </Button>
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col">
      {/* Exam Toolbar */}
      <div className="flex items-center justify-between bg-fantasy-darker border-b border-white/10 px-4 py-2 flex-shrink-0">
        {/* Section tabs */}
        <div className="flex gap-1">
          {SECTION_ORDER.map(sec => (
            <button
              key={sec}
              onClick={() => { setCurrentSection(sec); setCurrentQIndex(0) }}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors',
                currentSection === sec ? 'bg-purple-700 text-white' : 'text-slate-400 hover:text-white hover:bg-white/8'
              )}
            >
              {SECTION_LABELS[sec]} ({sectionQs(sec).filter(q => answers[q.id] !== undefined).length}/{sectionQs(sec).length})
            </button>
          ))}
        </div>

        {/* Timer */}
        <div className={cn(
          'flex items-center gap-2 font-fantasy font-bold text-lg px-3 py-1.5 rounded-lg',
          timeLeft < 300 ? 'text-red-400 bg-red-900/20 animate-pulse' : 'text-amber-400'
        )}>
          <Clock className="w-5 h-5" />
          {formatTime(timeLeft)}
        </div>

        <Button variant="danger" size="sm" onClick={() => setShowConfirm(true)} loading={saving}>
          Submit
        </Button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Question area */}
        <div className="flex-1 overflow-y-auto p-6">
          {currentQ ? (
            <div className="max-w-2xl mx-auto space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">
                  Q{currentQIndex + 1} of {currentSectionQs.length} ({currentSection.toUpperCase()})
                </span>
                <ProgressBar value={currentQIndex + 1} max={currentSectionQs.length} color={currentSection === 'qa' ? 'ice' : currentSection === 'varc' ? 'fire' : 'jungle'} size="xs" className="w-24" />
              </div>

              <div className="rounded-xl border border-white/15 bg-white/5 p-5">
                <p className="text-white leading-relaxed">{currentQ.question}</p>
              </div>

              <div className="space-y-2.5">
                {currentQ.options.map((opt, oi) => (
                  <button
                    key={oi}
                    onClick={() => handleAnswer(oi)}
                    className={cn('answer-option', answers[currentQ.id] === oi && 'selected')}
                  >
                    <span className="flex items-start gap-3">
                      <span className={cn(
                        'flex-shrink-0 w-7 h-7 rounded-lg border flex items-center justify-center text-sm font-bold',
                        answers[currentQ.id] === oi
                          ? 'bg-purple-600 border-purple-600 text-white'
                          : 'border-white/20 text-slate-400'
                      )}>
                        {['A','B','C','D','E'][oi]}
                      </span>
                      {opt}
                    </span>
                  </button>
                ))}
              </div>

              {/* Nav */}
              <div className="flex items-center gap-3">
                <Button variant="secondary" size="sm" onClick={() => setCurrentQIndex(i => Math.max(0, i - 1))} disabled={currentQIndex === 0} leftIcon={<ChevronLeft className="w-4 h-4" />}>Prev</Button>
                <button onClick={handleMarkReview} className={cn('flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg border transition-colors', markedForReview.has(currentQ.id) ? 'border-purple-500 text-purple-400 bg-purple-900/20' : 'border-white/10 text-slate-400 hover:text-white')}>
                  <Flag className="w-4 h-4" />
                  {markedForReview.has(currentQ.id) ? 'Unmark' : 'Mark'}
                </button>
                <Button variant="secondary" size="sm" onClick={() => setCurrentQIndex(i => Math.min(currentSectionQs.length - 1, i + 1))} disabled={currentQIndex === currentSectionQs.length - 1} rightIcon={<ChevronRight className="w-4 h-4" />} className="ml-auto">Next</Button>
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-500 py-20">No questions in this section</div>
          )}
        </div>

        {/* Question Palette */}
        <div className="w-56 flex-shrink-0 border-l border-white/10 bg-fantasy-darker/50 overflow-y-auto p-4">
          <p className="text-xs text-slate-500 mb-3 font-semibold uppercase tracking-wider">Question Palette</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {currentSectionQs.map((q, i) => (
              <button
                key={q.id}
                onClick={() => setCurrentQIndex(i)}
                className={paletteColor(getStatus(q.id), i === currentQIndex)}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {/* Legend */}
          <div className="space-y-1.5 text-xs">
            {[
              { color: 'bg-green-600', label: 'Answered' },
              { color: 'bg-purple-600', label: 'Marked' },
              { color: 'bg-white/10', label: 'Not visited' },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-2 text-slate-500">
                <div className={cn('w-4 h-4 rounded', l.color)} />
                {l.label}
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-white/10 text-xs text-slate-500 space-y-1">
            <div>Answered: {Object.keys(answers).length}</div>
            <div>Remaining: {questions.length - Object.keys(answers).length}</div>
          </div>
        </div>
      </div>

      {/* Confirm submit modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl border border-red-500/30 bg-fantasy-darker p-6 max-w-sm w-full animate-scale-in">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-400" />
              <h3 className="font-fantasy text-lg font-bold text-white">Submit Exam?</h3>
            </div>
            <p className="text-sm text-slate-400 mb-5">
              You have answered {Object.keys(answers).length} of {questions.length} questions.
              This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <Button variant="secondary" fullWidth onClick={() => setShowConfirm(false)}>Cancel</Button>
              <Button variant="danger" fullWidth onClick={handleSubmit} loading={saving}>Submit</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
