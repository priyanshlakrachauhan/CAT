'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import Button from '@/components/ui/Button'
import { ArrowLeft, Clock, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import type { ReadingComprehension, RCQuestion } from '@/types'

interface RCQuizClientProps {
  rc: ReadingComprehension & { rc_questions: RCQuestion[] }
  userId: string
  previousScore: number | null
}

const optionLetters = ['A', 'B', 'C', 'D']

export default function RCQuizClient({ rc, userId, previousScore }: RCQuizClientProps) {
  const router = useRouter()
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [saving, setSaving] = useState(false)

  const questions = rc.rc_questions ?? []

  const handleSelect = (qId: string, optIdx: number) => {
    if (submitted) return
    setAnswers(prev => ({ ...prev, [qId]: optIdx }))
  }

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      toast.error('Please answer all questions before submitting.')
      return
    }
    setSaving(true)
    const correct = questions.filter(q => answers[q.id] === q.correct_answer).length
    setScore(correct)
    setSubmitted(true)

    try {
      const supabase = createClient()
      await supabase.from('user_rc_progress').upsert({
        user_id: userId,
        rc_id: rc.id,
        score: correct,
        total: questions.length,
        completed_at: new Date().toISOString(),
      })
      const xp = correct * 30
      try { await supabase.rpc('increment_xp', { user_id: userId, amount: xp }) } catch { /* xp optional */ }
      toast.success(`RC completed! +${xp} XP`)
    } catch {
      toast.error('Failed to save progress')
    } finally {
      setSaving(false)
    }
  }

  const diffBadge = {
    easy: 'bg-green-900/40 text-green-400 border-green-700/40',
    medium: 'bg-yellow-900/40 text-yellow-400 border-yellow-700/40',
    hard: 'bg-red-900/40 text-red-400 border-red-700/40',
  }[rc.difficulty]

  return (
    <div className="max-w-4xl mx-auto py-4 animate-slide-up">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-white/10 text-slate-400 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xl">🔥</span>
            <h1 className="font-fantasy text-xl font-bold text-fire-light truncate">{rc.title}</h1>
            <span className={`text-xs border rounded-full px-2 py-0.5 ${diffBadge}`}>{rc.difficulty}</span>
            {previousScore !== null && (
              <span className="text-xs text-slate-500">Previous: {previousScore}/{questions.length}</span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Source: {rc.source}</p>
        </div>
      </div>

      {submitted && (
        <div className={`mb-6 rounded-2xl border p-5 text-center ${score >= questions.length * 0.7 ? 'border-green-500/40 bg-green-900/20' : 'border-orange-500/40 bg-orange-900/20'}`}>
          <div className="text-4xl mb-2">{score >= questions.length * 0.7 ? '🏆' : '📚'}</div>
          <div className="font-fantasy text-2xl font-bold text-white mb-1">
            {score} / {questions.length} Correct
          </div>
          <div className="text-slate-400 text-sm">
            {Math.round((score / questions.length) * 100)}% accuracy
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Passage */}
        <div className="fire-card rounded-2xl p-6 lg:sticky lg:top-20 lg:self-start max-h-[70vh] overflow-y-auto">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-fire-light" />
            <span className="text-sm font-semibold text-fire-light">Reading Passage</span>
          </div>
          <div className="text-slate-300 text-sm leading-7 whitespace-pre-wrap">
            {rc.passage}
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-5">
          {questions.map((q, qi) => {
            const selected = answers[q.id]
            const isCorrect = submitted && selected === q.correct_answer
            const isWrong = submitted && selected !== undefined && selected !== q.correct_answer

            return (
              <div
                key={q.id}
                className={`rounded-xl border p-5 transition-all duration-200 ${
                  submitted
                    ? isCorrect ? 'border-green-500/40 bg-green-900/10' : 'border-red-500/30 bg-red-900/10'
                    : 'border-white/10 bg-white/5'
                }`}
              >
                <div className="flex items-start gap-2 mb-4">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-fire-mid/40 flex items-center justify-center text-xs font-bold text-fire-light">
                    {qi + 1}
                  </span>
                  <p className="text-sm text-white leading-relaxed">{q.question}</p>
                </div>

                <div className="space-y-2">
                  {q.options.map((opt, oi) => {
                    const isSelected = selected === oi
                    const isCorrectOpt = oi === q.correct_answer

                    let cls = 'answer-option text-sm'
                    if (submitted) {
                      if (isCorrectOpt) cls = 'answer-option correct text-sm'
                      else if (isSelected && !isCorrectOpt) cls = 'answer-option incorrect text-sm'
                      else cls = 'answer-option opacity-40 text-sm cursor-default'
                    } else if (isSelected) {
                      cls = 'answer-option selected text-sm'
                    }

                    return (
                      <button key={oi} onClick={() => handleSelect(q.id, oi)} className={cls} disabled={submitted}>
                        <span className="flex items-start gap-2">
                          <span className={`flex-shrink-0 w-6 h-6 rounded border flex items-center justify-center text-xs font-bold mt-0.5 ${
                            submitted && isCorrectOpt ? 'bg-green-500 border-green-500 text-white' :
                            submitted && isSelected ? 'bg-red-500 border-red-500 text-white' :
                            isSelected ? 'bg-purple-600 border-purple-600 text-white' :
                            'border-white/20 text-slate-400'
                          }`}>{optionLetters[oi]}</span>
                          {opt}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {submitted && q.explanation && (
                  <div className="mt-3 p-3 rounded-lg bg-blue-900/20 border border-blue-500/20">
                    <p className="text-xs text-blue-300 font-semibold mb-0.5">💡 Explanation</p>
                    <p className="text-xs text-slate-400">{q.explanation}</p>
                  </div>
                )}

                {submitted && (
                  <div className="flex items-center gap-1.5 mt-2">
                    <CheckCircle className={`w-4 h-4 ${isCorrect ? 'text-green-400' : isWrong ? 'text-red-400' : 'text-slate-500'}`} />
                    <span className={`text-xs ${isCorrect ? 'text-green-400' : isWrong ? 'text-red-400' : 'text-slate-500'}`}>
                      {isCorrect ? 'Correct!' : isWrong ? 'Incorrect' : 'Not attempted'}
                    </span>
                  </div>
                )}
              </div>
            )
          })}

          {!submitted && questions.length > 0 && (
            <Button
              variant="fire"
              fullWidth
              size="lg"
              onClick={handleSubmit}
              loading={saving}
              disabled={Object.keys(answers).length < questions.length}
            >
              🔥 Submit Answers ({Object.keys(answers).length}/{questions.length})
            </Button>
          )}

          {submitted && (
            <Button variant="secondary" fullWidth onClick={() => router.push('/fire-world')}>
              ← Back to Fire World
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
