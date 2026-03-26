import { useState, useEffect, useCallback, useRef } from 'react'
import { SpeechRecognitionState } from '../types'

// Web Speech API types (not in lib.dom.d.ts for all targets)
interface SpeechRecognitionEvent extends Event {
  resultIndex: number
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance
  }
}

const MAX_TRANSCRIPT_LENGTH = 2000

export function useSpeechRecognition(onWord?: (word: string) => void) {
  const [state, setState] = useState<SpeechRecognitionState>({
    isSupported: false,
    isListening: false,
    transcript: '',
    interimTranscript: '',
    error: null,
  })

  // Refs so callbacks never go stale
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const isListeningRef = useRef(false)
  const onWordRef = useRef(onWord)

  useEffect(() => {
    onWordRef.current = onWord
  }, [onWord])

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition ?? window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setState(prev => ({ ...prev, isSupported: false }))
      return
    }

    setState(prev => ({ ...prev, isSupported: true }))

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = ''
      let final = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          final += result[0].transcript
        } else {
          interim += result[0].transcript
        }
      }

      if (final) {
        setState(prev => {
          const combined = prev.transcript + final
          // Trim from the front to avoid unbounded growth
          const trimmed =
            combined.length > MAX_TRANSCRIPT_LENGTH
              ? combined.slice(combined.length - MAX_TRANSCRIPT_LENGTH)
              : combined
          return { ...prev, transcript: trimmed, interimTranscript: interim }
        })
        onWordRef.current?.(final)
      } else {
        setState(prev => ({ ...prev, interimTranscript: interim }))
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      // 'no-speech' is not a real error — the API just timed out and will restart
      if (event.error === 'no-speech') return
      setState(prev => ({ ...prev, error: event.error, isListening: false }))
      isListeningRef.current = false
    }

    recognition.onend = () => {
      // Auto-restart only if we're still supposed to be listening
      if (isListeningRef.current) {
        try {
          recognition.start()
        } catch {
          // Already starting — ignore
        }
      } else {
        setState(prev => ({ ...prev, isListening: false, interimTranscript: '' }))
      }
    }

    recognitionRef.current = recognition

    return () => {
      isListeningRef.current = false
      recognition.onresult = null
      recognition.onerror = null
      recognition.onend = null
      try {
        recognition.stop()
      } catch {
        // May already be stopped
      }
    }
  }, [])

  const startListening = useCallback(() => {
    if (!recognitionRef.current || isListeningRef.current) return
    isListeningRef.current = true
    setState(prev => ({
      ...prev,
      isListening: true,
      transcript: '',
      interimTranscript: '',
      error: null,
    }))
    try {
      recognitionRef.current.start()
    } catch {
      // Already running
    }
  }, [])

  const stopListening = useCallback(() => {
    isListeningRef.current = false
    setState(prev => ({ ...prev, isListening: false, interimTranscript: '' }))
    try {
      recognitionRef.current?.stop()
    } catch {
      // Already stopped
    }
  }, [])

  const resetTranscript = useCallback(() => {
    setState(prev => ({ ...prev, transcript: '', interimTranscript: '' }))
  }, [])

  return { ...state, startListening, stopListening, resetTranscript }
}
