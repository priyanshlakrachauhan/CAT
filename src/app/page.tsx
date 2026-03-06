import Link from 'next/link'
import Button from '@/components/ui/Button'

const worlds = [
  {
    emoji: '❄️',
    name: 'Ice World',
    subject: 'Quantitative Aptitude',
    description: 'Brave the frozen tundra of mathematics. Conquer arithmetic, algebra, geometry and number theory across three levels of difficulty.',
    color: 'from-ice-deep to-[#0c1f4a]',
    border: 'border-ice-mid/40',
    accent: 'text-ice-light',
    badge: 'bg-blue-900/50 text-ice-light',
    features: ['LOD 1 / 2 / 3 Difficulty', 'Star-Based Scoring', '6 Topic Areas', '100+ Questions'],
  },
  {
    emoji: '🔥',
    name: 'Fire World',
    subject: 'VARC',
    description: 'Descend into the volcanic realm of language. Master reading comprehensions, expand your vocabulary, and conquer verbal reasoning.',
    color: 'from-fire-deep to-[#3d1000]',
    border: 'border-fire-mid/40',
    accent: 'text-fire-light',
    badge: 'bg-orange-900/50 text-fire-light',
    features: ['Reading Comprehensions', 'Vocabulary Forge', 'Aeon Essays', 'Book Room'],
  },
  {
    emoji: '🌿',
    name: 'Jungle World',
    subject: 'LRDI',
    description: 'Navigate the ancient jungles of logic. Decode data sets, unravel puzzles, and conquer logical reasoning in 5-question challenge batches.',
    color: 'from-jungle-deep to-[#0d2d0d]',
    border: 'border-jungle-mid/40',
    accent: 'text-jungle-light',
    badge: 'bg-green-900/50 text-jungle-light',
    features: ['5-Question Batches', 'Need 3/5 to Clear', 'Data Interpretation', 'Logical Puzzles'],
  },
]

const stats = [
  { value: '500+', label: 'Practice Questions' },
  { value: '3', label: 'Game Worlds' },
  { value: '50+', label: 'RC Passages' },
  { value: '200+', label: 'Vocab Flashcards' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-fantasy overflow-hidden">
      {/* Navigation */}
      <nav className="relative z-20 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-2xl">⚔️</span>
          <span className="font-fantasy text-xl font-bold gradient-text-gold">CAT Quest</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm">Sign In</Button>
          </Link>
          <Link href="/signup">
            <Button variant="primary" size="sm">Begin Quest</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative text-center px-6 py-20 max-w-5xl mx-auto">
        {/* Decorative orbs */}
        <div className="absolute top-10 left-10 w-72 h-72 bg-purple-900/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-64 h-64 bg-blue-900/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-purple-900/40 border border-purple-500/30 rounded-full px-4 py-1.5 mb-6 text-sm text-purple-300">
            <span className="animate-sparkle">✨</span>
            The Ultimate CAT Prep Adventure
          </div>

          <h1 className="font-fantasy text-5xl sm:text-7xl font-bold text-white mb-6 leading-tight">
            CAT Quest:
            <br />
            <span className="gradient-text-gold">The Scholar&apos;s</span>
            <br />
            Journey
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Transform your CAT preparation into an epic adventure. Conquer three mystical worlds,
            earn stars, level up your hero, and master every topic through gamified learning.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup">
              <Button variant="gold" size="xl">
                ⚔️ Begin Your Quest
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="secondary" size="xl">
                🗺️ Enter the Realm
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-6 py-10 max-w-5xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.map(stat => (
            <div key={stat.label} className="text-center rounded-2xl border border-white/10 bg-white/5 py-6 px-4">
              <div className="font-fantasy text-3xl font-bold gradient-text-gold mb-1">{stat.value}</div>
              <div className="text-sm text-slate-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Three Worlds */}
      <section className="px-6 py-16 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-fantasy text-4xl font-bold text-white mb-4">
            Three Epic Realms Await
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Each world corresponds to a CAT section. Clear levels, earn stars, and unlock the full power of your mind.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {worlds.map(world => (
            <div
              key={world.name}
              className={`rounded-2xl border bg-gradient-to-br ${world.color} ${world.border} p-6 flex flex-col group hover:-translate-y-1 transition-all duration-300`}
            >
              {/* Header */}
              <div className="flex items-center gap-3 mb-4">
                <span className="text-5xl animate-float">{world.emoji}</span>
                <div>
                  <h3 className={`font-fantasy text-xl font-bold ${world.accent}`}>{world.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${world.badge}`}>{world.subject}</span>
                </div>
              </div>

              <p className="text-slate-400 text-sm leading-relaxed mb-5 flex-1">{world.description}</p>

              {/* Features */}
              <ul className="space-y-1.5 mb-5">
                {world.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                    <span className={`w-1.5 h-1.5 rounded-full ${world.accent.replace('text-', 'bg-')}`} />
                    {f}
                  </li>
                ))}
              </ul>

              <Link href="/signup">
                <button className={`w-full py-3 rounded-xl font-fantasy font-semibold text-sm transition-all duration-200 border ${world.border} ${world.accent} hover:bg-white/10`}>
                  Explore {world.name} →
                </button>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-16 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-fantasy text-3xl font-bold text-white mb-3">Game Features</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: '⭐', title: 'Star System', desc: 'Earn 1–3 stars on every level. Need 2 stars to clear a stage.' },
            { icon: '🤖', title: 'AI Hints', desc: 'Stuck? Get smart hints powered by AI without revealing the answer.' },
            { icon: '📚', title: 'Flashcard Forge', desc: 'Spaced-repetition vocabulary training built into the Fire World.' },
            { icon: '📝', title: 'Mock Exams', desc: 'Full-length CAT mock exams with real-time section navigation.' },
            { icon: '🏆', title: 'XP & Levels', desc: 'Earn experience points, level up your hero avatar, build daily streaks.' },
            { icon: '📊', title: 'Progress Analytics', desc: 'Track your performance across all topics and sections at a glance.' },
          ].map(f => (
            <div key={f.title} className="rounded-xl border border-white/10 bg-white/5 p-5">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-fantasy font-bold text-white mb-1">{f.title}</h3>
              <p className="text-sm text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 text-center">
        <div className="max-w-2xl mx-auto rounded-3xl border border-purple-500/30 bg-purple-900/20 p-12">
          <div className="text-5xl mb-4 animate-float">🧙</div>
          <h2 className="font-fantasy text-3xl font-bold text-white mb-3">
            Your Quest Awaits, Scholar
          </h2>
          <p className="text-slate-400 mb-8">
            Join thousands of CAT aspirants who turned their preparation into an epic journey.
          </p>
          <Link href="/signup">
            <Button variant="gold" size="xl">
              ⚔️ Create Your Hero — It&apos;s Free
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-6 text-center text-slate-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span>⚔️</span>
          <span className="font-fantasy font-bold text-slate-400">CAT Quest</span>
        </div>
        <p>Gamified CAT Preparation • May your scores be legendary</p>
      </footer>
    </div>
  )
}
