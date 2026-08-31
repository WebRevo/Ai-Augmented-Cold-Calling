import type { CSSProperties, ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { colors } from '@/lib/tokens'
import { CountUpText } from '@/components/CountUpText'
import { usePrefersReducedMotion } from '@/lib/motion'
import { aiService } from '@/features/ai/service'
import {
  OUTCOME_ORDER,
  OUTCOME_SHORT,
  type CallerConversion,
} from '@/features/analytics/compute'
import type { Outcome } from '@/features/calls/api'

/* ------------------------------------------------------------ stat cards */

export interface StatItem {
  to: number
  suffix?: string
  color?: string
  label: string
}

export function StatCardsLedger({ items }: { items: StatItem[] }) {
  return (
    <div
      className="grid gap-[1px] bg-ink border-hair border-ink mb-[22px]"
      style={{ gridTemplateColumns: `repeat(auto-fit,minmax(200px,1fr))` }}
    >
      {items.map((s, i) => (
        <div key={s.label} className="bg-surface p-[26px]" style={{ animation: 'floatIn .5s ease both', animationDelay: `${0.05 + i * 0.07}s` }}>
          <CountUpText
            to={s.to}
            suffix={s.suffix}
            className="xw font-display font-black block"
            style={{ fontSize: 'clamp(36px,4vw,52px)', lineHeight: 1, letterSpacing: '-.02em', color: s.color }}
          />
          <div className="font-mono text-[11px] text-ink-faint mt-3">{s.label}</div>
        </div>
      ))}
    </div>
  )
}

/* ---------------------------------------------------------- chart frame */

export function ChartCard({ title, delay = 0.1, full = false, children }: { title: string; delay?: number; full?: boolean; children: ReactNode }) {
  return (
    <div className="border-hair border-ink bg-surface p-6" style={{ gridColumn: full ? '1/-1' : undefined, animation: 'floatIn .5s ease both', animationDelay: `${delay}s` }}>
      <div className="font-mono text-[11px] tracking-[0.08em] text-ink-faint mb-5">{title}</div>
      {children}
    </div>
  )
}

/* --------------------------------------------------------- outcomes bar */

const outcomeColor: Record<Outcome, string> = {
  sale: colors.positive,
  callback: colors.ink,
  not_interested: colors.inkMuted,
  no_answer: colors.inkMuted,
  gatekeeper: colors.signal,
}

export function OutcomesBar({ counts, height = 150 }: { counts: Record<Outcome, number>; height?: number }) {
  const reduced = usePrefersReducedMotion()
  const max = Math.max(1, ...OUTCOME_ORDER.map((o) => counts[o]))
  return (
    <div className="flex items-end gap-3" style={{ height }}>
      {OUTCOME_ORDER.map((o, i) => {
        const h = (counts[o] / max) * 100
        return (
          <div key={o} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
            <span className="font-mono text-[10px] text-ink-faint">{counts[o]}</span>
            <div
              className="w-full origin-bottom"
              style={{
                height: `${h}%`,
                minHeight: counts[o] > 0 ? 2 : 0,
                background: outcomeColor[o],
                animation: reduced ? undefined : `growY .9s cubic-bezier(.2,.8,.2,1) both`,
                animationDelay: `${0.2 + i * 0.08}s`,
              }}
            />
            <span className="font-mono text-[9px] text-ink-faint text-center">{OUTCOME_SHORT[o]}</span>
          </div>
        )
      })}
    </div>
  )
}

/* -------------------------------------------------------- sentiment donut */

export function SentimentDonut({
  split,
}: {
  split: { positivePct: number; neutralPct: number; negativePct: number }
}) {
  const { positivePct: p, neutralPct: n, negativePct: g } = split
  const posEnd = p
  const neuEnd = p + n
  const gradient = `conic-gradient(${colors.positive} 0 ${posEnd}%, ${colors.neutral} ${posEnd}% ${neuEnd}%, ${colors.negative} ${neuEnd}% 100%)`
  return (
    <div className="flex items-center gap-6 flex-wrap">
      <div className="relative w-[132px] h-[132px] rounded-full shrink-0" style={{ background: gradient }}>
        <div className="absolute inset-[26px] rounded-full bg-surface flex items-center justify-center">
          <span className="xw font-display font-black text-[22px]" style={{ color: colors.positive }}>{p}%</span>
        </div>
      </div>
      <div className="flex flex-col gap-[10px] font-mono text-[12px]">
        <LegendRow color={colors.positive} label={`POSITIVE · ${p}%`} />
        <LegendRow color={colors.neutral} label={`NEUTRAL · ${n}%`} />
        <LegendRow color={colors.negative} label={`NEGATIVE · ${g}%`} />
      </div>
    </div>
  )
}

function LegendRow({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-[9px]">
      <span className="w-[11px] h-[11px]" style={{ background: color }} />
      {label}
    </span>
  )
}

/* ----------------------------------------------------------- trend line */

export function TrendLine({ scores }: { scores: number[] }) {
  const reduced = usePrefersReducedMotion()
  if (scores.length < 2) {
    return <div className="font-mono text-[12px] text-ink-faint py-8 text-center">Log a few more calls to see a sentiment trend.</div>
  }
  const W = 600
  const H = 140
  // Map score (−1..1) → y (bottom 120 … top 20).
  const y = (s: number) => 120 - ((s + 1) / 2) * 100
  const x = (i: number) => (i / (scores.length - 1)) * W
  const pts = scores.map((s, i) => `${x(i).toFixed(0)},${y(s).toFixed(0)}`).join(' ')
  const dashStyle: CSSProperties = reduced
    ? { strokeDasharray: 'none', strokeDashoffset: 0 }
    : { strokeDasharray: 900, strokeDashoffset: 900, animation: 'dash 1.6s ease-out forwards' }
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: '100%', height: H, display: 'block' }}>
        <line x1="0" y1="120" x2={W} y2="120" stroke={colors.hairline} strokeWidth="1" />
        <line x1="0" y1="70" x2={W} y2="70" stroke={colors.hairline} strokeWidth="1" strokeDasharray="3 5" />
        <polyline points={pts} fill="none" stroke={colors.signal} strokeWidth="3" style={dashStyle} />
        {scores.map((s, i) => (
          <circle key={i} cx={x(i)} cy={y(s)} r={i === scores.length - 1 ? 5.5 : 4} fill={i === scores.length - 1 ? colors.signal : colors.ink} />
        ))}
      </svg>
      <div className="flex justify-between font-mono text-[9px] text-ink-faint mt-2">
        <span>OLDEST</span>
        <span>LATEST</span>
      </div>
    </>
  )
}

