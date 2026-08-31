import { useCallback, useEffect, useRef, useState } from 'react'

/* Minimal typings for the browser Web Speech API (not in lib.dom for all TS). */
interface SpeechRecognitionResultLike {
  0: { transcript: string }
  isFinal: boolean
}
interface SpeechRecognitionEventLike {
  resultIndex: number
  results: { length: number; [i: number]: SpeechRecognitionResultLike }
}
interface SpeechRecognitionErrorLike {
  error: string
}
interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((e: SpeechRecognitionEventLike) => void) | null
  onerror: ((e: SpeechRecognitionErrorLike) => void) | null
  onend: (() => void) | null
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike

function getCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export interface SpeechRecognitionState {
  /** Whether this browser exposes the Web Speech API at all. */
  supported: boolean
  listening: boolean
  /** Finalised text so far. */
  transcript: string
  /** In-flight (not yet final) text — render greyed/with a cursor. */
  interim: string
  error: string | null
  start: () => void
  stop: () => void
  reset: () => void
}

/**
 * Live speech-to-text over the Web Speech API. **No audio is ever stored** — the
 * browser streams text only. Handles unsupported browsers, permission denial,
 * and stop-on-silence (the API's `onend`).
 */
export function useSpeechRecognition(): SpeechRecognitionState {
  const [supported] = useState<boolean>(() => !!getCtor())
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interim, setInterim] = useState('')
  const [error, setError] = useState<string | null>(null)
  const recRef = useRef<SpeechRecognitionLike | null>(null)

  const stop = useCallback(() => {
    recRef.current?.stop()
  }, [])

  const reset = useCallback(() => {
    setTranscript('')
    setInterim('')
    setError(null)
  }, [])

  const start = useCallback(() => {
    const Ctor = getCtor()
    if (!Ctor) {
      setError('Speech recognition isn’t supported in this browser — use Paste or Sample.')
      return
    }
    setError(null)
    setInterim('')
    const rec = new Ctor()
    rec.lang = 'en-US'
    rec.continuous = true
    rec.interimResults = true

    rec.onresult = (e) => {
      let finalChunk = ''
      let interimChunk = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]
        if (res.isFinal) finalChunk += res[0].transcript
        else interimChunk += res[0].transcript
      }
      if (finalChunk) setTranscript((prev) => (prev ? prev + ' ' : '') + finalChunk.trim())
      setInterim(interimChunk)
    }
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setError('Microphone permission was denied — use Paste or Sample instead.')
      } else if (e.error === 'no-speech') {
        setError('Didn’t catch any speech — try again, or use Paste.')
      } else if (e.error !== 'aborted') {
        setError('Speech recognition stopped unexpectedly. Try again or use Paste.')
      }
    }
    rec.onend = () => {
      setListening(false)
      setInterim('')
    }

    recRef.current = rec
    try {
      rec.start()
      setListening(true)
    } catch {
      // start() throws if called while already running — ignore.
    }
  }, [])

  useEffect(() => () => recRef.current?.abort(), [])

  return { supported, listening, transcript, interim, error, start, stop, reset }
}
