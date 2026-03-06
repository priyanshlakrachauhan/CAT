'use client'

import { useState, useCallback } from 'react'
import { cn } from '@/lib/utils'
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import { Clock, ChevronRight, Lightbulb } from 'lucide-react'
import type { Question, Answer } from '@/types'

interface QuizInterfaceProps {
  questions: Question[]
  onComplete: (answers: Answer[], score: number, stars: number) => void
  worldColor?: 'ice' | 'fire' | 'jungle' | 'purple'
  showTimer?: boolean
  enableHints?: boolean
}

const colorAccent: Record<string, string> = {
  ice: 'border-ice-mid text-ice-light',
  fire: 'border-fire-mid text-fire-light',
  jungle: 'border-jungle-mid text-jungle-light',
  purple: 'border-purple-500 text-purple-400',
}

const optionLetters = ['A', 'B', 'C', 'D', 'E']

export default function QuizInterface({
  questions,
  onComplete,
  worldColor = 'purple',
  showTimer = true,
  enableHints = false,
}: QuizInterfaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [hint, setHint] = useState<string | null>(null)
  const [loadingHint, setLoadingHint] = useState(false)

  const currentQuestion = questions[currentIndex]
  const isLast = currentIndex === questions.length - 1
  const accentClass = colorAccent[worldColor] || colorAccent.purple

  const handleSelect = (idx: number) => {
    if (showResult) return
    setSelectedOption(idx)
  }

  const handleNext = useCallback(() => {
    if (selectedOption === null) return
    const isCorrect = selectedOption === currentQuestion.correct_answer
    const newAnswer: Answer = {
      question_id: currentQuestion.id,
      selected_option: selectedOption,
      is_correct: isCorrect,
    }
    const newAnswers = [...answers, newAnswer]
    setAnswers(newAnswers)
    setShowResult(true)

    setTimeout(() => {
      if (isLast) {
        const score = newAnswers.filter(a => a.is_correct).length
        const pct = (score / questions.length) * 100
        const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0
        onComplete(newAnswers, score, stars)
      } else {
        setCurrentIndex(i => i + 1)
        setSelectedOption(null)
        setShowResult(false)
        setHint(null)
      }
    }, 1200)
  }, [selectedOption, currentQuestion, answers, isLast, questions.length, onComplete])

  const fetchHint = async () => {
    setLoadingHint(true)
    try {
      const res = await fetch('/api/ai/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: currentQuestion.content }),
      })
      const data = await res.json()
      setHint(data.hint)
    } catch {
      setHint('Think about the fundamentals of this topic and break the problem into smaller steps.')
    } finally {
      setLoadingHint(false)
    }
  }

  const getOptionClass = (idx: number) => {
    if (!showResult) {
      return cn(
        'answer-option',
        selectedOption === idx && 'selected'
      )
    }
    if (idx === currentQuestion.correct_answer) return 'answer-option correct'
    if (idx === selectedOption && idx !== currentQuestion.correct_answer) return 'answer-option incorrect'
    return 'answer-option opacity-50'
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 animate-slide-up">
      {/* Progress header */}
      <div className="flex items-center justify-between">
        <span className={cn('font-fantasy text-sm font-semibold', accentClass.split(' ')[1])}>
          Question {currentIndex + 1} of {questions.length}
        </span>
        {showTimer && (
          <div className="flex items-center gap-1.5 text-slate-400 text-sm">
            <Clock className="w-4 h-4" />
            <span>No time limit</span>
          </div>
        )}
      </div>

      <ProgressBar
        value={currentIndex + (showResult ? 1 : 0)}
        max={questions.length}
        color={worldColor === 'ice' ? 'ice' : worldColor === 'fire' ? 'fire' : worldColor === 'jungle' ? 'jungle' : 'purple'}
        size="sm"
        animated
      />

      {/* Question card */}
      <div className={cn('rounded-2xl border p-6 bg-white/5 backdrop-blur-sm', accentClass.split(' ')[0])}>
        <p className="text-lg text-white leading-relaxed font-medium">
          {currentQuestion.content}
        </p>
      </div>

      {/* Hint */}
      {enableHints && !showResult && (
        <div>
          {hint ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-900/20 p-4 flex gap-3">
              <Lightbulb className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-200">{hint}</p>
            </div>
          ) : (
            <button
              onClick={fetchHint}
              disabled={loadingHint}
              className="flex items-center gap-2 text-sm text-amber-400 hover:text-amber-300 transition-colors"
            >
              <Lightbulb className="w-4 h-4" />
              {loadingHint ? 'Getting hint...' : 'Get a hint'}
            </button>
          )}
        </div>
      )}

      {/* Options */}
      <div className="space-y-3">
        {currentQuestion.options.map((option, idx) => (
          <button
            key={idx}
            onClick={() => handleSelect(idx)}
            className={getOptionClass(idx)}
            disabled={showResult}
          >
            <span className="flex items-start gap-3">
              <span className={cn(
                'flex-shrink-0 w-7 h-7 rounded-lg border flex items-center justify-center text-sm font-bold',
                showResult && idx === currentQuestion.correct_answer
                  ? 'bg-green-500 border-green-500 text-white'
                  : showResult && idx === selectedOption && idx !== currentQuestion.correct_answer
                  ? 'bg-red-500 border-red-500 text-white'
                  : selectedOption === idx && !showResult
                  ? 'bg-purple-600 border-purple-600 text-white'
                  : 'border-white/20 text-slate-400'
              )}>
                {optionLetters[idx]}
              </span>
              <span className="text-left">{option}</span>
            </span>
          </button>
        ))}
      </div>

      {/* Explanation */}
      {showResult && currentQuestion.explanation && (
        <div className="rounded-xl border border-blue-500/30 bg-blue-900/20 p-4">
          <p className="text-sm font-semibold text-blue-300 mb-1">💡 Explanation</p>
          <p className="text-sm text-slate-300">{currentQuestion.explanation}</p>
        </div>
      )}

      {/* Next button */}
      <Button
        variant={worldColor === 'ice' ? 'ice' : worldColor === 'fire' ? 'fire' : worldColor === 'jungle' ? 'jungle' : 'primary'}
        fullWidth
        disabled={selectedOption === null}
        onClick={handleNext}
        rightIcon={<ChevronRight className="w-4 h-4" />}
      >
        {isLast ? 'Finish Quest' : 'Next Question'}
      </Button>
    </div>
  )
}
