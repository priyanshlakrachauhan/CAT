import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ProgressBar from '@/components/ui/ProgressBar'
import { BookOpen, MessageSquare, Flame, ChevronRight, ExternalLink } from 'lucide-react'

const AEON_URL = process.env.NEXT_PUBLIC_AEON_ESSAYS_URL ?? 'https://aeon.co/essays'

export default async function FireWorldPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: rcs }, { data: books }, { count: flashcardCount }] = await Promise.all([
    supabase.from('reading_comprehensions').select('id, title, difficulty, source').order('created_at', { ascending: false }).limit(12),
    supabase.from('books').select('*').eq('world', 'fire').limit(6),
    supabase.from('flashcards').select('*', { count: 'exact', head: true }),
  ])

  const { data: rcProgress } = await supabase
    .from('user_rc_progress')
    .select('rc_id')
    .eq('user_id', user.id)

  const completedRCIds = new Set(rcProgress?.map(p => p.rc_id) ?? [])

  const today = new Date().toISOString().split('T')[0]
  const { data: dailyTask } = await supabase
    .from('daily_tasks')
    .select('*')
    .eq('user_id', user.id)
    .eq('task_date', today)
    .single()

  const difficultyColor = (d: string) =>
    d === 'easy' ? 'text-green-400 bg-green-900/30 border-green-700/40' :
    d === 'medium' ? 'text-yellow-400 bg-yellow-900/30 border-yellow-700/40' :
    'text-red-400 bg-red-900/30 border-red-700/40'

  return (
    <div className="fire-theme min-h-screen -mx-4 sm:-mx-6 -mt-8 px-4 sm:px-6 pt-8 pb-16">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-10 animate-slide-up">
        <div className="flex items-center gap-4 mb-4">
          <span className="text-6xl animate-fire-flicker">🔥</span>
          <div>
            <h1 className="font-fantasy text-4xl font-bold gradient-text-fire">Fire World</h1>
            <p className="text-fire-light/80 mt-1">VARC — Command the power of language</p>
          </div>
        </div>
        <div className="rounded-xl border border-fire-mid/30 bg-fire-deep/40 p-4 text-sm text-slate-400 italic">
          &ldquo;In the volcanic halls of language, the greatest scholars forge their verbal power.
          Read deeply, speak wisely, and conquer every passage.&rdquo;
        </div>
      </div>

      {/* Stats bar */}
      <div className="max-w-6xl mx-auto mb-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'RCs Available', value: rcs?.length ?? 0, emoji: '📖' },
          { label: 'RCs Completed', value: completedRCIds.size, emoji: '✅' },
          { label: 'Vocabulary Cards', value: flashcardCount ?? 0, emoji: '📝' },
          { label: 'Books in Room', value: books?.length ?? 0, emoji: '📚' },
        ].map(stat => (
          <div key={stat.label} className="rounded-xl border border-fire-mid/30 bg-fire-deep/40 p-4 text-center">
            <div className="text-2xl mb-1">{stat.emoji}</div>
            <div className="font-fantasy text-xl font-bold text-fire-light">{stat.value}</div>
            <div className="text-xs text-slate-500">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-6">
        {/* RC Library */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-fire-light" />
            <h2 className="font-fantasy text-xl font-bold text-fire-light">📖 RC Library</h2>
          </div>

          {rcs && rcs.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {rcs.map(rc => {
                const done = completedRCIds.has(rc.id)
                return (
                  <Link
                    key={rc.id}
                    href={`/fire-world/rc/${rc.id}`}
                    className="fire-card rounded-2xl p-4 hover:-translate-y-1 hover:shadow-fire-glow transition-all duration-300 block"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className={`text-xs border rounded-full px-2 py-0.5 ${difficultyColor(rc.difficulty)}`}>
                        {rc.difficulty}
                      </span>
                      {done && <span className="text-green-400 text-xs">✓ Done</span>}
                    </div>
                    <h3 className="font-semibold text-white text-sm leading-snug mb-1">{rc.title}</h3>
                    <p className="text-xs text-slate-500">{rc.source}</p>
                    <div className="flex items-center gap-1 mt-3 text-fire-light text-xs">
                      <ChevronRight className="w-3 h-3" />
                      <span>Read passage →</span>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-fire-mid/20 bg-fire-deep/20 p-12 text-center">
              <div className="text-5xl mb-3 opacity-40">📖</div>
              <p className="text-slate-500">No RCs uploaded yet. Ask your admin to upload some!</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Daily Task */}
          <div className="rounded-2xl border border-amber-500/30 bg-amber-900/15 p-5">
            <div className="flex items-center gap-2 mb-3">
              <Flame className="w-5 h-5 text-amber-400" />
              <h3 className="font-fantasy font-bold text-amber-300">Daily Fire Quests</h3>
            </div>

            <div className="space-y-3">
              <Link href="/fire-world/flashcards" className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2.5 transition-colors">
                <div className="flex items-center gap-2 text-sm">
                  <span>🔥</span>
                  <span className="text-slate-300">Vocabulary Forge</span>
                </div>
                <span className={dailyTask?.flashcards_done ? 'text-green-400 text-xs' : 'text-slate-500 text-xs'}>
                  {dailyTask?.flashcards_done ? '✓' : '10 cards'}
                </span>
              </Link>

              <a
                href={AEON_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2.5 transition-colors"
              >
                <div className="flex items-center gap-2 text-sm">
                  <span>✍️</span>
                  <span className="text-slate-300">Aeon Essay</span>
                </div>
                <div className="flex items-center gap-1">
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                  <span className={dailyTask?.essay_done ? 'text-green-400 text-xs' : 'text-slate-500 text-xs'}>
                    {dailyTask?.essay_done ? '✓ Read' : 'Read'}
                  </span>
                </div>
              </a>
            </div>

            <div className="mt-4">
              <ProgressBar
                value={((dailyTask?.flashcards_done ? 1 : 0) + (dailyTask?.essay_done ? 1 : 0)) * 50}
                max={100}
                color="fire"
                size="sm"
                label="Daily Progress"
                showLabel
              />
            </div>
          </div>

          {/* Vocabulary Forge */}
          <Link href="/fire-world/flashcards" className="block rounded-2xl border border-purple-500/30 bg-purple-900/20 p-5 hover:border-purple-500/50 hover:bg-purple-900/30 transition-all duration-200 group">
            <div className="flex items-center gap-2 mb-3">
              <MessageSquare className="w-5 h-5 text-purple-400" />
              <h3 className="font-fantasy font-bold text-purple-300">Vocabulary Forge</h3>
            </div>
            <p className="text-sm text-slate-400 mb-3">Master CAT-level vocabulary with spaced repetition flashcards.</p>
            <div className="text-fire-light text-sm group-hover:translate-x-1 transition-transform">
              Enter the Forge →
            </div>
          </Link>

          {/* Book Room */}
          {books && books.length > 0 && (
            <div className="rounded-2xl border border-fire-mid/30 bg-fire-deep/30 p-5">
              <h3 className="font-fantasy font-bold text-fire-light mb-3">📚 Book Room</h3>
              <div className="space-y-2">
                {books.slice(0, 4).map(book => (
                  <a
                    key={book.id}
                    href={book.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{book.title}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Decorations */}
      <div className="fixed top-40 right-6 text-5xl opacity-10 animate-fire-flicker pointer-events-none">🔥</div>
      <div className="fixed bottom-40 left-6 text-5xl opacity-10 animate-fire-flicker pointer-events-none" style={{ animationDelay: '0.3s' }}>🌋</div>
    </div>
  )
}
