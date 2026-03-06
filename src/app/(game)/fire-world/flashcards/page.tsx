'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import FlashCard from '@/components/game/FlashCard'
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import type { Flashcard } from '@/types'
import { Flame, Trophy, RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'

const DEMO_FLASHCARDS: Flashcard[] = [
  { id: '1', user_id: null, word: 'Abstruse', definition: 'Difficult to understand; obscure', example: 'The philosopher\'s abstruse arguments confused even his colleagues.', mastered: false, review_count: 0, next_review: null, created_at: '' },
  { id: '2', user_id: null, word: 'Laconic', definition: 'Using very few words; brief and concise', example: 'His laconic reply of "No" ended the discussion.', mastered: false, review_count: 0, next_review: null, created_at: '' },
  { id: '3', user_id: null, word: 'Equivocal', definition: 'Open to more than one interpretation; ambiguous', example: 'The politician gave an equivocal answer to avoid controversy.', mastered: false, review_count: 0, next_review: null, created_at: '' },
  { id: '4', user_id: null, word: 'Perfidious', definition: 'Deceitful and untrustworthy; guilty of betrayal', example: 'The perfidious minister leaked state secrets to the enemy.', mastered: false, review_count: 0, next_review: null, created_at: '' },
  { id: '5', user_id: null, word: 'Sanguine', definition: 'Optimistic, especially in a difficult situation', example: 'Despite the setbacks, she remained sanguine about her chances.', mastered: false, review_count: 0, next_review: null, created_at: '' },
  { id: '6', user_id: null, word: 'Obdurate', definition: 'Stubbornly refusing to change one\'s opinion or course of action', example: 'The obdurate negotiator refused to make any concessions.', mastered: false, review_count: 0, next_review: null, created_at: '' },
  { id: '7', user_id: null, word: 'Loquacious', definition: 'Tending to talk a great deal; talkative', example: 'The loquacious professor often ran overtime with his lectures.', mastered: false, review_count: 0, next_review: null, created_at: '' },
  { id: '8', user_id: null, word: 'Pellucid', definition: 'Translucently clear; easily understood', example: 'His pellucid explanation made the complex topic accessible to all.', mastered: false, review_count: 0, next_review: null, created_at: '' },
  { id: '9', user_id: null, word: 'Recalcitrant', definition: 'Having an obstinately uncooperative attitude', example: 'The recalcitrant student refused to complete any assignments.', mastered: false, review_count: 0, next_review: null, created_at: '' },
  { id: '10', user_id: null, word: 'Garrulous', definition: 'Excessively talkative, especially on trivial matters', example: 'The garrulous neighbor kept them chatting for hours.', mastered: false, review_count: 0, next_review: null, created_at: '' },
]

export default function FlashcardsPage() {
  const [cards, setCards] = useState<Flashcard[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [knownCount, setKnownCount] = useState(0)
  const [reviewQueue, setReviewQueue] = useState<Flashcard[]>([])
  const [mode, setMode] = useState<'learning' | 'review' | 'done'>('learning')
  const [streak, setStreak] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadCards = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('flashcards')
        .select('*')
        .order('review_count', { ascending: true })
        .limit(20)

      setCards(data && data.length > 0 ? (data as Flashcard[]) : DEMO_FLASHCARDS)
      setLoading(false)
    }
    loadCards()
  }, [])

  const currentCard = mode === 'review' ? reviewQueue[currentIndex] : cards[currentIndex]

  const handleKnown = useCallback(async () => {
    setKnownCount(k => k + 1)
    setStreak(s => s + 1)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user && currentCard) {
      await supabase
        .from('flashcards')
        .update({ review_count: (currentCard.review_count ?? 0) + 1 })
        .eq('id', currentCard.id)
    }

    if (mode === 'learning') {
      if (currentIndex + 1 >= cards.length) {
        if (reviewQueue.length > 0) {
          setMode('review')
          setCurrentIndex(0)
        } else {
          setMode('done')
        }
      } else {
        setCurrentIndex(i => i + 1)
      }
    } else {
      const newQueue = reviewQueue.filter((_, i) => i !== currentIndex)
      if (newQueue.length === 0) {
        setMode('done')
      } else {
        setReviewQueue(newQueue)
        setCurrentIndex(i => Math.min(i, newQueue.length - 1))
      }
    }
  }, [currentCard, currentIndex, cards.length, mode, reviewQueue])

  const handleReview = useCallback(() => {
    setStreak(0)
    if (mode === 'learning') {
      setReviewQueue(q => [...q, cards[currentIndex]])
      if (currentIndex + 1 >= cards.length) {
        setMode('review')
        setCurrentIndex(0)
      } else {
        setCurrentIndex(i => i + 1)
      }
    } else {
      const card = reviewQueue[currentIndex]
      const newQueue = [...reviewQueue.filter((_, i) => i !== currentIndex), card]
      setReviewQueue(newQueue)
      setCurrentIndex(i => Math.min(i, newQueue.length - 1))
    }
  }, [mode, cards, currentIndex, reviewQueue])

  const handleRestart = () => {
    setCurrentIndex(0)
    setKnownCount(0)
    setReviewQueue([])
    setStreak(0)
    setMode('learning')
  }

  const saveDailyTask = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const today = new Date().toISOString().split('T')[0]
    await supabase.from('daily_tasks').upsert({
      user_id: user.id,
      task_date: today,
      flashcards_done: knownCount,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,task_date' })
    toast.success('Daily flashcard progress saved!')
  }, [knownCount])

  useEffect(() => {
    if (mode === 'done') saveDailyTask()
  }, [mode, saveDailyTask])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="text-5xl animate-fire-flicker mb-4">🔥</div>
          <p className="text-fire-light animate-pulse">Heating up the forge...</p>
        </div>
      </div>
    )
  }

  const totalCards = cards.length

  return (
    <div className="max-w-xl mx-auto py-4 animate-slide-up space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="text-4xl mb-2 animate-fire-flicker">🔥</div>
        <h1 className="font-fantasy text-2xl font-bold gradient-text-fire">Vocabulary Forge</h1>
        <p className="text-slate-400 text-sm mt-1">Master words. Conquer VARC.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl border border-white/10 bg-white/5 py-3">
          <div className="font-fantasy text-xl font-bold text-green-400">{knownCount}</div>
          <div className="text-xs text-slate-500">Known</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 py-3">
          <div className="font-fantasy text-xl font-bold text-orange-400">{reviewQueue.length}</div>
          <div className="text-xs text-slate-500">To Review</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 py-3">
          <div className="flex items-center justify-center gap-1">
            <Flame className="w-4 h-4 text-red-400" />
            <span className="font-fantasy text-xl font-bold text-red-400">{streak}</span>
          </div>
          <div className="text-xs text-slate-500">Streak</div>
        </div>
      </div>

      {/* Progress */}
      <ProgressBar
        value={knownCount}
        max={totalCards}
        color="fire"
        size="md"
        label={mode === 'review' ? 'Review Round' : `Learning (${currentIndex + 1}/${totalCards})`}
        showLabel
      />

      {/* Card or done screen */}
      {mode === 'done' ? (
        <div className="text-center space-y-5 py-8">
          <div className="text-6xl animate-float">
            {knownCount >= totalCards * 0.8 ? '🏆' : '✨'}
          </div>
          <div>
            <h2 className="font-fantasy text-2xl font-bold text-white mb-2">Session Complete!</h2>
            <p className="text-slate-400">
              You mastered {knownCount} out of {totalCards} words today.
            </p>
          </div>
          <div className="rounded-xl border border-fire-mid/40 bg-fire-deep/40 p-5">
            <Trophy className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            <div className="font-fantasy text-xl font-bold text-amber-400">
              {Math.round((knownCount / totalCards) * 100)}% Mastery
            </div>
            <div className="text-sm text-slate-400 mt-1">Daily streak maintained! ✓</div>
          </div>
          <Button variant="fire" fullWidth onClick={handleRestart} leftIcon={<RotateCcw className="w-4 h-4" />}>
            Practice Again
          </Button>
        </div>
      ) : currentCard ? (
        <FlashCard
          card={currentCard}
          onKnown={handleKnown}
          onReview={handleReview}
          cardNumber={mode === 'learning' ? currentIndex + 1 : undefined}
          totalCards={mode === 'learning' ? totalCards : reviewQueue.length}
        />
      ) : null}
    </div>
  )
}
