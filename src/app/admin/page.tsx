'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'
import { Upload, Plus, Trash2 } from 'lucide-react'

type Tab = 'questions' | 'rcs' | 'lrdi' | 'books' | 'exams' | 'flashcards'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'questions', label: 'QA Questions', icon: '❄️' },
  { id: 'rcs', label: 'RC Passages', icon: '🔥' },
  { id: 'lrdi', label: 'LRDI Sets', icon: '🌿' },
  { id: 'books', label: 'Books', icon: '📚' },
  { id: 'exams', label: 'Exam Papers', icon: '📜' },
  { id: 'flashcards', label: 'Flashcards', icon: '📝' },
]

function QAForm() {
  const [form, setForm] = useState({ topic_id: 'arithmetic', lod: '1', content: '', options: ['', '', '', ''], correct_answer: '0', explanation: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from('questions').insert({
        topic_id: form.topic_id, lod: parseInt(form.lod),
        content: form.content, options: form.options,
        correct_answer: parseInt(form.correct_answer), explanation: form.explanation,
      })
      if (error) throw error
      toast.success('Question added!')
      setForm({ ...form, content: '', options: ['', '', '', ''], explanation: '' })
    } catch (err: unknown) { toast.error(err instanceof Error ? err.message : 'Error') }
    setLoading(false)
  }

  const topics = ['arithmetic', 'algebra', 'geometry', 'number-theory', 'modern-math', 'progressions']

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-slate-400 block mb-1">Topic</label>
          <select value={form.topic_id} onChange={e => setForm(f => ({ ...f, topic_id: e.target.value }))} className="input-fantasy">
            {topics.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">LOD (Difficulty)</label>
          <select value={form.lod} onChange={e => setForm(f => ({ ...f, lod: e.target.value }))} className="input-fantasy">
            <option value="1">LOD 1 — Apprentice</option>
            <option value="2">LOD 2 — Journeyman</option>
            <option value="3">LOD 3 — Master</option>
          </select>
        </div>
      </div>
      <div>
        <label className="text-xs text-slate-400 block mb-1">Question</label>
        <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} required rows={3} className="input-fantasy resize-none" placeholder="Enter the question text..." />
      </div>
      <div>
        <label className="text-xs text-slate-400 block mb-1">Options (A, B, C, D)</label>
        {form.options.map((opt, i) => (
          <input key={i} value={opt} onChange={e => { const o = [...form.options]; o[i] = e.target.value; setForm(f => ({ ...f, options: o })) }} required className="input-fantasy mb-2" placeholder={`Option ${['A','B','C','D'][i]}`} />
        ))}
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-slate-400 block mb-1">Correct Answer</label>
          <select value={form.correct_answer} onChange={e => setForm(f => ({ ...f, correct_answer: e.target.value }))} className="input-fantasy">
            {['A (0)', 'B (1)', 'C (2)', 'D (3)'].map((l, i) => <option key={i} value={i}>{l}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="text-xs text-slate-400 block mb-1">Explanation</label>
        <textarea value={form.explanation} onChange={e => setForm(f => ({ ...f, explanation: e.target.value }))} rows={2} className="input-fantasy resize-none" placeholder="Explain the correct answer..." />
      </div>
      <Button type="submit" variant="ice" loading={loading} leftIcon={<Plus className="w-4 h-4" />}>Add Question</Button>
    </form>
  )
}

function RCForm() {
  const [form, setForm] = useState({ title: '', passage: '', source: '', difficulty: 'medium', questions: [{ question: '', options: ['', '', '', ''], correct_answer: '0', explanation: '' }] })
  const [loading, setLoading] = useState(false)

  const addQ = () => setForm(f => ({ ...f, questions: [...f.questions, { question: '', options: ['', '', '', ''], correct_answer: '0', explanation: '' }] }))
  const removeQ = (i: number) => setForm(f => ({ ...f, questions: f.questions.filter((_, j) => j !== i) }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const { data: rc, error } = await supabase.from('reading_comprehensions').insert({ title: form.title, passage: form.passage, source: form.source, difficulty: form.difficulty }).select().single()
      if (error || !rc) throw error
      const qs = form.questions.map(q => ({ rc_id: rc.id, question: q.question, options: q.options, correct_answer: parseInt(q.correct_answer), explanation: q.explanation }))
      await supabase.from('rc_questions').insert(qs)
      toast.success('RC uploaded!')
      setForm({ title: '', passage: '', source: '', difficulty: 'medium', questions: [{ question: '', options: ['', '', '', ''], correct_answer: '0', explanation: '' }] })
    } catch (err: unknown) { toast.error(err instanceof Error ? err.message : 'Error') }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required className="input-fantasy" placeholder="RC Title" />
      <input value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))} className="input-fantasy" placeholder="Source (e.g., The Hindu, Aeon)" />
      <select value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))} className="input-fantasy">
        <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
      </select>
      <textarea value={form.passage} onChange={e => setForm(f => ({ ...f, passage: e.target.value }))} required rows={8} className="input-fantasy resize-y" placeholder="Paste the reading passage here..." />

      <div className="border-t border-white/10 pt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-white">Questions</h3>
          <button type="button" onClick={addQ} className="text-sm text-purple-400 hover:text-purple-300">+ Add Question</button>
        </div>
        {form.questions.map((q, qi) => (
          <div key={qi} className="border border-white/10 bg-white/5 rounded-xl p-4 mb-4">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-semibold text-slate-400">Q{qi + 1}</span>
              {form.questions.length > 1 && <button type="button" onClick={() => removeQ(qi)} className="text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4" /></button>}
            </div>
            <textarea value={q.question} onChange={e => { const qs = [...form.questions]; qs[qi].question = e.target.value; setForm(f => ({ ...f, questions: qs })) }} required rows={2} className="input-fantasy resize-none mb-2" placeholder="Question text" />
            {q.options.map((opt, oi) => (
              <input key={oi} value={opt} onChange={e => { const qs = [...form.questions]; qs[qi].options[oi] = e.target.value; setForm(f => ({ ...f, questions: qs })) }} required className="input-fantasy mb-1.5" placeholder={`Option ${['A','B','C','D'][oi]}`} />
            ))}
            <select value={q.correct_answer} onChange={e => { const qs = [...form.questions]; qs[qi].correct_answer = e.target.value; setForm(f => ({ ...f, questions: qs })) }} className="input-fantasy mt-2">
              {['A (0)', 'B (1)', 'C (2)', 'D (3)'].map((l, i) => <option key={i} value={i}>{l}</option>)}
            </select>
            <textarea value={q.explanation} onChange={e => { const qs = [...form.questions]; qs[qi].explanation = e.target.value; setForm(f => ({ ...f, questions: qs })) }} rows={1} className="input-fantasy resize-none mt-2" placeholder="Explanation" />
          </div>
        ))}
      </div>
      <Button type="submit" variant="fire" loading={loading} leftIcon={<Upload className="w-4 h-4" />}>Upload RC</Button>
    </form>
  )
}

