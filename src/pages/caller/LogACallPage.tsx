import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { colors } from '@/lib/tokens'
import { useAuth } from '@/auth/AuthProvider'
import { useToast, SentimentBadge } from '@/components/ui'
import { usePrefersReducedMotion } from '@/lib/motion'
import { useSpeechRecognition } from '@/lib/speech'
import { PageContainer, PageHeader } from '@/components/PageHeader'
import { useCallerProfile } from '@/features/profiles/api'
import { useMyApplications } from '@/features/campaigns/api'
import { aiService, type CallAnalysis } from '@/features/ai/service'
import { outcomeLabel, parseDuration, useSaveCall, type Outcome } from '@/features/calls/api'

type Mode = 'live' | 'paste' | 'sample'
type Phase = 'idle' | 'loading' | 'done' | 'error'

const OUTCOMES: Outcome[] = ['sale', 'callback', 'not_interested', 'no_answer', 'gatekeeper']

const SAMPLES: { title: string; preview: string; text: string }[] = [
  {
    title: 'Warm — pricing request',
    preview: 'Prospect asks for pricing and a follow-up',
    text: '"Hi Dana, thanks for the minute. We help teams like Northwind cut ramp time for new reps." — "That actually sounds useful, can you send pricing? I\'d want to see numbers before a meeting."',
  },
  {
    title: 'Neutral — timing objection',
    preview: '"Not right now, maybe next quarter"',
    text: '"We\'re not really looking at this right now — maybe circle back next quarter." — "Totally fair, I\'ll follow up then. Anything specific you\'d want to see?"',
  },
  {
    title: 'Cold — hard pass',
    preview: 'Prospect asks to be removed',
    text: '"Please take us off your list, we\'re not interested and don\'t call again."',
  },
  {
    title: 'Gatekeeper — screened out',
    preview: 'Assistant blocks the decision maker',
    text: '"She\'s not taking sales calls right now — you can email info@ and someone will look at it." — "No problem, who\'s the best person for partnerships?" — "Just use the info address."',
  },
  {
    title: 'Positive — booked a demo',
    preview: 'Prospect agrees to a meeting',
    text: '"Onboarding time is exactly our pain point right now." — "Then a fifteen-minute demo Thursday would be worth it — does 2pm work?" — "Thursday at 2 works, send the invite."',
  },
]

