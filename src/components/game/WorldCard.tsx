'use client'

import { cn } from '@/lib/utils'
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import StarRating from '@/components/ui/StarRating'
import { Lock } from 'lucide-react'
import { useRouter } from 'next/navigation'

type WorldType = 'ice' | 'fire' | 'jungle'

interface WorldCardProps {
  world: WorldType
  title: string
  subtitle: string
  description: string
  emoji: string
  progress: number
  totalLevels: number
  completedLevels: number
  locked?: boolean
  href: string
  className?: string
}

const worldStyles: Record<WorldType, {
  gradient: string
  border: string
  glow: string
  btnVariant: 'ice' | 'fire' | 'jungle'
  accent: string
  badge: string
  particles: string
}> = {
  ice: {
    gradient: 'from-ice-deep via-[#0c1f4a] to-ice-deep',
    border: 'border-ice-mid/40',
    glow: 'hover:shadow-ice-glow',
    btnVariant: 'ice',
    accent: 'text-ice-light',
    badge: 'bg-blue-900/50 text-ice-light border-ice-mid/40',
    particles: '❄️ ❄️ ❄️',
  },
  fire: {
    gradient: 'from-fire-deep via-[#3d1000] to-fire-deep',
    border: 'border-fire-mid/40',
    glow: 'hover:shadow-fire-glow',
    btnVariant: 'fire',
    accent: 'text-fire-light',
    badge: 'bg-orange-900/50 text-fire-light border-fire-mid/40',
    particles: '🔥 🔥 🔥',
  },
  jungle: {
    gradient: 'from-jungle-deep via-[#0d2d0d] to-jungle-deep',
    border: 'border-jungle-mid/40',
    glow: 'hover:shadow-jungle-glow',
    btnVariant: 'jungle',
    accent: 'text-jungle-light',
    badge: 'bg-green-900/50 text-jungle-light border-jungle-mid/40',
    particles: '🌿 🌿 🌿',
  },
}

export default function WorldCard({
  world,
  title,
  subtitle,
  description,
  emoji,
  progress,
  totalLevels,
  completedLevels,
  locked = false,
  href,
  className,
}: WorldCardProps) {
  const router = useRouter()
  const styles = worldStyles[world]
  const progressColor = world as 'ice' | 'fire' | 'jungle'

  return (
    <div
      className={cn(
        'relative rounded-2xl border bg-gradient-to-br overflow-hidden transition-all duration-300',
        styles.gradient,
        styles.border,
        !locked && styles.glow,
        locked ? 'opacity-60' : 'cursor-pointer hover:-translate-y-1',
        className
      )}
    >
      {/* Decorative top bar */}
      <div className={cn(
        'h-1 w-full',
        world === 'ice' && 'bg-gradient-to-r from-blue-700 via-ice-light to-blue-700',
        world === 'fire' && 'bg-gradient-to-r from-orange-700 via-fire-light to-orange-700',
        world === 'jungle' && 'bg-gradient-to-r from-green-700 via-jungle-light to-green-700',
      )} />

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-4xl animate-float">{emoji}</span>
            <div>
              <h3 className={cn('font-fantasy text-xl font-bold', styles.accent)}>{title}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
            </div>
          </div>
          {locked ? (
            <div className="bg-black/40 rounded-full p-2" aria-label="World locked">
              <Lock className="w-5 h-5 text-slate-500" aria-hidden="true" />
            </div>
          ) : (
            <div className={cn('text-xs border rounded-full px-2.5 py-1', styles.badge)}>
              {completedLevels}/{totalLevels} cleared
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-sm text-slate-400 mb-5 leading-relaxed">{description}</p>

        {/* Progress */}
        {!locked && (
          <div className="mb-5">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs text-slate-500">Progress</span>
              <span className={cn('text-xs font-semibold', styles.accent)}>{Math.round(progress)}%</span>
            </div>
            <ProgressBar value={progress} max={100} color={progressColor} size="sm" />
          </div>
        )}

        {/* Stars preview */}
        {!locked && completedLevels > 0 && (
          <div className="flex items-center gap-2 mb-5">
            <StarRating stars={Math.min(3, Math.ceil(progress / 33))} size="sm" />
            <span className="text-xs text-slate-500">avg. rating</span>
          </div>
        )}

        {/* CTA */}
        <Button
          variant={locked ? 'secondary' : styles.btnVariant}
          fullWidth
          disabled={locked}
          onClick={() => !locked && router.push(href)}
        >
          {locked ? '🔒 Locked' : `Enter ${title}`}
        </Button>
      </div>
    </div>
  )
}
