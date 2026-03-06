'use client'

import { cn } from '@/lib/utils'

type WorldColor = 'default' | 'ice' | 'fire' | 'jungle' | 'purple' | 'gold' | 'xp'

const colorMap: Record<WorldColor, string> = {
  default: 'bg-slate-500',
  ice:     'bg-gradient-to-r from-blue-600 to-ice-light',
  fire:    'bg-gradient-to-r from-orange-700 to-fire-light',
  jungle:  'bg-gradient-to-r from-green-700 to-jungle-light',
  purple:  'bg-gradient-to-r from-purple-700 to-violet-400',
  gold:    'bg-gradient-to-r from-amber-700 to-yellow-400',
  xp:      'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600',
}

interface ProgressBarProps {
  value: number
  max?: number
  color?: WorldColor
  size?: 'xs' | 'sm' | 'md' | 'lg'
  showLabel?: boolean
  label?: string
  animated?: boolean
  className?: string
}

const heightMap = { xs: 'h-1.5', sm: 'h-2', md: 'h-3', lg: 'h-4' }

export default function ProgressBar({
  value,
  max = 100,
  color = 'default',
  size = 'md',
  showLabel = false,
  label,
  animated = true,
  className,
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div className={cn('w-full', className)}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-xs text-slate-400">{label}</span>}
          {showLabel && (
            <span className="text-xs text-slate-400 ml-auto">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      <div className={cn('w-full rounded-full bg-white/10 overflow-hidden', heightMap[size])}>
        <div
          className={cn(
            'h-full rounded-full transition-all duration-700 ease-out relative overflow-hidden',
            colorMap[color],
            animated && 'after:absolute after:inset-0 after:bg-shimmer after:bg-[length:200%_100%] after:animate-shimmer'
          )}
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
        />
      </div>
    </div>
  )
}
