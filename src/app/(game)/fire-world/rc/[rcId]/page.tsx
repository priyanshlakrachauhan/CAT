import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect, notFound } from 'next/navigation'
import RCQuizClient from './RCQuizClient'

export default async function RCPage({ params }: { params: Promise<{ rcId: string }> }) {
  const { rcId } = await params
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: rc } = await supabase
    .from('reading_comprehensions')
    .select('*, rc_questions(*)')
    .eq('id', rcId)
    .single()

  if (!rc) notFound()

  // Check existing progress
  const { data: existing } = await supabase
    .from('user_rc_progress')
    .select('*')
    .eq('user_id', user.id)
    .eq('rc_id', rcId)
    .single()

  return (
    <RCQuizClient
      rc={{
        ...rc,
        difficulty: rc.difficulty as 'easy' | 'medium' | 'hard',
        rc_questions: (rc.rc_questions ?? []).map((q: Record<string, unknown>) => ({
          ...q,
          options: q.options as string[],
        })),
      }}
      userId={user.id}
      previousScore={existing?.score ?? null}
    />
  )
}
