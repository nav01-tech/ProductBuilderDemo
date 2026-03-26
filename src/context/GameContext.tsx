import { createContext, useContext, useCallback, useState, ReactNode } from 'react'
import { CategoryId } from '../types'
import { useGame } from '../hooks/useGame'

type Screen = 'landing' | 'category' | 'game' | 'win'

interface GameContextValue extends ReturnType<typeof useGame> {
  screen: Screen
  navigateTo: (screen: Screen) => void
}

const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [screen, setScreen] = useState<Screen>('landing')

  const handleWin = useCallback(() => {
    setScreen('win')
  }, [])

  const gameApi = useGame(handleWin)

  const navigateTo = useCallback(
    (next: Screen) => {
      if (next === 'landing') {
        gameApi.resetGame()
      }
      setScreen(next)
    },
    [gameApi]
  )

  const startGame = useCallback(
    (categoryId: CategoryId) => {
      gameApi.startGame(categoryId)
      setScreen('game')
    },
    [gameApi]
  )

  return (
    <GameContext.Provider
      value={{ ...gameApi, startGame, screen, navigateTo }}
    >
      {children}
    </GameContext.Provider>
  )
}

export function useGameContext(): GameContextValue {
  const ctx = useContext(GameContext)
  if (!ctx) {
    throw new Error('useGameContext must be used inside <GameProvider>')
  }
  return ctx
}
