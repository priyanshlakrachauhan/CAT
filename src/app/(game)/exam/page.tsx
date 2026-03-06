import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ScrollText, Clock, Trophy, ChevronRight } from 'lucide-react'

export default async function ExamListPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: exams }, { data: attempts }] = await Promise.all([
    supabase.from('exams').select('*').order('created_at', { ascending: false }),
    supabase.from('exam_attempts').select('exam_id, score, submitted_at').eq('user_id', user.id),
  ])

  const attemptMap = new Map(attempts?.map(a => [a.exam_id, a]) ?? [])

  return (
    <div className="max-w-4xl mx-auto py-4 animate-slide-up space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="text-5xl mb-3 animate-float">📜</div>
        <h1 className="font-fantasy text-4xl font-bold gradient-text-gold mb-2">Exam Hall</h1>
        <p className="text-slate-400">
          Test your full knowledge across all three realms. The CAT awaits.
        </p>
      </div>

      {/* Lore box */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-900/15 p-4 text-sm text-slate-400 italic text-center">
        &ldquo;The Exam Hall is the ultimate crucible. Two hours. Three sections.
        One destiny. Prove your worth, scholar.&rdquo;
      </div>

      {/* Exam format info */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { section: 'VARC', icon: '🔥', desc: '24 questions • 40 min', color: 'border-fire-mid/30 bg-fire-deep/20 text-fire-light' },
          { section: 'LRDI', icon: '🌿', desc: '20 questions • 40 min', color: 'border-jungle-mid/30 bg-jungle-deep/20 text-jungle-light' },
          { section: 'QA', icon: '❄️', desc: '22 questions • 40 min', color: 'border-ice-mid/30 bg-ice-deep/20 text-ice-light' },
        ].map(s => (
          <div key={s.section} className={`rounded-xl border p-4 text-center ${s.color}`}>
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="font-fantasy font-bold">{s.section}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.desc}</div>
          </div>
        ))}
      </div>

      {/* Exams list */}
      <div>
        <h2 className="font-fantasy text-xl font-bold text-white mb-4 flex items-center gap-2">
          <ScrollText className="w-5 h-5 text-amber-400" />
          Available Exams
        </h2>

        {exams && exams.length > 0 ? (
          <div className="space-y-3">
            {exams.map(exam => {
              const attempt = attemptMap.get(exam.id)
              const attempted = !!attempt?.submitted_at

              return (
                <div key={exam.id} className="rounded-2xl border border-white/10 bg-white/5 p-5 hover:bg-white/8 transition-all duration-200">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-fantasy font-bold text-white">{exam.title}</h3>
                        {exam.year && (
                          <span className="text-xs bg-purple-900/40 border border-purple-500/30 text-purple-300 rounded-full px-2 py-0.5">
                            {exam.year}
                          </span>
                        )}
                        {attempted && (
                          <span className="text-xs bg-green-900/40 border border-green-700/30 text-green-400 rounded-full px-2 py-0.5 flex items-center gap-1">
                            <Trophy className="w-3 h-3" />
                            Score: {attempt.score}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-400 mb-3">{exam.description}</p>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {exam.duration_minutes} minutes
                        </span>
                        <span>{exam.total_questions} questions</span>
                        {attempted && attempt.submitted_at && (
                          <span>Taken {new Date(attempt.submitted_at).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                    <Link href={`/exam/${exam.id}`} className="flex-shrink-0">
                      <button className="flex items-center gap-2 bg-amber-700 hover:bg-amber-600 text-white px-4 py-2 rounded-xl font-fantasy text-sm font-semibold transition-colors">
                        {attempted ? 'Retake' : 'Enter'}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-16 text-center">
            <div className="text-5xl mb-4 opacity-30">📜</div>
            <p className="text-slate-500">No exams available yet. Ask your admin to upload exam papers.</p>
          </div>
        )}
      </div>

      {/* Score history */}
      {attempts && attempts.filter(a => a.submitted_at).length > 0 && (
        <div>
          <h2 className="font-fantasy text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            Your Scores
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {attempts.filter(a => a.submitted_at).map(a => {
              const exam = exams?.find(e => e.id === a.exam_id)
              if (!exam) return null
              const pct = exam.total_questions > 0 ? Math.round(((a.score ?? 0) / exam.total_questions) * 100) : 0
              return (
                <div key={a.exam_id} className="rounded-xl border border-white/10 bg-white/5 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">{exam.title}</p>
                    <p className="text-xs text-slate-500">{new Date(a.submitted_at!).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-fantasy text-lg font-bold text-amber-400">{a.score}</div>
                    <div className="text-xs text-slate-500">{pct}%</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
