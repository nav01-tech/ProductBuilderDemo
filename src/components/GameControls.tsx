import { Button } from './ui/Button'

interface Props {
  isListening: boolean
  isSupported: boolean
  onToggleListening: () => void
  onNewCard: () => void
}

export function GameControls({
  isListening,
  isSupported,
  onToggleListening,
  onNewCard,
}: Props) {
  return (
    <div className="space-y-2">
      <div className="flex gap-3">
        {/* Listening toggle */}
        <Button
          variant={isListening ? 'secondary' : 'primary'}
          size="md"
          onClick={onToggleListening}
          disabled={!isSupported}
          title={!isSupported ? 'Voice detection not available in this browser' : undefined}
          className="flex-1 min-h-[48px]"
        >
          {isListening ? '⏹ Stop Listening' : '🎤 Start Listening'}
        </Button>

        {/* New card */}
        <Button variant="secondary" size="md" onClick={onNewCard} className="min-h-[48px]">
          🔀 New Card
        </Button>
      </div>

      {!isSupported && (
        <p className="text-xs text-center text-slate-400">
          Manual mode — tap squares yourself
        </p>
      )}
    </div>
  )
}
