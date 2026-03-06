import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import StarRating from '@/components/ui/StarRating'
import ProgressBar from '@/components/ui/ProgressBar'

const QA_TOPICS = [
  { id: 'arithmetic',   name: 'Arithmetic',    icon: '🔢', desc: 'Percentages, Profit & Loss, Time & Work, Ratios' },
  { id: 'algebra',      name: 'Algebra',        icon: '📐', desc: 'Equations, Inequalities, Functions, Surds' },
  { id: 'geometry',     name: 'Geometry',       icon: '📏', desc: 'Lines, Triangles, Circles, Mensuration' },
  { id: 'number-theory',name: 'Number Theory',  icon: '🔱', desc: 'Factors, LCM, HCF, Remainders, Divisibility' },
  { id: 'modern-math',  name: 'Modern Math',    icon: '🎲', desc: 'Permutations, Combinations, Probability' },
  { id: 'progressions', name: 'Progressions',   icon: '📈', desc: 'AP, GP, HP, Special Series' },
]

const LOD_CONFIG = [
  { lod: 1, label: 'Apprentice', desc: 'Foundational concepts', color: 'text-green-400' },
  { lod: 2, label: 'Journeyman', desc: 'Intermediate difficulty', color: 'text-yellow-400' },
  { lod: 3, label: 'Master',     desc: 'CAT-level challenge',    color: 'text-red-400' },
]

export default async function IceWorldPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Fetch user progress for all topics
  const { data: progress } = await supabase
    .from('user_progress')
    .select('*')
    .eq('user_id', user.id)

  const getProgress = (topicId: string, lod: number) =>
    progress?.find(p => p.topic_id === topicId && p.lod === lod)

  const getTopicStars = (topicId: string) => {
    return LOD_CONFIG.reduce((sum, { lod }) => {
      const p = getProgress(topicId, lod)
      return sum + (p?.stars ?? 0)
    }, 0)
  }

  return (
    <div className="ice-theme min-h-screen -mx-4 sm:-mx-6 -mt-8 px-4 sm:px-6 pt-8 pb-16">
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-10 animate-slide-up">
        <div className="flex items-center gap-4 mb-4">
          <span className="text-6xl animate-float">❄️</span>
          <div>
            <h1 className="font-fantasy text-4xl font-bold gradient-text-ice">Ice World</h1>
            <p className="text-ice-light/80 mt-1">Quantitative Aptitude — Forge your mathematical might</p>
          </div>
        </div>

        {/* Lore */}
        <div className="rounded-xl border border-ice-mid/30 bg-ice-deep/40 p-4 text-sm text-slate-400 italic">
          &ldquo;In the frozen realm of numbers, only the keenest minds survive. Master each topic across three
          Levels of Difficulty and earn your stars, brave mathematician.&rdquo;
        </div>
      </div>

      {/* LOD Legend */}
      <div className="max-w-5xl mx-auto mb-8">
        <div className="flex flex-wrap gap-3">
          {LOD_CONFIG.map(({ lod, label, desc, color }) => (
            <div key={lod} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
              <span className={`font-bold ${color}`}>LOD {lod}</span>
              <span className="text-slate-400">— {label}</span>
              <span className="text-slate-600 hidden sm:inline">({desc})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Topics Grid */}
      <div className="max-w-5xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {QA_TOPICS.map(topic => {
          const totalStars = getTopicStars(topic.id)
          const maxStars = 9 // 3 LODs × 3 stars

          return (
            <div
              key={topic.id}
              className="ice-crystal rounded-2xl p-5 hover:-translate-y-1 hover:shadow-ice-glow transition-all duration-300"
            >
              {/* Topic header */}
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{topic.icon}</span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-fantasy font-bold text-ice-light">{topic.name}</h3>
                  <p className="text-xs text-slate-500 truncate">{topic.desc}</p>
                </div>
              </div>

              {/* Overall progress */}
              <ProgressBar
                value={totalStars}
                max={maxStars}
                color="ice"
                size="xs"
                className="mb-4"
              />

              {/* LOD levels */}
              <div className="space-y-2">
                {LOD_CONFIG.map(({ lod, label, color }) => {
                  const p = getProgress(topic.id, lod)
                  const cleared = (p?.stars ?? 0) >= 2

                  return (
                    <Link
                      key={lod}
                      href={`/ice-world/${topic.id}/${lod}`}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-all duration-200
                        ${cleared
                          ? 'border-ice-mid/50 bg-ice-mid/10 hover:bg-ice-mid/20'
                          : 'border-white/10 bg-white/5 hover:bg-white/10'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold text-xs ${color}`}>LOD {lod}</span>
                        <span className="text-slate-400">{label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <StarRating stars={p?.stars ?? 0} size="sm" />
                        {cleared && <span className="text-green-400 text-xs">✓</span>}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Crystal decorations */}
      <div className="fixed top-40 right-10 text-4xl opacity-10 animate-float pointer-events-none" style={{ animationDelay: '0.5s' }}>
        💎
      </div>
      <div className="fixed bottom-40 left-10 text-5xl opacity-10 animate-float pointer-events-none" style={{ animationDelay: '1s' }}>
        ❄️
      </div>
    </div>
  )
}
