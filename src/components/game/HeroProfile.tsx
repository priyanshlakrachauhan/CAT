'use client'

import { cn } from '@/lib/utils'
import ProgressBar from '@/components/ui/ProgressBar'
import { xpProgress, levelFromXP } from '@/lib/utils'
import { Flame } from 'lucide-react'
import type { AvatarType } from '@/types'
import { AVATARS } from '@/types'

interface HeroProfileProps {
  name: string
  avatar: AvatarType
  xp: number
  streak: number
  compact?: boolean
  className?: string
}

export default function HeroProfile({ name, avatar, xp, streak, compact = false, className }: HeroProfileProps) {
  const level = levelFromXP(xp)
  const { current, needed, percentage } = xpProgress(xp)
  const avatarData = AVATARS.find(a => a.id === avatar) ?? AVATARS[0]

  if (compact) {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-700 to-indigo-900 flex items-center justify-center text-xl border-2 border-purple-500/50">
            {avatarData.emoji}
          </div>
          <div className="absolute -bottom-1 -right-1 bg-purple-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold border border-fantasy-dark">
            {level}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{name}</p>
          <ProgressBar value={current} max={needed} color="xp" size="xs" className="mt-1" />
        </div>
      </div>
    )
  }

  return (
    <div className={cn('rounded-2xl border border-purple-500/30 bg-purple-900/20 p-6', className)}>
      <div className="flex items-center gap-4 mb-4">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-700 to-indigo-900 flex items-center justify-center text-4xl border-2 border-purple-500/60 shadow-purple-glow">
            {avatarData.emoji}
          </div>
          <div className="absolute -bottom-2 -right-2 bg-purple-600 text-white text-sm rounded-xl px-2 py-0.5 font-fantasy font-bold border border-fantasy-dark shadow-lg">
            Lv{level}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h2 className="font-fantasy text-xl font-bold text-white truncate">{name}</h2>
          <p className="text-sm text-purple-300 mt-0.5">{avatarData.name} • {avatarData.class}</p>

          {/* Streak */}
          {streak > 0 && (
            <div className="flex items-center gap-1.5 mt-2">
              <Flame className="w-4 h-4 text-orange-400 animate-fire-flicker" />
              <span className="text-sm text-orange-300 font-semibold">{streak} day streak</span>
            </div>
          )}
        </div>
      </div>

      {/* XP Bar */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs text-slate-400">Experience Points</span>
          <span className="text-xs text-purple-300 font-semibold">
            {current.toLocaleString()} / {needed.toLocaleString()} XP
          </span>
        </div>
        <ProgressBar value={percentage} max={100} color="xp" size="md" animated />
        <p className="text-xs text-slate-500 mt-1 text-right">
          {needed - current} XP to Level {level + 1}
        </p>
      </div>
    </div>
  )
}
