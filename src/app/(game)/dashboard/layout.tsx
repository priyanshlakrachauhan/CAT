'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import HeroProfile from '@/components/game/HeroProfile'
import { Home, Sword, BookOpen, Leaf, ScrollText, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { useEffect, useState } from 'react'
import type { Profile } from '@/types'
import type { AvatarType } from '@/types'

const navItems = [
  { href: '/dashboard', label: 'World Map', icon: Home },
  { href: '/ice-world', label: 'Ice World', icon: Sword },
  { href: '/fire-world', label: 'Fire World', icon: BookOpen },
  { href: '/jungle-world', label: 'Jungle', icon: Leaf },
  { href: '/exam', label: 'Exam Hall', icon: ScrollText },
]

export default function GameLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)

  useEffect(() => {
    const fetchProfile = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (data) setProfile(data as Profile)
    }
    fetchProfile()
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('Farewell, brave scholar!')
    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-gradient-fantasy flex flex-col">
      {/* Top navbar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-fantasy-darker/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xl">⚔️</span>
            <span className="font-fantasy font-bold text-lg gradient-text-gold hidden sm:block">
              CAT Quest
            </span>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(item => {
              const Icon = item.icon
              const isActive = pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-purple-700/40 text-purple-300'
                      : 'text-slate-400 hover:text-white hover:bg-white/8'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* Profile + logout */}
          <div className="flex items-center gap-3 flex-shrink-0">
            {profile && (
              <HeroProfile
                name={profile.name}
                avatar={(profile.avatar as AvatarType) ?? 'wizard'}
                xp={profile.xp}
                streak={profile.streak}
                compact
                className="hidden sm:flex max-w-48"
              />
            )}
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-900/20 transition-all duration-150"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile bottom nav */}
        <div className="flex md:hidden border-t border-white/5 bg-fantasy-darker/90">
          {navItems.map(item => {
            const Icon = item.icon
            const isActive = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex-1 flex flex-col items-center py-2 text-xs transition-colors',
                  isActive ? 'text-purple-300' : 'text-slate-600 hover:text-slate-400'
                )}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="hidden xs:block">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  )
}
