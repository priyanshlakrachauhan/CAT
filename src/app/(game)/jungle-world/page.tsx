import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ProgressBar from '@/components/ui/ProgressBar'
import { cn } from '@/lib/utils'
import { CheckCircle, Lock } from 'lucide-react'

const DIFFICULTY_CONFIG = {
  easy:   { label: 'Sapling',  color: 'text-green-400',  badge: 'bg-green-900/40 border-green-700/40 text-green-400' },
  medium: { label: 'Jungle',   color: 'text-yellow-400', badge: 'bg-yellow-900/40 border-yellow-700/40 text-yellow-400' },
  hard:   { label: 'Ancient',  color: 'text-red-400',    badge: 'bg-red-900/40 border-red-700/40 text-red-400' },
}

export default async function JungleWorldPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: sets }, { data: userProgress }] = await Promise.all([
    supabase.from('lrdi_sets').select('id, title, description, difficulty').order('created_at'),
    supabase.from('user_lrdi_progress').select('set_id, passed, correct_count').eq('user_id', user.id),
  ])

  const progressMap = new Map(userProgress?.map(p => [p.set_id, p]) ?? [])
  const passedCount = userProgress?.filter(p => p.passed).length ?? 0
  const totalSets = sets?.length ?? 0

  return (
    <div className="jungle-theme min-h-screen -mx-4 sm:-mx-6 -mt-8 px-4 sm:px-6 pt-8 pb-16">
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-10 animate-slide-up">
        <div className="flex items-center gap-4 mb-4">
          <span className="text-6xl animate-jungle-sway">🌿</span>
          <div>
            <h1 className="font-fantasy text-4xl font-bold gradient-text-jungle">Jungle World</h1>
            <p className="text-jungle-light/80 mt-1">LRDI — Unravel the mysteries of logic and data</p>
          </div>
        </div>
        <div className="rounded-xl border border-jungle-mid/30 bg-jungle-deep/40 p-4 text-sm text-slate-400 italic">
          &ldquo;Deep within the ancient jungle, data sets lurk like predators. Only those who decode
          the patterns shall emerge victorious. Clear 3 of 5 questions to conquer each set.&rdquo;
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-5xl mx-auto mb-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
          {[
            { label: 'Total Sets', value: totalSets, emoji: '🌿' },
            { label: 'Cleared', value: passedCount, emoji: '✅' },
            { label: 'Remaining', value: totalSets - passedCount, emoji: '🗺️' },
            { label: 'Pass Rate', value: `${totalSets > 0 ? Math.round((passedCount / totalSets) * 100) : 0}%`, emoji: '🏆' },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-jungle-mid/30 bg-jungle-deep/40 p-4 text-center">
              <div className="text-2xl mb-1">{s.emoji}</div>
              <div className="font-fantasy text-xl font-bold text-jungle-light">{s.value}</div>
              <div className="text-xs text-slate-500">{s.label}</div>
            </div>
          ))}
        </div>
        <ProgressBar value={passedCount} max={Math.max(totalSets, 1)} color="jungle" size="md" label="Overall Progress" showLabel />
      </div>

      {/* Rule Reminder */}
      <div className="max-w-5xl mx-auto mb-8 rounded-xl border border-jungle-mid/30 bg-jungle-mid/10 p-4 flex items-center gap-3">
        <span className="text-2xl">📋</span>
        <div className="text-sm">
          <span className="text-jungle-light font-semibold">Clearing Rule: </span>
          <span className="text-slate-400">Answer at least <strong className="text-white">3 out of 5</strong> questions correctly to clear a set and earn XP.</span>
        </div>
      </div>

      {/* Sets Grid */}
      {sets && sets.length > 0 ? (
        <div className="max-w-5xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sets.map((set, idx) => {
            const prog = progressMap.get(set.id)
            const passed = prog?.passed ?? false
            const correctCount = prog?.correct_count ?? 0
            const attempted = !!prog
            const diff = (set.difficulty ?? 'medium') as 'easy' | 'medium' | 'hard'
            const diffConf = DIFFICULTY_CONFIG[diff]

            return (
              <Link
                key={set.id}
                href={`/jungle-world/${set.id}`}
                className={cn(
                  'jungle-card rounded-2xl p-5 flex flex-col hover:-translate-y-1 transition-all duration-300',
                  passed && 'ring-1 ring-jungle-mid/60'
                )}
              >
                {/* Set number + status */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center font-fantasy font-bold text-sm',
                      passed ? 'bg-jungle-mid/50 text-jungle-light' : 'bg-white/10 text-slate-400'
                    )}>
                      {idx + 1}
                    </div>
                    <span className={cn('text-xs border rounded-full px-2 py-0.5', diffConf.badge)}>
                      {diffConf.label}
                    </span>
                  </div>
                  {passed ? (
                    <CheckCircle className="w-5 h-5 text-jungle-light" />
                  ) : attempted ? (
                    <div className="text-xs text-slate-500">{correctCount}/5</div>
                  ) : (
                    <Lock className="w-4 h-4 text-slate-600" />
                  )}
                </div>

                <h3 className="font-semibold text-white text-sm leading-snug mb-2">{set.title}</h3>
                <p className="text-xs text-slate-500 mb-4 flex-1 leading-relaxed">{set.description}</p>

                {/* Mini progress */}
                {attempted && (
                  <div className="mb-3">
                    <ProgressBar value={correctCount} max={5} color="jungle" size="xs" />
                    <p className="text-xs text-slate-500 mt-1">{correctCount}/5 correct {passed ? '✓ Cleared!' : '— Need 3'}</p>
                  </div>
                )}

                <div className={cn(
                  'w-full py-2 rounded-xl text-center text-sm font-fantasy font-semibold transition-colors',
                  passed
                    ? 'bg-jungle-mid/30 text-jungle-light'
                    : 'bg-green-700 hover:bg-green-600 text-white'
                )}>
                  {passed ? '🏆 Replay' : attempted ? '⚔️ Retry' : '🌿 Begin'}
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="max-w-5xl mx-auto rounded-2xl border border-jungle-mid/20 bg-jungle-deep/20 p-16 text-center">
          <div className="text-6xl mb-4 opacity-30">🌿</div>
          <p className="text-slate-500">No LRDI sets available yet. Ask your admin to upload some sets!</p>
        </div>
      )}

      {/* Decorations */}
      <div className="fixed top-32 right-8 text-5xl opacity-10 animate-jungle-sway pointer-events-none">🌿</div>
      <div className="fixed bottom-32 left-8 text-5xl opacity-10 animate-jungle-sway pointer-events-none" style={{ animationDelay: '1s' }}>🍃</div>
    </div>
  )
}
