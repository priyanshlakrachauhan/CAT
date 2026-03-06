export type World = 'ice' | 'fire' | 'jungle'
export type LOD = 1 | 2 | 3
export type AvatarType = 'wizard' | 'knight' | 'ranger' | 'rogue' | 'paladin' | 'druid' | 'bard' | 'sorcerer'

export interface Avatar {
  id: AvatarType
  name: string
  emoji: string
  description: string
  class: string
}

export interface User {
  id: string
  email: string
  name: string
  avatar: AvatarType
  xp: number
  level: number
  streak: number
  created_at: string
}

export interface Profile {
  id: string
  name: string
  avatar: AvatarType | null
  xp: number
  level: number
  streak: number
  last_active: string | null
  created_at: string
}

export interface Topic {
  id: string
  world: World
  name: string
  description: string
  order_index: number
  icon?: string
}

export interface Question {
  id: string
  topic_id: string
  lod: LOD
  content: string
  options: string[]
  correct_answer: number
  explanation: string
  created_at: string
}

export interface Answer {
  question_id: string
  selected_option: number
  is_correct: boolean
  time_taken_seconds?: number
}

export interface UserProgress {
  id: string
  user_id: string
  topic_id: string
  lod: LOD
  stars: number
  attempts: number
  completed_at: string | null
}

export interface Flashcard {
  id: string
  user_id: string | null
  word: string
  definition: string
  example: string
  mastered: boolean
  review_count: number
  next_review: string | null
  created_at: string
}

export interface ReadingComprehension {
  id: string
  title: string
  passage: string
  source: string
  difficulty: 'easy' | 'medium' | 'hard'
  created_at: string
  rc_questions?: RCQuestion[]
}

export interface RCQuestion {
  id: string
  rc_id: string
  question: string
  options: string[]
  correct_answer: number
  explanation: string
}

export interface UserRCProgress {
  id: string
  user_id: string
  rc_id: string
  score: number
  total: number
  completed_at: string
}

export interface Book {
  id: string
  title: string
  author: string
  world: World
  file_url: string
  description?: string
  created_at: string
}

export interface LRDISet {
  id: string
  title: string
  description: string
  data_passage: string
  difficulty: 'easy' | 'medium' | 'hard'
  created_at: string
  lrdi_questions?: LRDIQuestion[]
}

export interface LRDIQuestion {
  id: string
  set_id: string
  question: string
  options: string[]
  correct_answer: number
  explanation: string
  order_index: number
}

export interface UserLRDIProgress {
  id: string
  user_id: string
  set_id: string
  correct_count: number
  passed: boolean
  completed_at: string
}

export interface ExamPaper {
  id: string
  title: string
  year: number | null
  description: string
  duration_minutes: number
  total_questions: number
  created_at: string
}

export interface ExamQuestion {
  id: string
  exam_id: string
  section: 'qa' | 'varc' | 'lrdi'
  question: string
  options: string[]
  correct_answer: number
  explanation: string
}

export interface ExamAttempt {
  id: string
  user_id: string
  exam_id: string
  answers: Record<string, number>
  score: number | null
  section_scores: Record<string, number> | null
  started_at: string
  submitted_at: string | null
}

export interface DailyTask {
  user_id: string
  task_date: string
  flashcards_done: number
  essay_done: boolean
  updated_at: string
}

export interface QuizState {
  currentIndex: number
  answers: Answer[]
  completed: boolean
  score: number
  stars: number
  timeElapsed: number
}

export const AVATARS: Avatar[] = [
  { id: 'wizard', name: 'Wizard', emoji: '🧙', description: 'Master of arcane knowledge', class: 'Intelligence +3' },
  { id: 'knight', name: 'Knight', emoji: '⚔️', description: 'Champion of order and logic', class: 'Strength +3' },
  { id: 'ranger', name: 'Ranger', emoji: '🏹', description: 'Swift and precise thinker', class: 'Dexterity +3' },
  { id: 'rogue', name: 'Rogue', emoji: '🗡️', description: 'Master of tricky problems', class: 'Cunning +3' },
  { id: 'paladin', name: 'Paladin', emoji: '🛡️', description: 'Steadfast and disciplined', class: 'Wisdom +3' },
  { id: 'druid', name: 'Druid', emoji: '🌿', description: 'Attuned to patterns in nature', class: 'Perception +3' },
  { id: 'bard', name: 'Bard', emoji: '🎵', description: 'Eloquent verbal master', class: 'Charisma +3' },
  { id: 'sorcerer', name: 'Sorcerer', emoji: '✨', description: 'Raw magical power within', class: 'Power +3' },
]

export const QA_TOPICS: Omit<Topic, 'id' | 'created_at'>[] = [
  { world: 'ice', name: 'Arithmetic', description: 'Percentages, Profit & Loss, Time & Work', order_index: 1, icon: '🔢' },
  { world: 'ice', name: 'Algebra', description: 'Equations, Inequalities, Functions', order_index: 2, icon: '📐' },
  { world: 'ice', name: 'Geometry', description: 'Lines, Triangles, Circles, Mensuration', order_index: 3, icon: '📏' },
  { world: 'ice', name: 'Number Theory', description: 'Factors, LCM, HCF, Remainders', order_index: 4, icon: '🔱' },
  { world: 'ice', name: 'Modern Math', description: 'Permutations, Combinations, Probability', order_index: 5, icon: '🎲' },
  { world: 'ice', name: 'Progressions', description: 'AP, GP, HP, Series', order_index: 6, icon: '📈' },
]
