-- ============================================================
-- CAT Quest: The Scholar's Journey — Supabase Migration 001
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Profiles ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL DEFAULT '',
  avatar      TEXT,
  xp          INTEGER NOT NULL DEFAULT 0,
  level       INTEGER NOT NULL DEFAULT 1,
  streak      INTEGER NOT NULL DEFAULT 0,
  last_active TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- ─── Topics ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.topics (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world       TEXT NOT NULL CHECK (world IN ('ice', 'fire', 'jungle')),
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  order_index INTEGER NOT NULL DEFAULT 0,
  icon        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Topics are viewable by all authenticated users"
  ON public.topics FOR SELECT USING (auth.role() = 'authenticated');

-- ─── Questions ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.questions (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  topic_id       TEXT NOT NULL,  -- matches slug (e.g. 'arithmetic')
  lod            INTEGER NOT NULL CHECK (lod IN (1, 2, 3)),
  content        TEXT NOT NULL,
  options        JSONB NOT NULL DEFAULT '[]',
  correct_answer INTEGER NOT NULL,
  explanation    TEXT NOT NULL DEFAULT '',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Questions viewable by authenticated users"
  ON public.questions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can insert questions"
  ON public.questions FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ─── User Progress ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_progress (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id     TEXT NOT NULL,
  lod          INTEGER NOT NULL CHECK (lod IN (1, 2, 3)),
  stars        INTEGER NOT NULL DEFAULT 0 CHECK (stars BETWEEN 0 AND 3),
  attempts     INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, topic_id, lod)
);

ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own progress"
  ON public.user_progress FOR ALL USING (auth.uid() = user_id);

-- ─── Reading Comprehensions ───────────────────────────────────
CREATE TABLE IF NOT EXISTS public.reading_comprehensions (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title      TEXT NOT NULL,
  passage    TEXT NOT NULL,
  source     TEXT NOT NULL DEFAULT '',
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.reading_comprehensions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "RCs viewable by authenticated users"
  ON public.reading_comprehensions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can insert RCs"
  ON public.reading_comprehensions FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ─── RC Questions ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.rc_questions (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rc_id          UUID NOT NULL REFERENCES public.reading_comprehensions(id) ON DELETE CASCADE,
  question       TEXT NOT NULL,
  options        JSONB NOT NULL DEFAULT '[]',
  correct_answer INTEGER NOT NULL,
  explanation    TEXT NOT NULL DEFAULT ''
);

ALTER TABLE public.rc_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "RC questions viewable by authenticated users"
  ON public.rc_questions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can insert RC questions"
  ON public.rc_questions FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ─── User RC Progress ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_rc_progress (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rc_id        UUID NOT NULL REFERENCES public.reading_comprehensions(id) ON DELETE CASCADE,
  score        INTEGER NOT NULL DEFAULT 0,
  total        INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, rc_id)
);

ALTER TABLE public.user_rc_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own RC progress"
  ON public.user_rc_progress FOR ALL USING (auth.uid() = user_id);

-- ─── Flashcards ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.flashcards (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID REFERENCES auth.users(id) ON DELETE CASCADE,  -- NULL = global card
  word         TEXT NOT NULL,
  definition   TEXT NOT NULL,
  example      TEXT NOT NULL DEFAULT '',
  mastered     BOOLEAN NOT NULL DEFAULT FALSE,
  review_count INTEGER NOT NULL DEFAULT 0,
  next_review  TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view global and their own flashcards"
  ON public.flashcards FOR SELECT USING (user_id IS NULL OR auth.uid() = user_id);
CREATE POLICY "Admins can insert global flashcards"
  ON public.flashcards FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update flashcard review counts"
  ON public.flashcards FOR UPDATE USING (user_id IS NULL OR auth.uid() = user_id);

-- ─── LRDI Sets ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.lrdi_sets (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title        TEXT NOT NULL,
  description  TEXT NOT NULL DEFAULT '',
  data_passage TEXT NOT NULL,
  difficulty   TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.lrdi_sets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "LRDI sets viewable by authenticated users"
  ON public.lrdi_sets FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can insert LRDI sets"
  ON public.lrdi_sets FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ─── LRDI Questions ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.lrdi_questions (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  set_id         UUID NOT NULL REFERENCES public.lrdi_sets(id) ON DELETE CASCADE,
  question       TEXT NOT NULL,
  options        JSONB NOT NULL DEFAULT '[]',
  correct_answer INTEGER NOT NULL,
  explanation    TEXT NOT NULL DEFAULT '',
  order_index    INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE public.lrdi_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "LRDI questions viewable by authenticated users"
  ON public.lrdi_questions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can insert LRDI questions"
  ON public.lrdi_questions FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ─── User LRDI Progress ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_lrdi_progress (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  set_id        UUID NOT NULL REFERENCES public.lrdi_sets(id) ON DELETE CASCADE,
  correct_count INTEGER NOT NULL DEFAULT 0,
  passed        BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, set_id)
);

ALTER TABLE public.user_lrdi_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own LRDI progress"
  ON public.user_lrdi_progress FOR ALL USING (auth.uid() = user_id);

-- ─── Books ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.books (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  author      TEXT NOT NULL DEFAULT '',
  world       TEXT NOT NULL CHECK (world IN ('ice', 'fire', 'jungle')),
  file_url    TEXT NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Books viewable by authenticated users"
  ON public.books FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can insert books"
  ON public.books FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ─── Exams ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.exams (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title            TEXT NOT NULL,
  year             INTEGER,
  description      TEXT NOT NULL DEFAULT '',
  duration_minutes INTEGER NOT NULL DEFAULT 120,
  total_questions  INTEGER NOT NULL DEFAULT 66,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Exams viewable by authenticated users"
  ON public.exams FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can insert exams"
  ON public.exams FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ─── Exam Questions ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.exam_questions (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exam_id        UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  section        TEXT NOT NULL CHECK (section IN ('qa', 'varc', 'lrdi')),
  question       TEXT NOT NULL,
  options        JSONB NOT NULL DEFAULT '[]',
  correct_answer INTEGER NOT NULL,
  explanation    TEXT NOT NULL DEFAULT ''
);

ALTER TABLE public.exam_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Exam questions viewable by authenticated users"
  ON public.exam_questions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can insert exam questions"
  ON public.exam_questions FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ─── Exam Attempts ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.exam_attempts (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exam_id       UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  answers       JSONB NOT NULL DEFAULT '{}',
  score         INTEGER,
  section_scores JSONB,
  started_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at  TIMESTAMPTZ
);

ALTER TABLE public.exam_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own exam attempts"
  ON public.exam_attempts FOR ALL USING (auth.uid() = user_id);

-- ─── Daily Tasks ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.daily_tasks (
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_date       DATE NOT NULL DEFAULT CURRENT_DATE,
  flashcards_done INTEGER NOT NULL DEFAULT 0,
  essay_done      BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, task_date)
);

ALTER TABLE public.daily_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own daily tasks"
  ON public.daily_tasks FOR ALL USING (auth.uid() = user_id);

-- ─── Helper Function: increment_xp ───────────────────────────
CREATE OR REPLACE FUNCTION public.increment_xp(user_id UUID, amount INTEGER)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  new_xp    INTEGER;
  new_level INTEGER;
BEGIN
  UPDATE public.profiles
  SET xp = xp + amount
  WHERE id = user_id
  RETURNING xp INTO new_xp;

  -- Recalculate level: level = floor(sqrt(xp / 100)) + 1
  new_level := FLOOR(SQRT(new_xp / 100.0)) + 1;

  UPDATE public.profiles
  SET level = new_level,
      last_active = NOW()
  WHERE id = user_id;
END;
$$;

-- ─── Trigger: auto-create profile on signup ───────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, xp, level, streak)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    0,
    1,
    0
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─── Indexes ──────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_questions_topic_lod ON public.questions(topic_id, lod);
CREATE INDEX IF NOT EXISTS idx_user_progress_user ON public.user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_topic ON public.user_progress(topic_id, lod);
CREATE INDEX IF NOT EXISTS idx_flashcards_user ON public.flashcards(user_id);
CREATE INDEX IF NOT EXISTS idx_exam_attempts_user ON public.exam_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_lrdi_questions_set ON public.lrdi_questions(set_id, order_index);
CREATE INDEX IF NOT EXISTS idx_rc_questions_rc ON public.rc_questions(rc_id);
