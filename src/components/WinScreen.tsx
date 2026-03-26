import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import { useGameContext } from '../context/GameContext'
import { useBingoDetection } from '../hooks/useBingoDetection'
import { shareResult } from '../lib/shareUtils'
import { BingoCard } from './BingoCard'
import { Button } from './ui/Button'

function formatDuration(ms: number): string {
  const total = Math.floor(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function WinScreen() {
  const { game, navigateTo, startGame } = useGameContext()
  const { winningLine } = useBingoDetection(game.card)
  const winningSquareIds = new Set(winningLine?.squares ?? [])

  // Confetti burst on mount
  useEffect(() => {
    confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 }, colors: ['#22c55e', '#f59e0b', '#3b82f6'] })
    const t = setTimeout(() => {
      confetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#22c55e', '#f59e0b'] })
      confetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#22c55e', '#f59e0b'] })
    }, 400)
    return () => clearTimeout(t)
  }, [])

  const duration =
    game.startedAt && game.completedAt
      ? formatDuration(game.completedAt - game.startedAt)
      : null

  const autoFilledCount = game.card?.squares.flat().filter(sq => sq.isAutoFilled).length ?? 0
  const manualCount = game.card?.squares.flat().filter(sq => sq.isFilled && !sq.isAutoFilled && !sq.isFreeSpace).length ?? 0

  const handleShare = async () => {
    await shareResult(game)
  }

  const handlePlayAgain = () => {
    if (game.category) {
      startGame(game.category)
    } else {
      navigateTo('category')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex flex-col items-center px-3 sm:px-4 py-8 sm:py-10 gap-4 sm:gap-6">
      {/* Celebration header */}
      <div className="text-center">
        <p className="text-5xl sm:text-6xl mb-2">🎉</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">BINGO!</h1>
        {game.winningWord && (
          <p className="text-slate-500 mt-1">
            Winning word: <span className="font-semibold text-green-600">"{game.winningWord}"</span>
          </p>
        )}
      </div>

      {/* Static winning card */}
      {game.card && (
        <BingoCard
          card={game.card}
          winningSquareIds={winningSquareIds}
          onSquareClick={() => {}}
        />
      )}

      {/* Stats */}
      <div className="w-full max-w-sm grid grid-cols-3 gap-3">
        {[
          { label: 'Time', value: duration ?? '—' },
          { label: 'Auto-filled', value: String(autoFilledCount) },
          { label: 'Manual', value: String(manualCount) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-2 sm:p-3 text-center">
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="w-full max-w-sm flex flex-col gap-3">
        <Button size="lg" onClick={handleShare} className="w-full">
          📤 Share Result
        </Button>
        <Button size="lg" variant="secondary" onClick={handlePlayAgain} className="w-full">
          🔄 Play Again
        </Button>
        <Button size="md" variant="ghost" onClick={() => navigateTo('landing')} className="w-full">
          ← Home
        </Button>
      </div>
    </div>
  )
}
