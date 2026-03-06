'use client'

import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'ice' | 'fire' | 'jungle' | 'gold'
type Size = 'sm' | 'md' | 'lg' | 'xl'

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-purple-700 hover:bg-purple-600 text-white border-transparent shadow-lg hover:shadow-purple-glow focus:ring-purple-500',
  secondary:
    'bg-white/10 hover:bg-white/20 text-white border-white/20 hover:border-white/40 focus:ring-white/30',
  danger:
    'bg-red-700 hover:bg-red-600 text-white border-transparent focus:ring-red-500 shadow-lg',
  ghost:
    'bg-transparent hover:bg-white/8 text-slate-300 hover:text-white border-transparent focus:ring-white/20',
  ice:
    'bg-blue-700 hover:bg-blue-600 text-white border-transparent shadow-lg hover:shadow-ice-glow focus:ring-blue-500',
  fire:
    'bg-orange-700 hover:bg-orange-600 text-white border-transparent shadow-lg hover:shadow-fire-glow focus:ring-orange-500',
  jungle:
    'bg-green-700 hover:bg-green-600 text-white border-transparent shadow-lg hover:shadow-jungle-glow focus:ring-green-500',
  gold:
    'bg-amber-600 hover:bg-amber-500 text-white border-transparent shadow-lg hover:shadow-gold-glow focus:ring-amber-500',
}

const sizeClasses: Record<Size, string> = {
  sm:  'px-3 py-1.5 text-sm rounded-lg',
  md:  'px-5 py-2.5 text-base rounded-xl',
  lg:  'px-7 py-3.5 text-lg rounded-xl',
  xl:  'px-9 py-4.5 text-xl rounded-2xl',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  fullWidth?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'font-fantasy font-semibold border transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-fantasy-dark',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'inline-flex items-center justify-center gap-2',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : leftIcon ? (
        <span className="flex-shrink-0">{leftIcon}</span>
      ) : null}
      {children}
      {!loading && rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
    </button>
  )
}
