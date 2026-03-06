import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import HeroProfile from '@/components/game/HeroProfile'
import ProgressBar from '@/components/ui/ProgressBar'
import type { AvatarType } from '@/types'
import { Calendar, BookOpen, Flame, Trophy, Star } from 'lucide-react'

const worlds = [
  {
    id: 'ice',
    emoji: '❄️',
    name: 'Ice World',
    subject: 'Quantitative Aptitude',
    desc: 'Conquer mathematics across 6 topic areas with 3 difficulty levels.',
    href: '/ice-world',
    gradient: 'from-ice-deep to-[#0c1f4a]',
    border: 'border-ice-mid/40',
    accent: 'text-ice-light',
    btnClass: 'bg-blue-700 hover:bg-blue-600',
  },
  {
    id: 'fire',
    emoji: '🔥',
    name: 'Fire World',
    subject: 'VARC',
    desc: 'Master reading comprehensions, vocabulary and verbal reasoning.',
    href: '/fire-world',
    gradient: 'from-fire-deep to-[#3d1000]',
    border: 'border-fire-mid/40',
    accent: 'text-fire-light',
    btnClass: 'bg-orange-700 hover:bg-orange-600',
  },
  {
    id: 'jungle',
    emoji: '🌿',
    name: 'Jungle World',
    subject: 'LRDI',
    desc: 'Tackle logical reasoning & data interpretation in 5-Q batches.',
    href: '/jungle-world',
    gradient: 'from-jungle-deep to-[#0d2d0d]',
    border: 'border-jungle-mid/40',
    accent: 'text-jungle-light',
    btnClass: 'bg-green-700 hover:bg-green-600',
  },
]

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/avatar')

  // Fetch daily tasks
  const today = new Date().toISOString().split('T')[0]
  const { data: dailyTask } = await supabase
    .from('daily_tasks')
    .select('*')
    .eq('user_id', user.id)
    .eq('task_date', today)
    .single()

  // Stats
  const { count: progressCount } = await supabase
    .from('user_progress')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('stars', 2)

  const { count: rcCount } = await supabase
    .from('user_rc_progress')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Welcome + Hero */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="mb-4">
            <h1 className="font-fantasy text-3xl font-bold text-white">
              Welcome back, {profile.name}! ⚔️
            </h1>
            <p className="text-slate-400 mt-1">Your quest continues. Where will you venture today?</p>
          </div>
          <HeroProfile
            name={profile.name}
            avatar={(profile.avatar as AvatarType) ?? 'wizard'}
            xp={profile.xp ?? 0}
            streak={profile.streak ?? 0}
          />
        </div>

        {/* Daily Tasks */}
        <div className="rounded-2xl border border-amber-500/30 bg-amber-900/15 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-amber-400" />
            <h2 className="font-fantasy text-lg font-bold text-amber-300">Daily Quests</h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-slate-300">
                <BookOpen className="w-4 h-4 text-fire-light" />
                <span>Vocabulary Flashcards</span>
              </div>
              <span className={dailyTask?.flashcards_done ? 'text-green-400 font-bold' : 'text-slate-500'}>
                {dailyTask?.flashcards_done ? '✓ Done' : '0/10'}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-slate-300">
                <Flame className="w-4 h-4 text-orange-400" />
                <span>Aeon Essay Read</span>
              </div>
              <span className={dailyTask?.essay_done ? 'text-green-400 font-bold' : 'text-slate-500'}>
                {dailyTask?.essay_done ? '✓ Done' : 'Pending'}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-slate-300">
                <Star className="w-4 h-4 text-yellow-400" />
                <span>Levels Cleared</span>
              </div>
              <span className="text-yellow-400 font-semibold">{progressCount ?? 0}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-slate-300">
                <Trophy className="w-4 h-4 text-purple-400" />
                <span>RCs Completed</span>
              </div>
              <span className="text-purple-400 font-semibold">{rcCount ?? 0}</span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-amber-500/20">
            <ProgressBar
              value={
                ((dailyTask?.flashcards_done ? 1 : 0) + (dailyTask?.essay_done ? 1 : 0)) * 50
              }
              max={100}
              color="gold"
              size="sm"
              label="Daily Progress"
              showLabel
            />
          </div>
        </div>
      </div>

      {/* World Cards */}
      <div>
        <h2 className="font-fantasy text-2xl font-bold text-white mb-5">🗺️ Choose Your World</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {worlds.map(world => (
            <div
              key={world.id}
              className={`rounded-2xl border bg-gradient-to-br ${world.gradient} ${world.border} p-6 flex flex-col hover:-translate-y-1 transition-all duration-300`}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-4xl animate-float">{world.emoji}</span>
                <div>
                  <h3 className={`font-fantasy text-lg font-bold ${world.accent}`}>{world.name}</h3>
                  <p className="text-xs text-slate-400">{world.subject}</p>
                </div>
              </div>
              <p className="text-sm text-slate-400 mb-5 flex-1">{world.desc}</p>
              <Link href={world.href}>
                <button className={`w-full py-2.5 rounded-xl font-fantasy font-semibold text-sm text-white transition-all duration-200 ${world.btnClass}`}>
                  Enter {world.emoji}
                </button>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Link href="/exam" className="rounded-2xl border border-purple-500/30 bg-purple-900/20 p-5 hover:border-purple-500/60 hover:bg-purple-900/30 transition-all duration-200 group">
          <div className="flex items-center gap-3">
            <div className="text-3xl">📜</div>
            <div>
              <h3 className="font-fantasy font-bold text-white group-hover:text-purple-300 transition-colors">Exam Hall</h3>
              <p className="text-sm text-slate-400">Take full-length CAT mock tests</p>
            </div>
          </div>
        </Link>

        <Link href="/fire-world/flashcards" className="rounded-2xl border border-fire-mid/30 bg-fire-deep/30 p-5 hover:border-fire-mid/60 transition-all duration-200 group">
          <div className="flex items-center gap-3">
            <div className="text-3xl">🔥</div>
            <div>
              <h3 className="font-fantasy font-bold text-white group-hover:text-fire-light transition-colors">Vocabulary Forge</h3>
              <p className="text-sm text-slate-400">Daily flashcard training</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  )
}
