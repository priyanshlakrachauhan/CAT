import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatXP(xp: number): string {
  if (xp >= 1000) return `${(xp / 1000).toFixed(1)}k`
  return xp.toString()
}

export function levelFromXP(xp: number): number {
  return Math.floor(Math.sqrt(xp / 100)) + 1
}

export function xpForNextLevel(level: number): number {
  return Math.pow(level, 2) * 100
}

export function xpForCurrentLevel(level: number): number {
  return Math.pow(level - 1, 2) * 100
}

export function xpProgress(xp: number): { current: number; needed: number; percentage: number } {
  const level = levelFromXP(xp)
  const currentLevelXP = xpForCurrentLevel(level)
  const nextLevelXP = xpForNextLevel(level)
  const current = xp - currentLevelXP
  const needed = nextLevelXP - currentLevelXP
  return { current, needed, percentage: Math.round((current / needed) * 100) }
}

export function starsFromScore(score: number, total: number): number {
  const pct = (score / total) * 100
  if (pct >= 90) return 3
  if (pct >= 70) return 2
  if (pct >= 50) return 1
  return 0
}

export function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function getWorldConfig(world: 'ice' | 'fire' | 'jungle') {
  const configs = {
    ice: {
      name: 'Ice World',
      emoji: '❄️',
      subject: 'Quantitative Aptitude',
      gradient: 'from-ice-deep to-ice-mid',
      glow: 'shadow-ice-glow',
      accent: 'text-ice-light',
      border: 'border-ice-mid',
      bg: 'bg-ice-deep/20',
    },
    fire: {
      name: 'Fire World',
      emoji: '🔥',
      subject: 'VARC',
      gradient: 'from-fire-deep to-fire-mid',
      glow: 'shadow-fire-glow',
      accent: 'text-fire-light',
      border: 'border-fire-mid',
      bg: 'bg-fire-deep/20',
    },
    jungle: {
      name: 'Jungle World',
      emoji: '🌿',
      subject: 'LRDI',
      gradient: 'from-jungle-deep to-jungle-mid',
      glow: 'shadow-jungle-glow',
      accent: 'text-jungle-light',
      border: 'border-jungle-mid',
      bg: 'bg-jungle-deep/20',
    },
  }
  return configs[world]
}
