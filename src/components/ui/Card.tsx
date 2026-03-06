'use client'

import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'react'

type GlowVariant = 'default' | 'ice' | 'fire' | 'jungle' | 'purple' | 'gold'

const glowVariantClasses: Record<GlowVariant, string> = {
  default: 'border-white/10 bg-white/5 hover:border-white/20',
  ice:     'border-ice-mid/30 bg-ice-deep/30 hover:border-ice-mid/60 hover:shadow-ice-glow',
  fire:    'border-fire-mid/30 bg-fire-deep/30 hover:border-fire-mid/60 hover:shadow-fire-glow',
  jungle:  'border-jungle-mid/30 bg-jungle-deep/30 hover:border-jungle-mid/60 hover:shadow-jungle-glow',
  purple:  'border-purple-500/30 bg-purple-900/20 hover:border-purple-500/60 hover:shadow-purple-glow',
  gold:    'border-amber-500/30 bg-amber-900/20 hover:border-amber-500/60 hover:shadow-gold-glow',
}

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glow?: GlowVariant
  hover?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export default function Card({
  glow = 'default',
  hover = false,
  padding = 'md',
  children,
  className,
  ...props
}: CardProps) {
  const paddingClasses = {
    none: '',
    sm:   'p-4',
    md:   'p-6',
    lg:   'p-8',
  }

  return (
    <div
      className={cn(
        'rounded-2xl border backdrop-blur-sm transition-all duration-300',
        glowVariantClasses[glow],
        hover && 'hover:-translate-y-1 cursor-pointer',
        paddingClasses[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('mb-4', className)} {...props}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn('font-fantasy text-xl font-bold text-white', className)} {...props}>
      {children}
    </h3>
  )
}

export function CardContent({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('text-slate-300', className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('mt-4 pt-4 border-t border-white/10', className)} {...props}>
      {children}
    </div>
  )
}
