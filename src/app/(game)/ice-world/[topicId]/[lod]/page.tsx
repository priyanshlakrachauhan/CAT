'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import QuizInterface from '@/components/game/QuizInterface'
import Button from '@/components/ui/Button'
import StarRating from '@/components/ui/StarRating'
import type { Question, Answer } from '@/types'
import toast from 'react-hot-toast'
import { ArrowLeft, RotateCcw } from 'lucide-react'

const TOPIC_NAMES: Record<string, string> = {
  arithmetic: 'Arithmetic',
  algebra: 'Algebra',
  geometry: 'Geometry',
  'number-theory': 'Number Theory',
  'modern-math': 'Modern Math',
  progressions: 'Progressions',
}

const LOD_LABELS: Record<string, string> = { '1': 'Apprentice', '2': 'Journeyman', '3': 'Master' }

// Sample questions for demo when DB has none
const SAMPLE_QUESTIONS: Question[] = [
  {
    id: 'q1', topic_id: 'demo', lod: 1,
    content: 'If 40% of a number is 80, what is 25% of that number?',
    options: ['40', '50', '60', '35'],
    correct_answer: 1,
    explanation: '40% of x = 80 → x = 200. 25% of 200 = 50.',
    created_at: '',
  },
  {
    id: 'q2', topic_id: 'demo', lod: 1,
    content: 'A train travels 360 km in 4 hours. What is its speed in km/h?',
    options: ['80', '90', '100', '70'],
    correct_answer: 1,
    explanation: 'Speed = Distance/Time = 360/4 = 90 km/h.',
    created_at: '',
  },
  {
    id: 'q3', topic_id: 'demo', lod: 1,
    content: 'What is the LCM of 12, 18, and 24?',
    options: ['36', '48', '72', '96'],
    correct_answer: 2,
    explanation: 'LCM(12, 18, 24) = 72.',
    created_at: '',
  },
  {
    id: 'q4', topic_id: 'demo', lod: 1,
    content: 'If the ratio of boys to girls in a class is 3:2 and there are 30 students, how many girls are there?',
    options: ['10', '12', '14', '16'],
    correct_answer: 1,
    explanation: 'Girls = (2/5) × 30 = 12.',
    created_at: '',
  },
  {
    id: 'q5', topic_id: 'demo', lod: 1,
    content: 'A shopkeeper buys an item for ₹500 and sells it at 20% profit. What is the selling price?',
    options: ['₹580', '₹600', '₹620', '₹650'],
    correct_answer: 1,
    explanation: 'SP = CP × (1 + profit%) = 500 × 1.20 = ₹600.',
    created_at: '',
  },
]

export default function IceLevelPage() {
  const router = useRouter()
  const params = useParams()
  const topicId = params.topicId as string
  const lod = parseInt(params.lod as string)

  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [completed, setCompleted] = useState(false)
  const [finalScore, setFinalScore] = useState(0)
  const [finalStars, setFinalStars] = useState(0)
  const [savedProgress, setSavedProgress] = useState(false)

  useEffect(() => {
    const loadQuestions = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('questions')
        .select('*')
        .eq('topic_id', topicId)
        .eq('lod', lod)
        .limit(10)

      const qs = (data && data.length > 0)
        ? data.map(q => ({ ...q, options: q.options as string[], lod: q.lod as 1|2|3 }))
        : SAMPLE_QUESTIONS.map(q => ({ ...q, lod: lod as 1|2|3, topic_id: topicId }))

      setQuestions(qs)
      setLoading(false)
    }
    loadQuestions()
  }, [topicId, lod])

  const handleComplete = useCallback(async (answers: Answer[], score: number, stars: number) => {
    setFinalScore(score)
    setFinalStars(stars)
    setCompleted(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Save progress
    const { data: existing } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('topic_id', topicId)
      .eq('lod', lod)
      .single()

    const newStars = Math.max(existing?.stars ?? 0, stars)
    await supabase.from('user_progress').upsert({
      user_id: user.id,
      topic_id: topicId,
      lod,
      stars: newStars,
      attempts: (existing?.attempts ?? 0) + 1,
      completed_at: stars >= 2 ? new Date().toISOString() : existing?.completed_at,
    })

    // Award XP
    const xpGained = stars * 50 + score * 10
    try { await supabase.rpc('increment_xp', { user_id: user.id, amount: xpGained }) } catch { /* xp optional */ }

    setSavedProgress(true)
    if (stars >= 2) toast.success(`⭐ Level cleared! +${xpGained} XP`)
  }, [topicId, lod])

  const handleRetry = () => {
    setCompleted(false)
    setFinalScore(0)
    setFinalStars(0)
    setSavedProgress(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="text-5xl animate-float mb-4">❄️</div>
          <p className="text-ice-light animate-pulse">Loading quest...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto py-4 animate-slide-up">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-white/10 text-slate-400 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-fantasy text-xl font-bold gradient-text-ice">
            ❄️ {TOPIC_NAMES[topicId] ?? topicId}
          </h1>
          <p className="text-sm text-slate-400">LOD {lod} — {LOD_LABELS[lod]}</p>
        </div>
      </div>

      {completed ? (
        /* Results screen */
        <div className="text-center animate-scale-in space-y-6">
          <div className="text-7xl animate-float">
            {finalStars >= 3 ? '🏆' : finalStars >= 2 ? '🌟' : finalStars === 1 ? '⭐' : '💀'}
          </div>

          <div>
            <h2 className="font-fantasy text-3xl font-bold text-white mb-2">
              {finalStars >= 2 ? 'Victory!' : 'Quest Failed'}
            </h2>
            <p className="text-slate-400">
              {finalStars >= 2
                ? 'You cleared this level! Well fought, scholar.'
                : `You need at least 2 stars to clear this level. Keep practicing!`}
            </p>
          </div>

          <div className="rounded-2xl border border-ice-mid/40 bg-ice-deep/40 p-8">
            <StarRating stars={finalStars} maxStars={3} size="lg" animated />
            <div className="mt-4 text-lg font-semibold text-white">
              {finalScore} / {questions.length} correct
            </div>
            <div className="text-sm text-slate-400 mt-1">
              {Math.round((finalScore / questions.length) * 100)}% accuracy
            </div>
            {savedProgress && finalStars >= 2 && (
              <div className="mt-3 text-green-400 text-sm">
                ✓ Progress saved • +{finalStars * 50 + finalScore * 10} XP earned
              </div>
            )}
          </div>

          <div className="flex gap-3 justify-center">
            <Button variant="secondary" onClick={handleRetry} leftIcon={<RotateCcw className="w-4 h-4" />}>
              Try Again
            </Button>
            <Button variant="ice" onClick={() => router.push('/ice-world')}>
              ❄️ Back to Ice World
            </Button>
          </div>
        </div>
      ) : (
        <QuizInterface
          questions={questions}
          onComplete={handleComplete}
          worldColor="ice"
          showTimer
          enableHints
        />
      )}
    </div>
  )
}
