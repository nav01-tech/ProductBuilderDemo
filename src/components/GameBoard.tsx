import { useEffect, useRef, useState, useCallback } from 'react'
import { useGameContext } from '../context/GameContext'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { useBingoDetection } from '../hooks/useBingoDetection'
import { BingoCard } from './BingoCard'
import { TranscriptPanel } from './TranscriptPanel'
import { GameControls } from './GameControls'
import { Button } from './ui/Button'

export function GameBoard() {
  const { game, toggleSquare, handleTranscript, startGame, setListening, navigateTo } =
    useGameContext()

  const [detectedWords, setDetectedWords] = useState<string[]>([])

  const { winningLine, closest } = useBingoDetection(game.card)

  const winningSquareIds = new Set(winningLine?.squares ?? [])

  const onWord = useCallback(
    (text: string) => {
      handleTranscript(text)
      // Track newly detected words for the badge display
      setDetectedWords(prev => [...prev, text.trim()].slice(-20))
    },
    [handleTranscript]
  )

  const { isListening, isSupported, startListening, stopListening, transcript, interimTranscript } =
    useSpeechRecognition(onWord)

  // Keep game.isListening in sync
  const prevListening = useRef(isListening)
  useEffect(() => {
    if (prevListening.current !== isListening) {
      prevListening.current = isListening
      setListening(isListening)
    }
  }, [isListening, setListening])

  const handleToggleListening = useCallback(() => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }, [isListening, startListening, stopListening])

  const handleNewCard = useCallback(() => {
    if (!game.category) return
    stopListening()
    setDetectedWords([])
    startGame(game.category)
  }, [game.category, stopListening, startGame])

  if (!game.card) return null

  const showOneAway = !winningLine && closest?.filledCount === 4

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col px-3 sm:px-4 py-4 sm:py-6 gap-3 sm:gap-4 pb-safe">
      {/* Top bar */}
      <div className="flex items-center justify-between max-w-sm mx-auto w-full">
        <Button variant="ghost" size="sm" onClick={() => navigateTo('landing')}>
          ← Home
        </Button>
        <span className="text-sm font-semibold text-slate-500 capitalize">
          {game.category?.replace('-', ' ')}
        </span>
      </div>

      {/* Bingo card */}
      <BingoCard
        card={game.card}
        winningSquareIds={winningSquareIds}
        onSquareClick={toggleSquare}
      />

      {/* One-away hint */}
      {showOneAway && (
        <div className="max-w-sm mx-auto w-full bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 text-sm text-amber-700 text-center font-medium animate-slide-up">
          🔥 One away from BINGO!
        </div>
      )}

      {/* Transcript */}
      <div className="max-w-sm mx-auto w-full">
        <TranscriptPanel
          transcript={transcript}
          interimTranscript={interimTranscript}
          detectedWords={detectedWords}
          isListening={isListening}
          isSupported={isSupported}
        />
      </div>

      {/* Controls */}
      <div className="max-w-sm mx-auto w-full">
        <GameControls
          isListening={isListening}
          isSupported={isSupported}
          onToggleListening={handleToggleListening}
          onNewCard={handleNewCard}
        />
      </div>
    </div>
  )
}
