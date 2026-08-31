import { motion } from 'framer-motion'
import { sentiment as sentimentMap, type SentimentLabel } from '@/lib/tokens'
import { usePrefersReducedMotion } from '@/lib/motion'

/* ---------------------------------------------------------------------------
   Status badges — outlined mono pills with a small square dot.
   Campaign statuses use open / in_progress / closed (per the schema); the
   design system also demonstrates a generic active / paused / draft palette.
   --------------------------------------------------------------------------- */

type StatusTone = 'green' | 'amber' | 'grey'

const statusTone: Record<StatusTone, { text: string; bg: string; border: string; dot: string }> = {
  green: { text: '#1C7A52', bg: '#E1EEE5', border: '#1C7A52', dot: '#1C7A52' },
  amber: { text: '#B8791A', bg: '#F4E9D3', border: '#B8791A', dot: '#B8791A' },
  grey: { text: '#6B6353', bg: '#E3DCCB', border: '#A69E8C', dot: '#A69E8C' },
}

export interface StatusBadgeProps {
  label: string
  tone: StatusTone
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  const t = statusTone[tone]
  return (
    <span
      className="inline-flex items-center gap-2 font-mono text-[12px] font-medium rounded-chip px-[11px] py-[5px]"
      style={{ color: t.text, background: t.bg, border: `1px solid ${t.border}` }}
    >
      <span className="w-[7px] h-[7px]" style={{ background: t.dot }} />
      {label.toUpperCase()}
    </span>
  )
}

/** Map a campaign status to a badge tone + label. */
export function CampaignStatusBadge({
  status,
}: {
  status: 'open' | 'in_progress' | 'closed'
}) {
  const map = {
    open: { tone: 'green' as const, label: 'Open' },
    in_progress: { tone: 'amber' as const, label: 'In progress' },
    closed: { tone: 'grey' as const, label: 'Closed' },
  }
  const m = map[status]
  return <StatusBadge tone={m.tone} label={m.label} />
}

/* ---------------------------------------------------------------------------
   Sentiment badge — solid fill, white text, square glyph. Colour = meaning.
   Pops in for the signature reveal; static elsewhere.
   --------------------------------------------------------------------------- */

export interface SentimentBadgeProps {
  label: SentimentLabel
  /** Play the popIn entrance (used in the signature reveal). */
  animate?: boolean
  className?: string
}

export function SentimentBadge({ label, animate = false, className = '' }: SentimentBadgeProps) {
  const s = sentimentMap[label]
  const reduced = usePrefersReducedMotion()
  const content = (
    <span
      className={`inline-flex items-center gap-2 font-mono text-[13px] font-medium tracking-[0.04em] text-white px-[15px] py-2 rounded-chip ${className}`}
      style={{ background: s.color }}
    >
      {s.glyph} {s.text}
    </span>
  )
  if (!animate || reduced) return content
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: [0.85, 1.05, 1] }}
      transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      className="inline-flex"
    >
      {content}
    </motion.span>
  )
}
