import { useEffect, useRef, useState } from 'react'
import { colors } from '@/lib/tokens'
import { usePrefersReducedMotion } from '@/lib/motion'
import { Button, SentimentBadge } from '@/components/ui'
import type { SentimentLabel } from '@/lib/tokens'

interface DemoLine {
  line: string
  label: SentimentLabel
  conf: string
  note: string
}

/** The three sample prospect lines + their tailored reads (from the design). */
const DEMO: DemoLine[] = [
  {
    line: '“This sounds genuinely useful — can you send pricing?”',
    label: 'positive',
    conf: '94%',
    note: 'Strong buying signal. Send pricing and propose a specific time this week.',
  },
  {
    line: '“We’re not looking right now — maybe next quarter.”',
    label: 'neutral',
    conf: '71%',
    note: 'Not a no — a "not yet". Log a follow-up for next quarter and stay warm.',
  },
  {
    line: '“Please take us off your list.”',
    label: 'negative',
    conf: '88%',
    note: 'A hard pass. Suppress the contact, respect the opt-out, and move on.',
  },
]

type Phase = 'idle' | 'loading' | 'done'

/**
 * Section 09 — interactive demo. Pick one of three lines, press Analyse, and
 * the sentiment badge + tailored read animate in (loading ~1.25s, or ~150ms
 * under reduced-motion).
 */
export function LiveSentimentDemo() {
  const [idx, setIdx] = useState<number>(-1)
  const [phase, setPhase] = useState<Phase>('idle')
  const reduced = usePrefersReducedMotion()
  const timer = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => () => clearTimeout(timer.current), [])

  const pick = (i: number) => {
    clearTimeout(timer.current)
    setIdx(i)
    setPhase('idle')
  }
  const run = () => {
    if (idx < 0) setIdx(0)
    setPhase('loading')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPhase('done'), reduced ? 150 : 1250)
  }

  const d = idx >= 0 ? DEMO[idx] : DEMO[0]

  return (
    <div className="border-hair border-ink bg-surface shadow-hard grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
      {/* left — pick a line */}
      <div className="p-6 sm:p-[34px] border-b-[1.5px] sm:border-b-0 sm:border-r-[1.5px] border-ink">
        <div className="font-mono text-[11px] tracking-[0.1em] text-ink-faint mb-4">1 · PICK A LINE</div>
        <div className="flex flex-col gap-[10px]">
          {DEMO.map((item, i) => {
            const selected = idx === i
            return (
              <button
                key={i}
                onClick={() => pick(i)}
                className="font-mono text-[12.5px] text-left leading-[1.45] rounded-control px-[14px] py-3 cursor-pointer w-full transition-[box-shadow,background-color,border-color] duration-150"
                style={
                  selected
                    ? {
                        color: colors.ink,
                        background: colors.canvas,
                        border: `1.5px solid ${colors.ink}`,
                        boxShadow: '3px 3px 0 #F0400F',
                      }
                    : {
                        color: colors.inkSoft,
                        background: colors.surface,
                        border: `1.5px solid ${colors.hairline}`,
                      }
                }
              >
                {item.line}
              </button>
            )
          })}
        </div>
        <Button className="mt-5" onClick={run}>
          ✦ Analyse line
        </Button>
      </div>

      {/* right — result */}
      <div className="p-6 sm:p-[34px] min-h-[210px] flex flex-col justify-center">
        <div className="font-mono text-[11px] tracking-[0.1em] text-ink-faint mb-4">2 · RESULT</div>

        {phase === 'idle' && (
          <div className="font-mono text-[13px] text-ink-faint leading-[1.6]">
            Waiting for input<span style={{ animation: 'blink 1s step-end infinite' }}>_</span>
            <br />
            Pick a line and press analyse.
          </div>
        )}

        {phase === 'loading' && (
          <div className="flex items-center gap-[10px] font-mono text-[13px] tracking-[0.05em] text-signal">
            <span className="w-[9px] h-[9px] bg-signal" style={{ animation: 'ripple 1.1s ease-out infinite' }} />
            READING THE ROOM
            <span style={{ animation: 'blink 1s step-end infinite' }}>_</span>
          </div>
        )}

        {phase === 'done' && (
          <div key={idx}>
            <div className="flex items-center gap-3 mb-4">
              <SentimentBadge label={d.label} animate />
              <span className="font-mono text-[11px] text-ink-faint">CONFIDENCE {d.conf}</span>
            </div>
            <p className="m-0 text-[15px] leading-[1.6] text-ink-deep">{d.note}</p>
          </div>
        )}
      </div>
    </div>
  )
}
