# ⚔️ CAT Quest: The Scholar's Journey

> A gamified CAT (Common Admission Test) exam preparation web app built with Next.js 14, Supabase, and a Dungeons & Dragons fantasy theme.

---

## 🗺️ Overview

CAT Quest transforms your CAT preparation into an epic RPG adventure. Choose your hero avatar, explore three mystical worlds—each corresponding to a CAT section—earn stars, gain XP, and master every topic through gamified learning.

| World | Section | Theme |
|-------|---------|-------|
| ❄️ **Ice World** | Quantitative Aptitude | Frozen tundra, ice crystals, blues |
| 🔥 **Fire World** | VARC | Volcanic realm, flames, oranges |
| 🌿 **Jungle World** | LRDI | Ancient jungle, vines, greens |

---

## ✨ Features

### 🧙 Hero System
- Choose from 8 fantasy avatars (Wizard, Knight, Ranger, Rogue, Paladin, Druid, Bard, Sorcerer)
- XP-based leveling system with smooth progress bars
- Daily streak tracking

### ❄️ Ice World — Quantitative Aptitude
- 6 topic areas: Arithmetic, Algebra, Geometry, Number Theory, Modern Math, Progressions
- 3 Levels of Difficulty (LOD 1 / 2 / 3)
- 1–3 star scoring system (need ≥2 stars to clear a level)
- AI-powered hints via OpenAI

### 🔥 Fire World — VARC
- Reading Comprehension library with timed passages
- **Vocabulary Forge**: Spaced-repetition flashcard system with 3D flip animation
- Aeon Essay daily reading integration
- Book Room for supplementary PDF materials
- Daily quest tracking

### 🌿 Jungle World — LRDI
- LRDI set batches (5 questions each)
- Pass threshold: 3/5 correct questions
- Data interpretation with dedicated passage viewer
- Question-by-question navigator

### 📜 Exam Hall
- Full-length CAT mock exams
- Previous year papers
- 2-hour timer with real-time countdown
- Section navigation (VARC → LRDI → QA)
- Question palette (answered/marked/skipped)
- Detailed score breakdown by section

### 🤖 AI Integration
- OpenAI-powered hints for quiz questions
- Hints guide without revealing answers
- Graceful fallback when API key is not set

### 🏰 Admin Panel
- Upload QA questions with topic/LOD selection
- Upload Reading Comprehensions with questions
- Upload LRDI sets (5 questions each)
- Add books/PDFs per world
- Create exam papers
- Manage vocabulary flashcards

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **Next.js 14** (App Router) | Framework with server components |
| **TypeScript** | Type safety |
| **Tailwind CSS** | Styling with custom fantasy theme |
| **Supabase** | Database, Auth, and Storage |
| **@supabase/ssr** | Server-side rendering auth |
| **Framer Motion** | Flashcard 3D flip animations |
| **Lucide React** | Icons |
| **React Hot Toast** | Notifications |
| **OpenAI** | AI-powered hints |
| **Cinzel + Inter** | Google Fonts (fantasy headings + body) |

---

## 🚀 Setup Guide

### Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) account
- (Optional) An [OpenAI](https://platform.openai.com) account for AI hints

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd CAT
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration:
   ```sql
   -- Copy and paste the contents of:
   supabase/migrations/001_initial_schema.sql
   ```
3. Go to **Authentication → Settings** and configure:
   - Site URL: `http://localhost:3000` (dev) or your production URL
   - Redirect URLs: `http://localhost:3000/**`

### 3. Configure Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...   # Optional: for admin operations
NEXT_PUBLIC_AEON_ESSAYS_URL=https://aeon.co/essays
OPENAI_API_KEY=sk-...                  # Optional: for AI hints
```

Get your keys from **Supabase Dashboard → Project Settings → API**.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your quest begin!

---

## 📦 How to Add Content

### Adding QA Questions (via Admin Panel)

1. Go to `/admin`
2. Click **QA Questions** tab
3. Select topic (Arithmetic, Algebra, etc.) and LOD (1/2/3)
4. Fill in question, 4 options, correct answer index, and explanation
5. Click **Add Question**

### Adding Reading Comprehensions

1. Go to `/admin` → **RC Passages** tab
2. Enter title, source, and difficulty
3. Paste the passage text
4. Add 3–6 questions with options and explanations
5. Click **Upload RC**

### Adding LRDI Sets

1. Go to `/admin` → **LRDI Sets** tab
2. Fill in title, description, and paste the data/case passage
3. Fill all 5 questions (need 3/5 to pass)
4. Click **Upload LRDI Set**

### Adding Flashcard Words

1. Go to `/admin` → **Flashcards** tab
2. Enter word, definition, and example sentence
3. Click **Add Flashcard**

Words added without a `user_id` are global and visible to all students.

### Adding Books/PDFs

1. Upload PDF to Supabase Storage (bucket: `books`)
2. Get the public URL
3. Go to `/admin` → **Books** tab
4. Fill in title, author, select world, paste the URL
5. Click **Add Book**

### Creating Exam Papers

1. Go to `/admin` → **Exam Papers** tab
2. Create the exam with title, year, duration, and question count
3. Add individual exam questions directly to the `exam_questions` table in Supabase or via the SQL editor

---

## 🌐 Deployment Guide

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Add all environment variables from `.env.local` to Vercel's environment settings
4. Set **Framework Preset** to `Next.js`
5. Deploy!

### Update Supabase Auth Settings for Production

In Supabase Dashboard → Authentication → URL Configuration:
- **Site URL**: `https://your-app.vercel.app`
- **Redirect URLs**: `https://your-app.vercel.app/**`

---

## 🤖 AI Integration

The `/api/ai/hint` endpoint accepts POST requests with `{ question: string }` and returns `{ hint: string }`.

If `OPENAI_API_KEY` is not set, the endpoint returns a generic hint fallback — the app works fully without it.

The AI is instructed to:
- Point to the relevant concept or formula
- Suggest a strategy or approach
- **Never** reveal the direct answer
- Keep hints to 1–3 sentences

---

## 📂 Project Structure

```
src/
├── app/
│   ├── (auth)/           # Login, Signup, Avatar selection
│   │   ├── login/
│   │   ├── signup/
│   │   └── avatar/
│   ├── (game)/           # Protected game pages
│   │   ├── dashboard/    # World map + stats
│   │   ├── ice-world/    # QA topics + levels
│   │   ├── fire-world/   # RCs + Flashcards + Books
│   │   ├── jungle-world/ # LRDI sets
│   │   └── exam/         # Mock exams
│   ├── admin/            # Content management
│   ├── api/
│   │   ├── auth/callback/ # OAuth callback
│   │   └── ai/hint/      # AI hint endpoint
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx          # Landing page
├── components/
│   ├── ui/               # Button, Card, StarRating, ProgressBar
│   └── game/             # WorldCard, QuizInterface, FlashCard, HeroProfile, AvatarSelector
├── lib/
│   ├── supabase.ts       # Browser + server Supabase clients
│   └── utils.ts          # cn(), XP calculations, formatters
├── types/
│   ├── index.ts          # All TypeScript types
│   └── database.ts       # Supabase DB type stubs
└── middleware.ts          # Auth protection
supabase/
└── migrations/
    └── 001_initial_schema.sql
```

---

## 🎮 Game Mechanics

| Mechanic | Details |
|----------|---------|
| Stars | 1-3 stars per level; need 2+ to clear |
| XP | 50 XP per star earned, 10 XP per correct answer |
| Levels | Level = floor(√(XP/100)) + 1 |
| LRDI Pass | 3/5 questions correct |
| Daily Streak | Login and complete daily tasks |
| AI Hints | One hint per question, never reveals answer |

---

## 🔒 Security

- Row Level Security (RLS) enabled on all tables
- Users can only read/write their own progress data
- Flashcards with `user_id = NULL` are global (admin-managed)
- Auth middleware protects all `/dashboard`, `/ice-world`, `/fire-world`, `/jungle-world`, `/exam` routes
- Admin panel is accessible but should be secured with additional auth in production

---

*May your scores be legendary, brave scholar.* ⚔️
