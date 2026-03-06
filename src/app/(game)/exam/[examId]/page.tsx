import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect, notFound } from 'next/navigation'
import ExamClient from './ExamClient'

export default async function ExamPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = await params
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: exam }, { data: questions }] = await Promise.all([
    supabase.from('exams').select('*').eq('id', examId).single(),
    supabase.from('exam_questions').select('*').eq('exam_id', examId),
  ])

  if (!exam) notFound()

  const { data: existing } = await supabase
    .from('exam_attempts')
    .select('*')
    .eq('user_id', user.id)
    .eq('exam_id', examId)
    .not('submitted_at', 'is', null)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .single()

  return (
    <ExamClient
      exam={exam}
      questions={(questions ?? []).map(q => ({ ...q, options: q.options as string[], section: q.section as 'qa' | 'varc' | 'lrdi' }))}
      userId={user.id}
      previousAttempt={existing ?? null}
    />
  )
}
