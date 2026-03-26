import { BingoCard, WinningLine } from '../types'

export function checkForBingo(card: BingoCard): WinningLine | null {
  const { squares } = card

  // Rows
  for (let row = 0; row < 5; row++) {
    if (squares[row].every(sq => sq.isFilled)) {
      return {
        type: 'row',
        index: row,
        squares: squares[row].map(sq => sq.id),
      }
    }
  }

  // Columns
  for (let col = 0; col < 5; col++) {
    if (squares.every(row => row[col].isFilled)) {
      return {
        type: 'column',
        index: col,
        squares: squares.map(row => row[col].id),
      }
    }
  }

  // Diagonal top-left → bottom-right
  if ([0, 1, 2, 3, 4].every(i => squares[i][i].isFilled)) {
    return {
      type: 'diagonal',
      index: 0,
      squares: [0, 1, 2, 3, 4].map(i => `${i}-${i}`),
    }
  }

  // Diagonal top-right → bottom-left
  if ([0, 1, 2, 3, 4].every(i => squares[i][4 - i].isFilled)) {
    return {
      type: 'diagonal',
      index: 1,
      squares: [0, 1, 2, 3, 4].map(i => `${i}-${4 - i}`),
    }
  }

  return null
}

export function countFilled(card: BingoCard): number {
  return card.squares.flat().filter(sq => sq.isFilled).length
}

export function getClosestToWin(
  card: BingoCard
): { filledCount: number; line: WinningLine } | null {
  const { squares } = card

  const allLines: { name: WinningLine; filledCount: number }[] = [
    // Rows
    ...squares.map((row, i) => ({
      name: { type: 'row' as const, index: i, squares: row.map(sq => sq.id) },
      filledCount: row.filter(sq => sq.isFilled).length,
    })),
    // Columns
    ...[0, 1, 2, 3, 4].map(col => ({
      name: {
        type: 'column' as const,
        index: col,
        squares: squares.map(row => row[col].id),
      },
      filledCount: squares.filter(row => row[col].isFilled).length,
    })),
    // Diagonals
    {
      name: {
        type: 'diagonal' as const,
        index: 0,
        squares: [0, 1, 2, 3, 4].map(i => `${i}-${i}`),
      },
      filledCount: [0, 1, 2, 3, 4].filter(i => squares[i][i].isFilled).length,
    },
    {
      name: {
        type: 'diagonal' as const,
        index: 1,
        squares: [0, 1, 2, 3, 4].map(i => `${i}-${4 - i}`),
      },
      filledCount: [0, 1, 2, 3, 4].filter(i => squares[i][4 - i].isFilled).length,
    },
  ]

  const best = allLines
    .filter(l => l.filledCount < 5)
    .sort((a, b) => b.filledCount - a.filledCount)[0]

  return best ? { filledCount: best.filledCount, line: best.name } : null
}
