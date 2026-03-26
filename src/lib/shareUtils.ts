import { GameState } from '../types'
import { CATEGORIES } from '../data/categories'

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export function buildShareText(game: GameState): string {
  const category = CATEGORIES.find(c => c.id === game.category)
  const categoryName = category?.name ?? 'Meeting'

  const duration =
    game.startedAt && game.completedAt
      ? formatDuration(game.completedAt - game.startedAt)
      : '?:??'

  const filledCount = game.card
    ? game.card.squares.flat().filter(sq => sq.isFilled && !sq.isFreeSpace).length
    : 0

  const autoFilledCount = game.card
    ? game.card.squares.flat().filter(sq => sq.isAutoFilled).length
    : 0

  const winningWord = game.winningWord ? `"${game.winningWord}"` : 'a buzzword'

  return [
    `🎱 BINGO! Meeting Bingo [${categoryName}]`,
    `⏱ Time to BINGO: ${duration}`,
    `🏆 Winning word: ${winningWord}`,
    `📊 ${filledCount}/24 squares filled (${autoFilledCount} auto-detected)`,
    ``,
    `Play at: meetingbingo.vercel.app`,
  ].join('\n')
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const success = document.execCommand('copy')
    document.body.removeChild(textarea)
    return success
  }
}

export async function shareResult(game: GameState): Promise<'shared' | 'copied' | 'failed'> {
  const text = buildShareText(game)
  const title = 'I got BINGO in my meeting!'

  if (navigator.share) {
    try {
      await navigator.share({ title, text })
      return 'shared'
    } catch {
      // User cancelled or share failed — fall through to clipboard
    }
  }

  const copied = await copyToClipboard(text)
  return copied ? 'copied' : 'failed'
}
