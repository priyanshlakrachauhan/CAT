'use client'

import { cn } from '@/lib/utils'
import { Star } from 'lucide-react'

interface StarRatingProps {
  stars: number
  maxStars?: number
  size?: 'sm' | 'md' | 'lg'
  animated?: boolean
  className?: string
}

const sizeMap = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }

export default function StarRating({
  stars,
  maxStars = 3,
  size = 'md',
  animated = false,
  className,
}: StarRatingProps) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      {Array.from({ length: maxStars }, (_, i) => {
        const filled = i < stars
        return (
          <Star
            key={i}
            className={cn(
              sizeMap[size],
              'transition-all duration-300',
              filled
                ? 'text-yellow-400 fill-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.8)]'
                : 'text-slate-600 fill-transparent',
              animated && filled && 'animate-glow-pulse'
            )}
            style={animated && filled ? { animationDelay: `${i * 0.15}s` } : undefined}
          />
        )
      })}
    </div>
  )
}

export function StarDisplay({ earned, max = 3 }: { earned: number; max?: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className={cn(
            'text-lg transition-all',
            i < earned ? 'opacity-100' : 'opacity-20 grayscale'
          )}
        >
          ⭐
        </span>
      ))}
    </div>
  )
}
