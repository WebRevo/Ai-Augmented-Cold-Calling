import type { Outcome } from '@/features/calls/api'

/** The minimal call shape the aggregations need (satisfied by CallRow + CampaignCall). */
export interface AggCall {
  caller_id: string
  outcome: string | null
  sentiment_label: string | null
  sentiment_score: number | null
  created_at: string
}

export const OUTCOME_ORDER: Outcome[] = ['sale', 'callback', 'not_interested', 'no_answer', 'gatekeeper']
export const OUTCOME_SHORT: Record<Outcome, string> = {
  sale: 'SALE',
  callback: 'CALLBACK',
  not_interested: 'N/INT',
  no_answer: 'NO ANS',
  gatekeeper: 'GATE',
}

export interface SentimentSplit {
  positive: number
  neutral: number
  negative: number
  total: number
  positivePct: number
  neutralPct: number
  negativePct: number
}

export interface CallAggregates {
  totalCalls: number
  /** sales / total, as a 0–100 integer. */
  conversionRate: number
  /** mean sentiment_score mapped from −1..1 onto 0–100 (integer). */
  avgSentiment100: number
  outcomeCounts: Record<Outcome, number>
  sentiment: SentimentSplit
  /** Chronological sentiment_score series (−1..1) for the trend line. */
  trend: number[]
  /** Distinct callers who logged a call (for campaign analytics). */
  activeCallers: number
}

function pct(n: number, total: number): number {
  return total > 0 ? Math.round((n / total) * 100) : 0
}

export function aggregate(calls: AggCall[]): CallAggregates {
  const totalCalls = calls.length
  const outcomeCounts: Record<Outcome, number> = {
    sale: 0,
    callback: 0,
    not_interested: 0,
    no_answer: 0,
    gatekeeper: 0,
  }
  let positive = 0
  let neutral = 0
  let negative = 0
  let scoreSum = 0
  let scoreCount = 0

  for (const c of calls) {
    if (c.outcome && c.outcome in outcomeCounts) outcomeCounts[c.outcome as Outcome]++
    if (c.sentiment_label === 'positive') positive++
    else if (c.sentiment_label === 'neutral') neutral++
    else if (c.sentiment_label === 'negative') negative++
    if (c.sentiment_score != null) {
      scoreSum += Number(c.sentiment_score)
      scoreCount++
    }
  }

  const sentimentTotal = positive + neutral + negative
  const avgScore = scoreCount > 0 ? scoreSum / scoreCount : 0
  const avgSentiment100 = Math.round(((avgScore + 1) / 2) * 100)
  const conversionRate = pct(outcomeCounts.sale, totalCalls)

  // Chronological score series (oldest → newest) for the trend line.
  const trend = [...calls]
    .filter((c) => c.sentiment_score != null)
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((c) => Number(c.sentiment_score))

  const distinctCallers = new Set(calls.map((c) => c.caller_id)).size

  return {
    totalCalls,
    conversionRate,
    avgSentiment100,
    outcomeCounts,
    sentiment: {
      positive,
      neutral,
      negative,
      total: sentimentTotal,
      positivePct: pct(positive, sentimentTotal),
      neutralPct: pct(neutral, sentimentTotal),
      negativePct: pct(negative, sentimentTotal),
    },
    trend,
    activeCallers: distinctCallers,
  }
}

/** Call volume for the last `days` days (oldest → newest), by created_at. */
export function volumeByDay(calls: AggCall[], days = 7): number[] {
  const today = new Date()
  const buckets: number[] = Array.from({ length: days }, () => 0)
  const startMs = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() - (days - 1) * 864e5
  for (const c of calls) {
    const t = new Date(c.created_at).getTime()
    const idx = Math.floor((t - startMs) / 864e5)
    if (idx >= 0 && idx < days) buckets[idx]++
  }
  return buckets
}

export interface CallerConversion {
  name: string
  conversion: number // 0–100
  calls: number
}

/** Top callers by conversion (sales/calls). Requires a name resolver. */
export function topCallersByConversion(
  calls: AggCall[],
  nameFor: (callerId: string) => string,
  limit = 4,
): CallerConversion[] {
  const map = new Map<string, { name: string; calls: number; sales: number }>()
  for (const c of calls) {
    const entry = map.get(c.caller_id) ?? { name: nameFor(c.caller_id), calls: 0, sales: 0 }
    entry.calls++
    if (c.outcome === 'sale') entry.sales++
    map.set(c.caller_id, entry)
  }
  return [...map.values()]
    .map((e) => ({ name: e.name, calls: e.calls, conversion: pct(e.sales, e.calls) }))
    .sort((a, b) => b.conversion - a.conversion || b.calls - a.calls)
    .slice(0, limit)
}

/** A compact, transcript-free stats object to send to the insights AI. */
export function insightStats(agg: CallAggregates): Record<string, unknown> {
  return {
    total_calls: agg.totalCalls,
    conversion_rate_pct: agg.conversionRate,
    avg_sentiment_0_100: agg.avgSentiment100,
    outcomes: agg.outcomeCounts,
    sentiment_split_pct: {
      positive: agg.sentiment.positivePct,
      neutral: agg.sentiment.neutralPct,
      negative: agg.sentiment.negativePct,
    },
    active_callers: agg.activeCallers,
  }
}
