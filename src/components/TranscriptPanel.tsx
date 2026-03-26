import { cn } from '../lib/utils'

interface Props {
  transcript: string
  interimTranscript: string
  detectedWords: string[]
  isListening: boolean
  isSupported: boolean
}

export function TranscriptPanel({
  transcript,
  interimTranscript,
  detectedWords,
  isListening,
  isSupported,
}: Props) {
  const displayTranscript = transcript.slice(-100)

  if (!isSupported) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700">
        ⚠️ Voice detection isn't available in this browser — tap squares manually.
      </div>
    )
  }

  return (
    <div className="bg-slate-100 rounded-xl px-4 py-3 space-y-2">
      {/* Status row */}
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'w-2.5 h-2.5 rounded-full shrink-0',
            isListening ? 'bg-red-500 animate-pulse-slow' : 'bg-slate-400'
          )}
        />
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
          {isListening ? 'Listening…' : 'Paused'}
        </span>
      </div>

      {/* Transcript display */}
      <div className="text-xs text-slate-600 min-h-[2rem] font-mono leading-relaxed">
        {displayTranscript ? (
          <>
            <span className="text-slate-800">{displayTranscript}</span>
            {interimTranscript && (
              <span className="text-slate-400 italic"> {interimTranscript}</span>
            )}
          </>
        ) : (
          <span className="text-slate-400 italic">
            {isListening ? 'Waiting for speech…' : 'Start listening to see transcript'}
          </span>
        )}
      </div>

      {/* Detected word badges */}
      {detectedWords.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-200">
          <span className="text-xs text-slate-400">Detected:</span>
          {detectedWords.slice(-5).map((word, i) => (
            <span
              key={`${word}-${i}`}
              className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium"
            >
              ✨ {word}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