function FlashcardForm() {
  const [word, setWord] = useState('')
  const [definition, setDefinition] = useState('')
  const [example, setExample] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from('flashcards').insert({ word, definition, example, mastered: false, review_count: 0 })
      if (error) throw error
      toast.success('Flashcard added!')
      setWord(''); setDefinition(''); setExample('')
    } catch (err: unknown) { toast.error(err instanceof Error ? err.message : 'Error') }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      <input value={word} onChange={e => setWord(e.target.value)} required className="input-fantasy" placeholder="Word (e.g., Abstruse)" />
      <textarea value={definition} onChange={e => setDefinition(e.target.value)} required rows={3} className="input-fantasy resize-none" placeholder="Definition" />
      <textarea value={example} onChange={e => setExample(e.target.value)} rows={2} className="input-fantasy resize-none" placeholder="Example sentence" />
      <Button type="submit" variant="fire" loading={loading} leftIcon={<Plus className="w-4 h-4" />}>Add Flashcard</Button>
    </form>
  )
}

function LRDIForm() {
  const [form, setForm] = useState({ title: '', description: '', data_passage: '', difficulty: 'medium', questions: Array(5).fill(null).map(() => ({ question: '', options: ['', '', '', ''], correct_answer: '0', explanation: '', order_index: 0 })) })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const { data: set, error } = await supabase.from('lrdi_sets').insert({ title: form.title, description: form.description, data_passage: form.data_passage, difficulty: form.difficulty }).select().single()
      if (error || !set) throw error
      const qs = form.questions.map((q, i) => ({ set_id: set.id, question: q.question, options: q.options, correct_answer: parseInt(q.correct_answer), explanation: q.explanation, order_index: i }))
      await supabase.from('lrdi_questions').insert(qs)
      toast.success('LRDI Set uploaded!')
    } catch (err: unknown) { toast.error(err instanceof Error ? err.message : 'Error') }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required className="input-fantasy" placeholder="Set Title" />
      <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-fantasy" placeholder="Brief description" />
      <select value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))} className="input-fantasy">
        <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
      </select>
      <textarea value={form.data_passage} onChange={e => setForm(f => ({ ...f, data_passage: e.target.value }))} required rows={6} className="input-fantasy resize-y" placeholder="Paste the data / case information here..." />
      <div className="border-t border-white/10 pt-4 space-y-4">
        <h3 className="font-semibold text-white">5 Questions (need 3/5 to clear)</h3>
        {form.questions.map((q, qi) => (
          <div key={qi} className="border border-white/10 bg-white/5 rounded-xl p-4">
            <p className="text-sm text-slate-400 mb-2">Q{qi + 1}</p>
            <textarea value={q.question} onChange={e => { const qs = [...form.questions]; qs[qi].question = e.target.value; setForm(f => ({ ...f, questions: qs })) }} required rows={2} className="input-fantasy resize-none mb-2" placeholder="Question text" />
            {q.options.map((opt, oi) => (
              <input key={oi} value={opt} onChange={e => { const qs = [...form.questions]; qs[qi].options[oi] = e.target.value; setForm(f => ({ ...f, questions: qs })) }} required className="input-fantasy mb-1.5" placeholder={`Option ${['A','B','C','D'][oi]}`} />
            ))}
            <select value={q.correct_answer} onChange={e => { const qs = [...form.questions]; qs[qi].correct_answer = e.target.value; setForm(f => ({ ...f, questions: qs })) }} className="input-fantasy mt-2">
              {['A (0)', 'B (1)', 'C (2)', 'D (3)'].map((l, i) => <option key={i} value={i}>{l}</option>)}
            </select>
          </div>
        ))}
      </div>
      <Button type="submit" variant="jungle" loading={loading} leftIcon={<Upload className="w-4 h-4" />}>Upload LRDI Set</Button>
    </form>
  )
}

