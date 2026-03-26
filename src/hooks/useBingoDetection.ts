import { useMemo } from 'react'
import { BingoCard } from '../types'
import { checkForBingo, getClosestToWin } from '../lib/bingoChecker'

export function useBingoDetection(card: BingoCard | null) {
  return useMemo(() => {
    if (!card) {
      return { hasWon: false, winningLine: null, closest: null }
    }
    const winningLine = checkForBingo(card)
    const closest = winningLine ? null : getClosestToWin(card)
    return {
      hasWon: winningLine !== null,
      winningLine,
      closest,
    }
  }, [card])
}
