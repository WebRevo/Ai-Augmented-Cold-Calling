import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Tables, TablesInsert } from '@/lib/database.types'

export type CallRow = Tables<'calls'>
export type Outcome = 'sale' | 'callback' | 'not_interested' | 'no_answer' | 'gatekeeper'

export type NewCall = Omit<TablesInsert<'calls'>, 'id' | 'created_at'>

/** A campaign-calls row (Screen J) — call + the caller's display name. */
export interface CampaignCall {
  id: string
  caller_id: string
  outcome: string | null
  sentiment_label: 'positive' | 'neutral' | 'negative' | null
  sentiment_score: number | null
  ai_summary: string | null
  key_points: string[]
  transcript: string | null
  duration_seconds: number | null
  created_at: string
  caller_name: string
}

export function useSaveCall() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: NewCall) => {
      const { data, error } = await supabase.from('calls').insert(input).select('*').single()
      if (error) throw error
      return data
    },
    onSuccess: (row) => {
      qc.invalidateQueries({ queryKey: ['calls', row.campaign_id] })
      qc.invalidateQueries({ queryKey: ['my_calls'] })
    },
  })
}

/** All calls a caller has logged (for their analytics in M6). */
export function useMyCalls(callerProfileId: string | undefined) {
  return useQuery({
    queryKey: ['my_calls', callerProfileId],
    enabled: !!callerProfileId,
    queryFn: async (): Promise<CallRow[]> => {
      const { data, error } = await supabase
        .from('calls')
        .select('*')
        .eq('caller_id', callerProfileId as string)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data ?? []
    },
  })
}

/** Calls on one campaign, with the caller's name (Screen J / campaign analytics). */
export function useCampaignCalls(campaignId: string | undefined) {
  return useQuery({
    queryKey: ['calls', campaignId],
    enabled: !!campaignId,
    queryFn: async (): Promise<CampaignCall[]> => {
      const { data, error } = await supabase
        .from('calls')
        .select('*, caller_profiles(profiles(full_name))')
        .eq('campaign_id', campaignId as string)
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []).map((row) => {
        const r = row as CallRow & {
          caller_profiles: { profiles: { full_name: string | null } | null } | null
        }
        return {
          id: r.id,
          caller_id: r.caller_id,
          outcome: r.outcome,
          sentiment_label: r.sentiment_label as CampaignCall['sentiment_label'],
          sentiment_score: r.sentiment_score,
          ai_summary: r.ai_summary,
          key_points: r.key_points ?? [],
          transcript: r.transcript,
          duration_seconds: r.duration_seconds,
          created_at: r.created_at,
          caller_name: r.caller_profiles?.profiles?.full_name?.trim() || 'Caller',
        }
      })
    },
  })
}

/* ------------------------------------------------------------- formatting */

export const outcomeLabel: Record<Outcome, string> = {
  sale: 'Sale',
  callback: 'Callback',
  not_interested: 'Not interested',
  no_answer: 'No answer',
  gatekeeper: 'Gatekeeper',
}

/** Parse a "mm:ss" or plain-seconds duration string into seconds (or null). */
export function parseDuration(raw: string): number | null {
  const t = raw.trim()
  if (!t) return null
  if (t.includes(':')) {
    const [m, s] = t.split(':')
    const mm = parseInt(m, 10) || 0
    const ss = parseInt(s, 10) || 0
    return mm * 60 + ss
  }
  const n = parseInt(t, 10)
  return Number.isFinite(n) ? n : null
}

/** Format seconds back to mm:ss. */
export function formatDuration(sec: number | null): string {
  if (sec == null) return '—'
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