function ExamForm() {
  const [form, setForm] = useState({ title: '', year: '', description: '', duration_minutes: '120', total_questions: '66' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from('exams').insert({ title: form.title, year: form.year ? parseInt(form.year) : null, description: form.description, duration_minutes: parseInt(form.duration_minutes), total_questions: parseInt(form.total_questions) })
      if (error) throw error
      toast.success('Exam created! Now add questions to it from the database.')
      setForm({ title: '', year: '', description: '', duration_minutes: '120', total_questions: '66' })
    } catch (err: unknown) { toast.error(err instanceof Error ? err.message : 'Error') }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required className="input-fantasy" placeholder="Exam Title (e.g., CAT 2024 Mock 1)" />
      <input value={form.year} onChange={e => setForm(f => ({ ...f, year: e.target.value }))} type="number" className="input-fantasy" placeholder="Year (optional, e.g., 2024)" />
      <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} className="input-fantasy resize-none" placeholder="Brief description" />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-slate-400 block mb-1">Duration (minutes)</label>
          <input value={form.duration_minutes} onChange={e => setForm(f => ({ ...f, duration_minutes: e.target.value }))} type="number" required className="input-fantasy" />
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">Total Questions</label>
          <input value={form.total_questions} onChange={e => setForm(f => ({ ...f, total_questions: e.target.value }))} type="number" required className="input-fantasy" />
        </div>
      </div>
      <Button type="submit" variant="gold" loading={loading} leftIcon={<Plus className="w-4 h-4" />}>Create Exam</Button>
    </form>
  )
}

function BooksForm() {
  const [form, setForm] = useState({ title: '', author: '', world: 'fire', file_url: '', description: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from('books').insert(form)
      if (error) throw error
      toast.success('Book added!')
      setForm({ title: '', author: '', world: 'fire', file_url: '', description: '' })
    } catch (err: unknown) { toast.error(err instanceof Error ? err.message : 'Error') }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required className="input-fantasy" placeholder="Book Title" />
      <input value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} className="input-fantasy" placeholder="Author" />
      <select value={form.world} onChange={e => setForm(f => ({ ...f, world: e.target.value }))} className="input-fantasy">
        <option value="ice">❄️ Ice World (QA)</option>
        <option value="fire">🔥 Fire World (VARC)</option>
        <option value="jungle">🌿 Jungle World (LRDI)</option>
      </select>
      <input value={form.file_url} onChange={e => setForm(f => ({ ...f, file_url: e.target.value }))} required className="input-fantasy" placeholder="File URL (PDF link or Supabase Storage URL)" />
      <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} className="input-fantasy resize-none" placeholder="Brief description (optional)" />
      <Button type="submit" variant="primary" loading={loading} leftIcon={<Upload className="w-4 h-4" />}>Add Book</Button>
    </form>
  )
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>('questions')

  const tabContent: Record<Tab, React.ReactNode> = {
    questions: <QAForm />,
    rcs: <RCForm />,
    lrdi: <LRDIForm />,
    books: <BooksForm />,
    exams: <ExamForm />,
    flashcards: <FlashcardForm />,
  }

  return (
    <div className="min-h-screen bg-gradient-fantasy px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="text-5xl mb-3">🏰</div>
          <h1 className="font-fantasy text-4xl font-bold gradient-text-gold">Admin Sanctum</h1>
          <p className="text-slate-400 mt-2">Manage content across all three worlds</p>
        </div>

        {/* Warning */}
        <div className="mb-6 rounded-xl border border-red-500/30 bg-red-900/15 p-3 text-sm text-red-300 text-center">
          ⚠️ Admin panel — ensure you are authorized before making changes
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-150 border',
                activeTab === tab.id
                  ? 'bg-purple-700 border-purple-500 text-white'
                  : 'border-white/10 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              )}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-6">
          <h2 className="font-fantasy text-xl font-bold text-white mb-5">
            {TABS.find(t => t.id === activeTab)?.icon} {TABS.find(t => t.id === activeTab)?.label}
          </h2>
          {tabContent[activeTab]}
        </div>
      </div>
    </div>
  )
}
