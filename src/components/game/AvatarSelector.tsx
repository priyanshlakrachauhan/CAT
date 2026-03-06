'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import Button from '@/components/ui/Button'
import { CheckCircle } from 'lucide-react'
import { AVATARS, type AvatarType } from '@/types'

interface AvatarSelectorProps {
  onSelect: (avatar: AvatarType) => void
  selected?: AvatarType | null
  loading?: boolean
}

export default function AvatarSelector({ onSelect, selected, loading = false }: AvatarSelectorProps) {
  const [hovered, setHovered] = useState<AvatarType | null>(null)

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {AVATARS.map(avatar => {
          const isSelected = selected === avatar.id
          const isHovered = hovered === avatar.id

          return (
            <button
              key={avatar.id}
              onClick={() => onSelect(avatar.id)}
              onMouseEnter={() => setHovered(avatar.id)}
              onMouseLeave={() => setHovered(null)}
              className={cn(
                'relative rounded-2xl border p-4 text-center transition-all duration-200 cursor-pointer',
                'focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-fantasy-dark',
                isSelected
                  ? 'border-purple-500 bg-purple-500/20 shadow-purple-glow'
                  : 'border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10'
              )}
            >
              {isSelected && (
                <div className="absolute top-2 right-2">
                  <CheckCircle className="w-5 h-5 text-purple-400" />
                </div>
              )}

              <div className={cn(
                'text-4xl mb-2 transition-transform duration-200',
                (isSelected || isHovered) && 'scale-110 animate-float'
              )}>
                {avatar.emoji}
              </div>

              <h3 className={cn(
                'font-fantasy text-sm font-bold transition-colors',
                isSelected ? 'text-purple-300' : 'text-white'
              )}>
                {avatar.name}
              </h3>

              <p className="text-xs text-slate-400 mt-1 leading-tight">
                {avatar.description}
              </p>

              <div className={cn(
                'mt-2 text-xs px-2 py-0.5 rounded-full border inline-block',
                isSelected
                  ? 'border-purple-400/50 bg-purple-900/40 text-purple-300'
                  : 'border-white/10 bg-white/5 text-slate-500'
              )}>
                {avatar.class}
              </div>
            </button>
          )
        })}
      </div>

      {selected && (
        <div className="rounded-xl border border-purple-500/30 bg-purple-900/20 p-4 mb-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">
              {AVATARS.find(a => a.id === selected)?.emoji}
            </span>
            <div>
              <p className="text-white font-semibold">
                {AVATARS.find(a => a.id === selected)?.name} selected
              </p>
              <p className="text-sm text-slate-400">
                {AVATARS.find(a => a.id === selected)?.description}
              </p>
            </div>
          </div>
        </div>
      )}

      <Button
        variant="primary"
        fullWidth
        size="lg"
        disabled={!selected}
        loading={loading}
        onClick={() => selected && onSelect(selected)}
      >
        ✨ Begin Your Quest
      </Button>
    </div>
  )
}