/* ------------------------------------------------- top callers (h-bars) */

export function HorizontalBars({ items }: { items: CallerConversion[] }) {
  const reduced = usePrefersReducedMotion()
  if (items.length === 0) return <div className="font-mono text-[12px] text-ink-faint py-6">No caller data yet.</div>
  return (
    <div className="flex flex-col gap-[14px]">
      {items.map((c, i) => (
        <div key={c.name + i}>
          <div className="flex justify-between font-mono text-[12px] mb-[6px]">
            <span>{c.name.toUpperCase()}</span>
            <span className="text-signal">{c.conversion}%</span>
          </div>
          <div className="h-[10px] bg-skeleton-base">
            <div
              className="h-full origin-left"
              style={{
                width: `${c.conversion}%`,
                background: i === 0 ? colors.signal : colors.ink,
                animation: reduced ? undefined : 'growX 1s cubic-bezier(.2,.8,.2,1) both',
                animationDelay: `${i * 0.1}s`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

/* --------------------------------------------------------- volume bars */

export function VolumeBars({ values, height = 120 }: { values: number[]; height?: number }) {
  const reduced = usePrefersReducedMotion()
  const max = Math.max(1, ...values)
  return (
    <div className="flex items-end gap-[7px]" style={{ height }}>
      {values.map((v, i) => (
        <div
          key={i}
          className="flex-1 origin-bottom"
          style={{
            height: `${(v / max) * 100}%`,
            minHeight: v > 0 ? 2 : 0,
            background: v === max && v > 0 ? colors.signal : colors.inkMuted,
            animation: reduced ? undefined : 'growY .8s ease both',
            animationDelay: `${0.2 + i * 0.08}s`,
          }}
        />
      ))}
    </div>
  )
}

/* ------------------------------------------------- generic labeled bars */

export interface LabeledDatum {
  label: string
  value: number
  color: string
}

/** Horizontal labeled bars (e.g. users by role). */
export function LabeledHBars({ items }: { items: LabeledDatum[] }) {
  const reduced = usePrefersReducedMotion()
  const max = Math.max(1, ...items.map((d) => d.value))
  return (
    <div className="flex flex-col gap-[13px]">
      {items.map((d, i) => (
        <div key={d.label}>
          <div className="flex justify-between font-mono text-[12px] mb-[6px]">
            <span>{d.label}</span>
            <span>{d.value.toLocaleString('en-US')}</span>
          </div>
          <div className="h-[11px] bg-skeleton-base">
            <div
              className="h-full origin-left"
              style={{
                width: `${(d.value / max) * 100}%`,
                background: d.color,
                animation: reduced ? undefined : 'growX 1s cubic-bezier(.2,.8,.2,1) both',
                animationDelay: `${0.2 + i * 0.1}s`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Vertical labeled bars (e.g. campaigns by status). */
export function LabeledVBars({ items, height = 120 }: { items: LabeledDatum[]; height?: number }) {
  const reduced = usePrefersReducedMotion()
  const max = Math.max(1, ...items.map((d) => d.value))
  return (
    <div className="flex items-end gap-4" style={{ height }}>
      {items.map((d, i) => (
        <div key={d.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
          <div
            className="w-full origin-bottom"
            style={{
              height: `${(d.value / max) * 100}%`,
              minHeight: d.value > 0 ? 2 : 0,
              background: d.color,
              animation: reduced ? undefined : 'growY .9s cubic-bezier(.2,.8,.2,1) both',
              animationDelay: `${0.2 + i * 0.1}s`,
            }}
          />
          <span className="font-mono text-[10px] text-ink-faint text-center">
            {d.label} · {d.value.toLocaleString('en-US')}
          </span>
        </div>
      ))}
    </div>
  )
}

/* ---------------------------------------------------- AI insight (feat 4) */

export function AIInsightPanel({ context, stats }: { context: 'caller' | 'campaign'; stats: Record<string, unknown> | null }) {
  const enabled = !!stats
  const { data, isLoading, isError } = useQuery({
    queryKey: ['insight', context, stats ? JSON.stringify(stats) : ''],
    enabled,
    queryFn: () => aiService.insights(context, stats as Record<string, unknown>),
    retry: false,
    staleTime: Infinity,
    gcTime: Infinity,
  })

  // Graceful: if the AI isn't configured or errors, simply omit the panel.
  if (!enabled || isError) return null

  return (
    <div className="border-hair border-ink bg-ink text-canvas px-6 py-5 mb-[22px] flex gap-4 items-start" style={{ animation: 'floatIn .55s ease both' }}>
      <span className="w-8 h-8 bg-signal text-white inline-flex items-center justify-center shrink-0 text-[15px]">✦</span>
      <div className="flex-1">
        <div className="font-mono text-[10px] tracking-[0.1em] text-signal mb-[6px]">AI INSIGHT</div>
        {isLoading ? (
          <div className="flex flex-col gap-2">
            <div className="h-[11px] w-[90%]" style={{ background: colors.onDarkHairline }} />
            <div className="h-[11px] w-[70%]" style={{ background: colors.onDarkHairline }} />
          </div>
        ) : (
          <p className="m-0 text-[15px] leading-[1.55] text-canvas max-w-[80ch]">{data?.insight}</p>
        )}
      </div>
    </div>
  )
}
