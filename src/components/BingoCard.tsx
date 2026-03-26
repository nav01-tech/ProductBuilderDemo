import { BingoCard as BingoCardType } from '../types'
import { BingoSquare } from './BingoSquare'

interface Props {
  card: BingoCardType
  winningSquareIds: Set<string>
  onSquareClick: (id: string) => void
}

const HEADER_LETTERS = ['B', 'I', 'N', 'G', 'O']

export function BingoCard({ card, winningSquareIds, onSquareClick }: Props) {
  return (
    <div className="w-full max-w-[min(384px,100%)] mx-auto select-none px-1">
      {/* BINGO header */}
      <div className="grid grid-cols-5 gap-1 mb-1">
        {HEADER_LETTERS.map(letter => (
          <div
            key={letter}
            className="flex items-center justify-center h-8 sm:h-10
                       text-lg sm:text-2xl font-extrabold text-green-600"
          >
            {letter}
          </div>
        ))}
      </div>

      {/* 5×5 grid */}
      <div className="grid grid-cols-5 gap-1">
        {card.squares.flat().map(square => (
          <BingoSquare
            key={square.id}
            square={square}
            isWinning={winningSquareIds.has(square.id)}
            onClick={() => onSquareClick(square.id)}
          />
        ))}
      </div>
    </div>
  )
}
