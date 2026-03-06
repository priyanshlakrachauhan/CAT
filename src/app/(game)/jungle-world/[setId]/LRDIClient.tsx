'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import { ArrowLeft, ArrowRight, CheckCircle, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'
import type { LRDISet, LRDIQuestion } from '@/types'

interface LRDIClientProps {
  set: LRDISet
  questions: LRDIQuestion[]
  userId: string
  previousAttempt: { correct_count: number; passed: boolean } | null
}

const optionLetters = ['A', 'B', 'C', 'D', 'E']

export default function LRDIClient({ set, questions, userId, previousAttempt }: LRDIClientProps) {
  const router = useRouter()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const [saving, setSaving] = useState(false)
  const [showPassage, setShowPassage] = useState(true)

  const current = questions[currentIndex]
  const isLast = currentIndex === questions.length - 1

  const handleSelect = (optIdx: number) => {
    if (submitted) return
    setAnswers(prev => ({ ...prev, [current.id]: optIdx }))
  }

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      toast.error('Please answer all 5 questions.')
      return
    }
    setSaving(true)
    const correct = questions.filter(q => answers[q.id] === q.correct_answer).length
    setCorrectCount(correct)
    setSubmitted(true)

    try {
      const supabase = createClient()
      await supabase.from('user_lrdi_progress').upsert({
        user_id: userId,
        set_id: set.id,
        correct_count: correct,
        passed: correct >= 3,
        completed_at: new Date().toISOString(),
      })
      const xp = correct * 40
      try { await supabase.rpc('increment_xp', { user_id: userId, amount: xp }) } catch { /* xp optional */ }
      if (correct >= 3) toast.success(`🌿 Set cleared! +${xp} XP earned!`)
      else toast.error(`You got ${correct}/5. Need 3 to clear. Keep trying!`)
    } catch {
      toast.error('Failed to save progress')
    } finally {
      setSaving(false)
    }
  }

  const passed = submitted && correctCount >= 3

  return (
    <div className="max-w-4xl mx-auto py-4 animate-slide-up">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-white/10 text-slate-400 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="font-fantasy text-xl font-bold gradient-text-jungle">{set.title}</h1>
          <p className="text-xs text-slate-400 mt-0.5">{set.description}</p>
        </div>
        {previousAttempt && (
          <div className="text-xs text-slate-500">
            Previous: {previousAttempt.correct_count}/5 {previousAttempt.passed ? '✓' : '✗'}
          </div>
        )}
      </div>

      {/* Results */}
      {submitted && (
        <div className={cn(
          'mb-6 rounded-2xl border p-6 text-center animate-scale-in',
          passed ? 'border-jungle-mid/50 bg-jungle-deep/40' : 'border-red-500/30 bg-red-900/15'
        )}>
          <div className="text-5xl mb-3">{passed ? '🏆' : '🌿'}</div>
          <h2 className="font-fantasy text-2xl font-bold text-white mb-1">
            {passed ? 'Set Cleared!' : 'Not Quite There'}
          </h2>
          <p className="text-slate-400 text-sm mb-3">
            {passed
              ? `Excellent! You answered ${correctCount}/5 correctly.`
              : `You got ${correctCount}/5. You need at least 3 to clear.`}
          </p>
          <div className="flex gap-3 justify-center mt-4">
            <Button variant="secondary" onClick={() => router.push('/jungle-world')}>
              ← Jungle World
            </Button>
            {!passed && (
              <Button variant="jungle" onClick={() => {
                setAnswers({})
                setSubmitted(false)
                setCurrentIndex(0)
              }}>
                🌿 Try Again
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Passage panel */}
        <div className="lg:col-span-2">
          <button
            onClick={() => setShowPassage(s => !s)}
            className="flex items-center gap-2 text-sm text-jungle-light mb-3 hover:text-white transition-colors"
          >
            {showPassage ? '▼' : '▶'} Data / Passage
          </button>
          {showPassage && (
            <div className="jungle-card rounded-2xl p-5 max-h-[50vh] overflow-y-auto text-sm text-slate-300 leading-7">
              {set.data_passage}
            </div>
          )}

          {/* Question navigator */}
          <div className="mt-4">
            <p className="text-xs text-slate-500 mb-2">Questions</p>
            <div className="flex gap-2">
              {questions.map((q, i) => {
                const attempted = answers[q.id] !== undefined
                const correct = submitted && answers[q.id] === q.correct_answer
                const wrong = submitted && answers[q.id] !== q.correct_answer
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(i)}
                    className={cn(
                      'w-9 h-9 rounded-lg text-sm font-bold transition-all border',
                      i === currentIndex && 'ring-2 ring-jungle-light',
                      correct ? 'bg-green-600 text-white border-green-600' :
                      wrong ? 'bg-red-700 text-white border-red-700' :
                      attempted ? 'bg-jungle-mid text-white border-jungle-mid' :
                      'bg-white/10 text-slate-400 border-white/10'
                    )}
                  >
                    {i + 1}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Question area */}
        <div className="lg:col-span-3">
          {/* Progress */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Question {currentIndex + 1} of {questions.length}</span>
              <span>{Object.keys(answers).length} answered</span>
            </div>
            <ProgressBar value={Object.keys(answers).length} max={questions.length} color="jungle" size="sm" />
          </div>

          {current && (
            <div className="jungle-card rounded-2xl p-5">
              {/* Question */}
              <div className="mb-5">
                <p className="text-white leading-relaxed">{current.question}</p>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {current.options.map((opt, oi) => {
                  const isSelected = answers[current.id] === oi
                  const isCorrect = submitted && oi === current.correct_answer
                  const isWrong = submitted && isSelected && oi !== current.correct_answer

                  return (
                    <button
                      key={oi}
                      onClick={() => handleSelect(oi)}
                      disabled={submitted}
                      className={cn(
                        'answer-option w-full text-left',
                        isCorrect ? 'correct' : isWrong ? 'incorrect' : isSelected ? 'selected' : '',
                        submitted && !isCorrect && !isSelected && 'opacity-40 cursor-default'
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <span className={cn(
                          'flex-shrink-0 w-7 h-7 rounded border flex items-center justify-center text-xs font-bold',
                          isCorrect ? 'bg-green-500 border-green-500 text-white' :
                          isWrong ? 'bg-red-600 border-red-600 text-white' :
                          isSelected ? 'bg-purple-600 border-purple-600 text-white' :
                          'border-white/20 text-slate-400'
                        )}>
                          {optionLetters[oi]}
                        </span>
                        {opt}
                        {submitted && isCorrect && <CheckCircle className="w-4 h-4 text-green-400 ml-auto flex-shrink-0" />}
                        {submitted && isWrong && <XCircle className="w-4 h-4 text-red-400 ml-auto flex-shrink-0" />}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Explanation */}
              {submitted && current.explanation && (
                <div className="mt-4 p-3 rounded-lg bg-blue-900/20 border border-blue-500/20">
                  <p className="text-xs text-blue-300 font-semibold mb-1">💡 Explanation</p>
                  <p className="text-xs text-slate-400">{current.explanation}</p>
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 mt-4">
            <Button
              variant="secondary"
              onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              Prev
            </Button>

            {!isLast ? (
              <Button
                variant="jungle"
                fullWidth
                onClick={() => setCurrentIndex(i => i + 1)}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Next
              </Button>
            ) : !submitted ? (
              <Button
                variant="jungle"
                fullWidth
                loading={saving}
                onClick={handleSubmit}
                disabled={Object.keys(answers).length < questions.length}
              >
                🌿 Submit Batch ({Object.keys(answers).length}/5)
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
