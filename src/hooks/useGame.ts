import { useCallback, useEffect, useRef } from 'react'
import { GameState, CategoryId } from '../types'
import { generateCard, fillSquare } from '../lib/cardGenerator'
import { countFilled } from '../lib/bingoChecker'
import { detectWordsWithAliases } from '../lib/wordDetector'
import { useLocalStorage } from './useLocalStorage'
import { useBingoDetection } from './useBingoDetection'

const STORAGE_KEY = 'meeting-bingo-game'

const INITIAL_STATE: GameState = {
  status: 'idle',
  category: null,
  card: null,
  isListening: false,
  startedAt: null,
  completedAt: null,
  winningLine: null,
  winningWord: null,
  filledCount: 0,
}

export function useGame(onWin?: () => void) {
  const [game, setGame, clearGame] = useLocalStorage<GameState>(
    STORAGE_KEY,
    INITIAL_STATE
  )

  const { hasWon, winningLine } = useBingoDetection(game.card)
  const onWinRef = useRef(onWin)

  useEffect(() => {
    onWinRef.current = onWin
  }, [onWin])

  // Fire onWin when bingo is first detected
  const hasWonRef = useRef(false)
  useEffect(() => {
    if (hasWon && !hasWonRef.current && game.status === 'playing') {
      hasWonRef.current = true
      const winningWord =
        game.card && winningLine
          ? (() => {
              const lastFilledId = game.card!.squares
                .flat()
                .filter(sq => sq.isFilled && !sq.isFreeSpace)
                .sort((a, b) => (b.filledAt ?? 0) - (a.filledAt ?? 0))[0]?.word
              return lastFilledId ?? null
            })()
          : null

      setGame(prev => ({
        ...prev,
        status: 'won',
        completedAt: Date.now(),
        winningLine: winningLine ?? null,
        winningWord,
      }))

      onWinRef.current?.()
    }
    if (!hasWon) {
      hasWonRef.current = false
    }
  }, [hasWon, winningLine, game.status, game.card, setGame])

  const startGame = useCallback((categoryId: CategoryId) => {
    hasWonRef.current = false
    setGame({
      ...INITIAL_STATE,
      status: 'playing',
      category: categoryId,
      card: generateCard(categoryId),
      startedAt: Date.now(),
    })
  }, [setGame])

  const resetGame = useCallback(() => {
    hasWonRef.current = false
    clearGame()
  }, [clearGame])

  const toggleSquare = useCallback(
    (squareId: string) => {
      setGame(prev => {
        if (!prev.card || prev.status !== 'playing') return prev
        const square = prev.card.squares.flat().find(sq => sq.id === squareId)
        if (!square || square.isFilled || square.isFreeSpace) return prev
        const updatedCard = fillSquare(prev.card, squareId, false)
        return { ...prev, card: updatedCard, filledCount: countFilled(updatedCard) }
      })
    },
    [setGame]
  )

  const handleTranscript = useCallback(
    (newText: string) => {
      setGame(prev => {
        if (!prev.card || prev.status !== 'playing') return prev

        const alreadyFilled = new Set(
          prev.card.squares
            .flat()
            .filter(sq => sq.isFilled)
            .map(sq => sq.word.toLowerCase())
        )

        const detected = detectWordsWithAliases(
          newText,
          prev.card.words,
          alreadyFilled
        )

        if (detected.length === 0) return prev

        let updatedCard = prev.card
        for (const word of detected) {
          const square = updatedCard.squares
            .flat()
            .find(sq => sq.word.toLowerCase() === word.toLowerCase() && !sq.isFilled)
          if (square) {
            updatedCard = fillSquare(updatedCard, square.id, true)
          }
        }

        return {
          ...prev,
          card: updatedCard,
          filledCount: countFilled(updatedCard),
        }
      })
    },
    [setGame]
  )

  const setListening = useCallback(
    (isListening: boolean) => {
      setGame(prev => ({ ...prev, isListening }))
    },
    [setGame]
  )

  return {
    game,
    startGame,
    resetGame,
    toggleSquare,
    handleTranscript,
    setListening,
  }
}
