import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect, notFound } from 'next/navigation'
import LRDIClient from './LRDIClient'

export default async function LRDISetPage({ params }: { params: Promise<{ setId: string }> }) {
  const { setId } = await params
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: set } = await supabase
    .from('lrdi_sets')
    .select('*, lrdi_questions(*)')
    .eq('id', setId)
    .single()

  if (!set) notFound()

  const { data: existing } = await supabase
    .from('user_lrdi_progress')
    .select('*')
    .eq('user_id', user.id)
    .eq('set_id', setId)
    .single()

  const questions = ((set.lrdi_questions ?? []) as Array<Record<string, unknown>>)
    .sort((a, b) => (a.order_index as number) - (b.order_index as number))
    .map(q => ({ ...q, options: q.options as string[] }))

  return (
    <LRDIClient
      set={{ ...set, difficulty: set.difficulty as 'easy' | 'medium' | 'hard' }}
      questions={questions as Parameters<typeof LRDIClient>[0]['questions']}
      userId={user.id}
      previousAttempt={existing ?? null}
    />
  )
}