export function LogACallPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const reduced = usePrefersReducedMotion()
  const { data: callerProfile } = useCallerProfile(session!.user.id)
  const { data: myApps } = useMyApplications(callerProfile?.id)
  const save = useSaveCall()
  const speech = useSpeechRecognition()

  const accepted = useMemo(
    () =>
      (myApps ?? [])
        .filter((a) => a.status === 'accepted' && a.campaign)
        .map((a) => ({ id: a.campaign!.id, title: a.campaign!.title })),
    [myApps],
  )

  const [mode, setMode] = useState<Mode>('sample')
  const [transcript, setTranscript] = useState('')
  const [campaignId, setCampaignId] = useState('')
  const [duration, setDuration] = useState('')
  const [outcome, setOutcome] = useState<Outcome | ''>('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [result, setResult] = useState<CallAnalysis | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')

  // Live-mic simulation fallback: when the real Web Speech API is unavailable we
  // still let the caller *see* the mode, but nudge them to Paste/Sample.
  const liveText = speech.listening
    ? `${speech.transcript}${speech.interim ? ' ' + speech.interim : ''}`.trim()
    : speech.transcript

  const stopMic = () => {
    speech.stop()
    // Commit whatever text the mic produced into the transcript.
    setTranscript(liveText)
  }
  const startMic = () => {
    speech.reset()
    setTranscript('')
    speech.start()
  }

  const analyzeReady = transcript.trim().length > 0

  const analyze = async () => {
    if (!analyzeReady) return
    setPhase('loading')
    setErrorMsg('')
    const t0 = performance.now()
    try {
      const analysis = await aiService.analyzeCall(transcript.trim())
      setResult(analysis)
      setElapsed((performance.now() - t0) / 1000)
      setPhase('done')
    } catch (e) {
      setErrorMsg((e as Error).message || 'Something went wrong.')
      setPhase('error')
    }
  }

  const saveCall = async () => {
    if (!result) return
    if (!campaignId) {
      toast('Pick a campaign for this call first', 'suspend')
      return
    }
    try {
      await save.mutateAsync({
        campaign_id: campaignId,
        caller_id: callerProfile!.id,
        transcript: transcript.trim() || null,
        outcome: outcome || null,
        duration_seconds: parseDuration(duration),
        ai_summary: result.summary,
        key_points: result.key_points,
        sentiment_label: result.sentiment_label,
        sentiment_score: result.sentiment_score,
      })
      toast('Call saved', 'save')
      navigate('/caller/analytics')
    } catch {
      toast('Couldn’t save the call — try again', 'suspend')
    }
  }

  const resetLog = () => {
    setPhase('idle')
    setResult(null)
    setTranscript('')
    setOutcome('')
    speech.reset()
  }

  return (
    <PageContainer narrow>
      <PageHeader title="Log a call" eyebrow="★ AI ANALYSIS" signal />

      <div className="border-hair border-ink bg-surface shadow-hard" style={{ animation: 'floatIn .55s ease both', animationDelay: '.05s' }}>
        {/* mode tabs */}
        <div className="flex border-b-[1.5px] border-ink">
          {(['live', 'paste', 'sample'] as const).map((m, i) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className="flex-1 font-mono text-[12.5px] font-medium tracking-[0.04em] py-[14px] px-2 border-0 cursor-pointer transition-[background-color,color] duration-150"
              style={{
                background: mode === m ? colors.ink : 'transparent',
                color: mode === m ? colors.canvas : colors.inkMuted,
                borderRight: i < 2 ? `1.5px solid ${colors.ink}` : undefined,
              }}
            >
              {m === 'live' ? '◉ Live mic' : m === 'paste' ? '▤ Paste' : '✦ Sample'}
            </button>
          ))}
        </div>

        <div className="p-[clamp(20px,3vw,30px)]">
          {/* LIVE */}
          {mode === 'live' && (
            <div className="flex flex-col items-center gap-5 pt-[14px] pb-[6px]">
              {!speech.supported ? (
                <div className="text-center text-[14px] text-ink-muted max-w-[44ch] leading-[1.5]">
                  Live transcription isn’t supported in this browser (try Chrome). Use{' '}
                  <button onClick={() => setMode('paste')} className="text-signal font-semibold bg-transparent border-0 cursor-pointer">Paste</button>{' '}
                  or{' '}
                  <button onClick={() => setMode('sample')} className="text-signal font-semibold bg-transparent border-0 cursor-pointer">Sample</button>{' '}
                  instead.
                </div>
              ) : !speech.listening ? (
                <>
                  <button
                    onClick={startMic}
                    aria-label="Start recording"
                    className="w-[88px] h-[88px] rounded-full bg-signal border-hair border-ink cursor-pointer flex items-center justify-center shadow-hard-sm transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <span className="w-[26px] h-[26px] bg-white rounded-[5px]" />
                  </button>
                  <div className="font-mono text-[12px] text-ink-muted tracking-[0.05em]">TAP TO START RECORDING</div>
                </>
              ) : (
                <>
                  <button
                    onClick={stopMic}
                    aria-label="Stop recording"
                    className="w-[88px] h-[88px] rounded-full bg-ink border-hair border-ink cursor-pointer flex items-center justify-center"
                    style={{ animation: 'rippleSignal 1.4s ease-out infinite' }}
                  >
                    <span className="w-[24px] h-[24px] bg-signal" />
                  </button>
                  <div className="flex items-end gap-[3px] h-[44px]">
                    {Array.from({ length: 22 }).map((_, i) => (
                      <span
                        key={i}
                        className="w-[4px] h-full origin-bottom"
                        style={{
                          background: i % 4 === 0 ? colors.signal : colors.ink,
                          animation: reduced
                            ? undefined
                            : `wave ${(0.5 + (i % 5) * 0.12).toFixed(2)}s ease-in-out ${(i * 0.05).toFixed(2)}s infinite`,
                        }}
                      />
                    ))}
                  </div>
                  <div className="font-mono text-[13px] leading-[1.6] text-ink bg-canvas border border-hairline px-4 py-[14px] w-full min-h-[70px]">
                    {liveText}
                    <span className="text-signal" style={{ animation: 'blink 1s step-end infinite' }}>▋</span>
                  </div>
                  <div className="font-mono text-[11px] text-signal tracking-[0.08em]">● RECORDING · TAP TO STOP</div>
                </>
              )}
              {speech.error && <div className="text-[12.5px] text-negative text-center max-w-[44ch]">{speech.error}</div>}
            </div>
          )}

          {/* PASTE */}
          {mode === 'paste' && (
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste your call transcript or notes here…"
              className="w-full min-h-[150px] font-body text-[14.5px] leading-[1.6] text-ink bg-canvas border-hair border-ink rounded-control px-4 py-[14px] outline-none resize-y focus:bg-white focus:shadow-focus-input transition-[box-shadow,background-color] duration-150 placeholder:text-ink-faint"
            />
          )}

          {/* SAMPLE */}
          {mode === 'sample' && (
            <div>
              <div className="font-mono text-[11px] tracking-[0.08em] text-ink-faint mb-3">PICK A BUNDLED TRANSCRIPT</div>
              <div className="flex flex-col gap-[10px] mb-4">
                {SAMPLES.map((s) => {
                  const active = transcript === s.text
                  return (
                    <button
                      key={s.title}
                      onClick={() => setTranscript(s.text)}
                      className="text-left rounded-control p-[13px_15px] cursor-pointer transition-all duration-150 w-full"
                      style={
                        active
                          ? { background: colors.canvas, border: `1.5px solid ${colors.ink}`, boxShadow: '3px 3px 0 #F0400F' }
                          : { background: colors.surface, border: `1.5px solid ${colors.hairline}` }
                      }
                    >
                      <span className="font-body font-bold text-[14px] block mb-[3px]">{s.title}</span>
                      <span className="font-mono text-[11.5px] text-ink-faint">{s.preview}</span>
                    </button>
                  )
                })}
              </div>
              {transcript && (
                <div className="font-mono text-[12.5px] leading-[1.6] text-ink-soft bg-canvas border-l-[3px] border-ink px-4 py-3">
                  {transcript}
                </div>
              )}
            </div>
          )}

          {/* meta */}
          <div className="grid gap-4 mt-6 pt-6 border-t border-hairline" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
            <div>
              <div className="font-mono text-[10px] tracking-[0.08em] text-ink-faint mb-[7px]">CAMPAIGN</div>
              <select
                aria-label="Campaign for this call"
                value={campaignId}
                onChange={(e) => setCampaignId(e.target.value)}
                className="w-full font-mono text-[13px] bg-canvas border-hair border-ink rounded-control px-3 py-[10px] cursor-pointer"
              >
                <option value="">Select campaign…</option>
                {accepted.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.08em] text-ink-faint mb-[7px]">DURATION (OPTIONAL)</div>
              <input
                aria-label="Call duration (optional)"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="04:12"
                className="w-full font-mono text-[13px] bg-canvas border-hair border-ink rounded-control px-3 py-[10px] outline-none focus:bg-white focus:shadow-focus-input transition-[box-shadow,background-color] duration-150 placeholder:text-ink-faint"
              />
            </div>
          </div>

          {/* outcome */}
          <div className="mt-4">
            <div className="font-mono text-[10px] tracking-[0.08em] text-ink-faint mb-2">OUTCOME</div>
            <div className="flex flex-wrap gap-2">
              {OUTCOMES.map((o) => {
                const active = outcome === o
                return (
                  <button
                    key={o}
                    onClick={() => setOutcome(active ? '' : o)}
                    className="font-mono text-[12px] tracking-[0.03em] px-[13px] py-2 rounded-control cursor-pointer transition-all duration-150"
                    style={
                      active
                        ? { background: colors.ink, color: colors.canvas, border: `1.5px solid ${colors.ink}` }
                        : { background: colors.canvas, color: colors.inkMuted, border: `1.5px solid ${colors.hairline}` }
                    }
                  >
                    {outcomeLabel[o]}
                  </button>
                )
              })}
            </div>
          </div>

          <button
            onClick={analyze}
            disabled={!analyzeReady || phase === 'loading'}
            className="w-full mt-6 font-body font-bold text-[16px] text-white border-hair rounded-control py-[14px] transition-[background-color,transform] duration-150"
            style={{
              background: analyzeReady ? colors.signal : '#E3A594',
              borderColor: analyzeReady ? colors.signal : '#E3A594',
              cursor: analyzeReady && phase !== 'loading' ? 'pointer' : 'not-allowed',
            }}
          >
            {phase === 'loading' ? 'Analysing…' : '✦ Analyse call'}
          </button>
        </div>
      </div>

      {/* REVEAL */}
      {phase === 'loading' && <AnalysingState />}
      {phase === 'error' && <ErrorPanel message={errorMsg} onRetry={analyze} />}
      {phase === 'done' && result && (
        <DoneReveal
          result={result}
          elapsed={elapsed}
          saving={save.isPending}
          onSave={saveCall}
          onReset={resetLog}
        />
      )}
    </PageContainer>
  )
}

