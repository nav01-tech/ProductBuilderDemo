import { Button } from './ui/Button'

interface Props {
  onStart: () => void
}

export function LandingPage({ onStart }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex flex-col">
      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="text-6xl sm:text-7xl mb-4">🎱</div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-3 tracking-tight">
          Meeting Bingo
        </h1>
        <p className="text-lg sm:text-xl text-slate-500 max-w-md mb-10 px-2">
          Auto-fills as buzzwords are spoken in your meeting. First to BINGO wins.
        </p>
        <Button size="lg" onClick={onStart} className="shadow-lg shadow-green-200 min-h-[52px]">
          🎮 New Game
        </Button>

        {/* Privacy badge */}
        <p className="mt-6 text-sm text-slate-400 flex items-center gap-1.5">
          <span>🔒</span>
          Audio never leaves your device
        </p>
      </main>

      {/* How it works */}
      <section className="bg-white border-t border-slate-100 px-4 py-12">
        <div className="max-w-lg mx-auto">
          <h2 className="text-center text-sm font-semibold text-slate-400 uppercase tracking-widest mb-8">
            How it works
          </h2>
          <ol className="space-y-6">
            {[
              { icon: '🗂️', title: 'Pick a category', desc: 'Agile & Scrum, Corporate Speak, or Tech & Engineering.' },
              { icon: '📞', title: 'Join your meeting', desc: 'Tap "Start Listening" when the call begins.' },
              { icon: '🎉', title: 'Get BINGO!', desc: 'Squares fill automatically as buzzwords are spoken.' },
            ].map((step, i) => (
              <li key={i} className="flex gap-4 items-start">
                <span className="text-3xl">{step.icon}</span>
                <div>
                  <p className="font-semibold text-slate-800">{step.title}</p>
                  <p className="text-slate-500 text-sm">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  )
}
