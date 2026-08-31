import { supabase } from '@/lib/supabase'

/**
 * The ONE swappable AI interface for the whole app (CLAUDE.md §10). Every AI
 * feature is routed through the `ai-proxy` Supabase Edge Function, which holds
 * the Anthropic key server-side — the browser never sees it. Swap the transport
 * here (or point the edge function at a different provider) without touching any
 * screen.
 */

export interface GeneratedScript {
  opener: string
  value_proposition: string
  objection_handling: { objection: string; response: string }[]
  close: string
}

export interface GenerateScriptInput {
  product_summary: string | null
  target_audience: string | null
  tone: string
}

export type SentimentLabel = 'positive' | 'neutral' | 'negative'

/** Combined summary + sentiment (features 2 & 3) in one edge-function call. */
export interface CallAnalysis {
  summary: string
  key_points: string[]
  sentiment_label: SentimentLabel
  sentiment_score: number // −1..1
  rationale: string
  model: string
}

async function invoke<T>(action: string, payload: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('ai-proxy', {
    body: { action, ...payload },
  })
  if (error) {
    // Non-2xx responses surface as FunctionsHttpError; the JSON body (with our
    // friendly `error` message) is on error.context (a Response).
    let message = error.message
    const ctx = (error as { context?: unknown }).context
    if (ctx instanceof Response) {
      try {
        const body = await ctx.json()
        if (body?.error) message = body.error
      } catch {
        /* keep the default message */
      }
    }
    throw new Error(message)
  }
  return data as T
}

export const aiService = {
  /** Feature 1 — generate a structured cold-calling script from campaign inputs. */
  async generateScript(
    input: GenerateScriptInput,
  ): Promise<{ script: GeneratedScript; model: string }> {
    const data = await invoke<{ script: GeneratedScript; model: string }>(
      'generate_script',
      { ...input } as Record<string, unknown>,
    )
    if (!data?.script) throw new Error('No script was returned. Try again.')
    return data
  },

  /** Features 2 & 3 — summarise + sentiment for a call transcript, in one call. */
  async analyzeCall(transcript: string): Promise<CallAnalysis> {
    const data = await invoke<CallAnalysis>('analyze_call', { transcript })
    if (!data?.sentiment_label) throw new Error('No analysis was returned. Try again.')
    return data
  },

  /**
   * Feature 4 — a natural-language trend note from AGGREGATED STATS ONLY.
   * `stats` must contain numbers/labels, never transcripts or summaries.
   */
  async insights(
    context: 'caller' | 'campaign',
    stats: Record<string, unknown>,
  ): Promise<{ insight: string; model: string }> {
    const data = await invoke<{ insight: string; model: string }>('insights', { context, stats })
    if (!data?.insight) throw new Error('No insight was returned.')
    return data
  },
}
