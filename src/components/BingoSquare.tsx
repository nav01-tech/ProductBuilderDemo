import { BingoSquare as BingoSquareType } from '../types'
import { cn } from '../lib/utils'

interface Props {
  square: BingoSquareType
  isWinning: boolean
  onClick: () => void
}

export function BingoSquare({ square, isWinning, onClick }: Props) {
  const { word, isFilled, isAutoFilled, isFreeSpace } = square

  return (
    <button
      onClick={onClick}
      disabled={isFilled || isFreeSpace}
      aria-label={isFreeSpace ? 'Free space' : word}
      aria-pressed={isFilled}
      className={cn(
        'aspect-square w-full min-h-[44px] p-1 sm:p-2 rounded-lg border-2',
        'flex items-center justify-center text-center',
        'text-[9px] xs:text-[10px] sm:text-xs font-medium leading-tight',
        'transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-green-400',
        // Default
        !isFilled && !isFreeSpace && [
          'bg-white border-slate-200 text-slate-700',
          'hover:border-green-300 hover:bg-green-50 hover:scale-105',
          'active:scale-95',
        ],
        // Manually filled
        isFilled && !isAutoFilled && !isFreeSpace && [
          'bg-green-500 border-green-600 text-white',
          'animate-bounce-in',
        ],
        // Auto-filled by speech
        isFilled && isAutoFilled && !isFreeSpace && [
          'bg-emerald-400 border-emerald-500 text-white',
          'animate-bounce-in',
        ],
        // Free space
        isFreeSpace && [
          'bg-amber-100 border-amber-300 text-amber-700 cursor-default',
        ],
        // Winning line highlight — overrides all
        isWinning && 'bg-amber-400 border-amber-500 text-white ring-2 ring-amber-300 animate-pulse-slow',
      )}
    >
      <span className={cn('break-words', isFilled && !isFreeSpace && 'line-through opacity-90')}>
        {isFreeSpace ? '⭐ FREE' : word}
      </span>
    </button>
  )
}