/* -------------------------------------------------------------- sub-views */

function AnalysingState() {
  return (
    <div className="border-hair border-ink bg-surface shadow-hard mt-[22px] p-[clamp(22px,3vw,30px)]" style={{ animation: 'floatIn .3s ease both' }}>
      <div className="flex items-center gap-[10px] font-mono text-[13px] tracking-[0.05em] text-signal mb-5">
        <span className="w-[10px] h-[10px] bg-signal" style={{ animation: 'rippleSignal 1.1s ease-out infinite' }} />
        ANALYSING CALL
        <span style={{ animation: 'blink 1s step-end infinite' }}>_</span>
      </div>
      <div className="h-[14px] w-[42%] mb-3 shimmer origin-left" style={{ animation: 'growX 1.6s ease-in-out infinite alternate' }} />
      <div className="h-3 w-[90%] mb-[10px] bg-skeleton-base" />
      <div className="h-3 w-[82%] mb-[10px] bg-skeleton-base" />
      <div className="h-3 w-[64%] bg-skeleton-base" />
    </div>
  )
}

function ErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="border-hair border-ink bg-surface shadow-hard mt-[22px] px-7 py-10 text-center flex flex-col items-center gap-2" style={{ animation: 'floatIn .3s ease both' }}>
      <div className="w-[50px] h-[50px] flex items-center justify-center text-[22px] mb-2 bg-negative-tint border-hair border-negative text-negative">!</div>
      <div className="xw font-display font-extrabold text-[19px] uppercase tracking-[-0.01em]">Couldn’t analyse this call</div>
      <div className="text-[14px] text-ink-muted max-w-[46ch] leading-[1.5]">{message} Your transcript is safe — try again.</div>
      <button onClick={onRetry} className="mt-3 font-body font-bold text-[14px] text-ink bg-transparent border-hair border-ink rounded-control px-5 py-[11px] cursor-pointer transition-[background-color,color] duration-150 hover:bg-ink hover:text-canvas">
        ↻ Try again
      </button>
    </div>
  )
}

