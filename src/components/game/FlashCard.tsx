'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Flashcard } from '@/types'
import Button from '@/components/ui/Button'
import { RotateCcw, CheckCircle, RefreshCw } from 'lucide-react'

interface FlashCardProps {
  card: Flashcard
  onKnown: () => void
  onReview: () => void
  cardNumber?: number
  totalCards?: number
}

export default function FlashCard({ card, onKnown, onReview, cardNumber, totalCards }: FlashCardProps) {
  const [flipped, setFlipped] = useState(false)
  const [direction, setDirection] = useState(0)

  const handleFlip = () => setFlipped(f => !f)

  const handleKnown = () => {
    setDirection(1)
    setFlipped(false)
    setTimeout(onKnown, 300)
  }

  const handleReview = () => {
    setDirection(-1)
    setFlipped(false)
    setTimeout(onReview, 300)
  }

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-lg mx-auto">
      {cardNumber !== undefined && totalCards !== undefined && (
        <div className="text-sm text-slate-400">
          Card <span className="text-white font-semibold">{cardNumber}</span> of{' '}
          <span className="text-white font-semibold">{totalCards}</span>
        </div>
      )}

      {/* Card */}
      <div className="perspective-1000 w-full" style={{ perspective: 1000 }}>
        <motion.div
          className="relative w-full cursor-pointer"
          style={{ height: 280 }}
          onClick={handleFlip}
          initial={{ x: direction * 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="w-full h-full"
            style={{ transformStyle: 'preserve-3d' }}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
          >
            {/* Front */}
            <div
              className="absolute inset-0 rounded-2xl border border-fire-mid/40 bg-gradient-to-br from-fire-deep to-[#3d1000] p-8 flex flex-col items-center justify-center text-center"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <div className="text-5xl mb-4">📖</div>
              <h2 className="font-fantasy text-3xl font-bold text-fire-light mb-2">
                {card.word}
              </h2>
              <p className="text-slate-400 text-sm mt-4">
                Tap to reveal definition
              </p>
              {card.review_count > 0 && (
                <div className="mt-3 text-xs text-slate-500">
                  Reviewed {card.review_count}×
                </div>
              )}
            </div>

            {/* Back */}
            <div
              className="absolute inset-0 rounded-2xl border border-purple-500/40 bg-gradient-to-br from-[#12052a] to-[#1a0a35] p-8 flex flex-col items-start justify-center"
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
              <div className="w-full">
                <p className="text-xs text-purple-400 font-semibold uppercase tracking-wider mb-3">
                  Definition
                </p>
                <p className="text-white text-lg leading-relaxed mb-5">
                  {card.definition}
                </p>
                {card.example && (
                  <>
                    <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider mb-2">
                      Example
                    </p>
                    <p className="text-slate-300 text-sm italic leading-relaxed">
                      &ldquo;{card.example}&rdquo;
                    </p>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Flip hint */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500">
        <RotateCcw className="w-3 h-3" />
        <span>Click card to flip</span>
      </div>

      {/* Action buttons (only when flipped) */}
      <AnimatePresence>
        {flipped && (
          <motion.div
            className="flex gap-4 w-full"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
          >
            <Button
              variant="secondary"
              fullWidth
              onClick={handleReview}
              leftIcon={<RefreshCw className="w-4 h-4 text-orange-400" />}
              className="border-orange-500/30 hover:border-orange-500/60"
            >
              Review Again
            </Button>
            <Button
              variant="jungle"
              fullWidth
              onClick={handleKnown}
              leftIcon={<CheckCircle className="w-4 h-4" />}
            >
              I Know This!
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
