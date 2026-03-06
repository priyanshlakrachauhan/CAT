// Minimal Database type stub – replace with generated types from `supabase gen types typescript`
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type ProfileRow = {
  id: string; name: string; avatar: string | null; xp: number; level: number
  streak: number; last_active: string | null; created_at: string
}
type TopicRow = {
  id: string; world: string; name: string; description: string; order_index: number
  icon: string | null; created_at: string
}
type QuestionRow = {
  id: string; topic_id: string; lod: number; content: string; options: Json
  correct_answer: number; explanation: string; created_at: string
}
type UserProgressRow = {
  id: string; user_id: string; topic_id: string; lod: number; stars: number
  attempts: number; completed_at: string | null
}
type RCRow = {
  id: string; title: string; passage: string; source: string; difficulty: string; created_at: string
}
type RCQuestionRow = {
  id: string; rc_id: string; question: string; options: Json; correct_answer: number; explanation: string
}
type UserRCProgressRow = {
  id: string; user_id: string; rc_id: string; score: number; total: number; completed_at: string
}
type FlashcardRow = {
  id: string; user_id: string | null; word: string; definition: string; example: string
  mastered: boolean; review_count: number; next_review: string | null; created_at: string
}
type LRDISetRow = {
  id: string; title: string; description: string; data_passage: string; difficulty: string; created_at: string
}
type LRDIQuestionRow = {
  id: string; set_id: string; question: string; options: Json; correct_answer: number
  explanation: string; order_index: number
}
type UserLRDIProgressRow = {
  id: string; user_id: string; set_id: string; correct_count: number; passed: boolean; completed_at: string
}
type BookRow = {
  id: string; title: string; author: string; world: string; file_url: string
  description: string | null; created_at: string
}
type ExamRow = {
  id: string; title: string; year: number | null; description: string
  duration_minutes: number; total_questions: number; created_at: string
}
type ExamQuestionRow = {
  id: string; exam_id: string; section: string; question: string; options: Json
  correct_answer: number; explanation: string
}
type ExamAttemptRow = {
  id: string; user_id: string; exam_id: string; answers: Json; score: number | null
  section_scores: Json | null; started_at: string; submitted_at: string | null
}
type DailyTaskRow = {
  user_id: string; task_date: string; flashcards_done: number; essay_done: boolean; updated_at: string
}

export interface Database {
  public: {
    Tables: {
      profiles:           { Row: ProfileRow;          Insert: Partial<ProfileRow>;          Update: Partial<ProfileRow> }
      topics:             { Row: TopicRow;             Insert: Partial<TopicRow>;             Update: Partial<TopicRow> }
      questions:          { Row: QuestionRow;          Insert: Partial<QuestionRow>;          Update: Partial<QuestionRow> }
      user_progress:      { Row: UserProgressRow;      Insert: Partial<UserProgressRow>;      Update: Partial<UserProgressRow> }
      reading_comprehensions: { Row: RCRow;            Insert: Partial<RCRow>;                Update: Partial<RCRow> }
      rc_questions:       { Row: RCQuestionRow;        Insert: Partial<RCQuestionRow>;        Update: Partial<RCQuestionRow> }
      user_rc_progress:   { Row: UserRCProgressRow;    Insert: Partial<UserRCProgressRow>;    Update: Partial<UserRCProgressRow> }
      flashcards:         { Row: FlashcardRow;         Insert: Partial<FlashcardRow>;         Update: Partial<FlashcardRow> }
      lrdi_sets:          { Row: LRDISetRow;           Insert: Partial<LRDISetRow>;           Update: Partial<LRDISetRow> }
      lrdi_questions:     { Row: LRDIQuestionRow;      Insert: Partial<LRDIQuestionRow>;      Update: Partial<LRDIQuestionRow> }
      user_lrdi_progress: { Row: UserLRDIProgressRow;  Insert: Partial<UserLRDIProgressRow>;  Update: Partial<UserLRDIProgressRow> }
      books:              { Row: BookRow;              Insert: Partial<BookRow>;              Update: Partial<BookRow> }
      exams:              { Row: ExamRow;              Insert: Partial<ExamRow>;              Update: Partial<ExamRow> }
      exam_questions:     { Row: ExamQuestionRow;      Insert: Partial<ExamQuestionRow>;      Update: Partial<ExamQuestionRow> }
      exam_attempts:      { Row: ExamAttemptRow;       Insert: Partial<ExamAttemptRow>;       Update: Partial<ExamAttemptRow> }
      daily_tasks:        { Row: DailyTaskRow;         Insert: Partial<DailyTaskRow>;         Update: Partial<DailyTaskRow> }
    }
    Views: Record<string, never>
    Functions: {
      increment_xp: { Args: { user_id: string; amount: number }; Returns: void }
    }
    Enums: Record<string, never>
  }
}