function DoneReveal({
  result,
  elapsed,
  saving,
  onSave,
  onReset,
}: {
  result: CallAnalysis
  elapsed: number
  saving: boolean
  onSave: () => void
  onReset: () => void
}) {
  const confidence = Math.round(Math.abs(result.sentiment_score) * 100)
  return (
    <div className="border-hair border-ink bg-surface shadow-hard-signal mt-[22px]">
      <div className="px-[22px] py-[14px] border-b-[1.5px] border-ink flex justify-between items-center font-mono text-[11.5px] tracking-[0.05em]">
        <span className="font-medium">AI ANALYSIS COMPLETE</span>
        <span className="text-ink-faint">{elapsed ? `${elapsed.toFixed(1)}s` : ''}</span>
      </div>
      <div className="p-[clamp(22px,3vw,30px)]">
        <div className="flex items-center gap-[14px] mb-5">
          <SentimentBadge label={result.sentiment_label} animate />
          <span className="font-mono text-[12px] text-ink-faint" style={{ animation: 'floatIn .5s ease both', animationDelay: '.14s' }}>
            CONFIDENCE {confidence}%
          </span>
        </div>

        <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint mb-2" style={{ animation: 'floatIn .5s ease both', animationDelay: '.16s' }}>RATIONALE</div>
        <p className="m-0 mb-[22px] text-[15.5px] leading-[1.6] text-ink-deep" style={{ animation: 'floatIn .5s ease both', animationDelay: '.2s' }}>
          {result.rationale}
        </p>

        <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint mb-[10px]" style={{ animation: 'floatIn .5s ease both', animationDelay: '.28s' }}>KEY POINTS</div>
        <div className="flex flex-col gap-[9px] mb-6">
          {result.key_points.map((p, i) => (
            <div key={i} className="flex gap-[11px] items-start text-[15px] text-ink-deep" style={{ animation: 'floatIn .5s ease both', animationDelay: `${(0.32 + i * 0.09).toFixed(2)}s` }}>
              <span className="text-signal font-mono shrink-0">▪</span>
              {p}
            </div>
          ))}
        </div>

        {/* summary (stored on the call; shown here too) */}
        <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint mb-2" style={{ animation: 'floatIn .5s ease both', animationDelay: '.42s' }}>SUMMARY</div>
        <p className="m-0 mb-6 text-[14.5px] leading-[1.6] text-ink-soft" style={{ animation: 'floatIn .5s ease both', animationDelay: '.46s' }}>
          {result.summary}
        </p>

        <div className="flex gap-4 items-center flex-wrap" style={{ animation: 'floatIn .5s ease both', animationDelay: '.5s' }}>
          <button
            onClick={onSave}
            disabled={saving}
            className="font-body font-bold text-[14px] text-white bg-ink border-hair border-ink rounded-control px-5 py-[11px] cursor-pointer transition-[background-color] duration-150 hover:bg-signal hover:border-signal disabled:opacity-70"
          >
            {saving ? 'Saving…' : 'Save & view analytics'}
          </button>
          <button onClick={onReset} className="font-mono text-[13px] tracking-[0.04em] text-signal bg-transparent border-0 cursor-pointer hover:text-signal-press">
            ↻ LOG ANOTHER
          </button>
        </div>
      </div>
    </div>
  )
}
