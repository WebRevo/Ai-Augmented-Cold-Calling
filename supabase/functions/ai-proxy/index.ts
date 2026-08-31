// CallAug — ai-proxy edge function (Deno).
//
// One function serves every AI feature via an `action` field. The Anthropic API
// key lives ONLY in the `ANTHROPIC_API_KEY` edge-function secret and never
// reaches the browser: the frontend calls this function, this function calls
// Anthropic. See CLAUDE.md §10–§11.
//
// Deploy:  supabase functions deploy ai-proxy
// Secret:  supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
//          (optional) supabase secrets set ANTHROPIC_MODEL=claude-sonnet-5

import { createClient } from 'jsr:@supabase/supabase-js@2'

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'
// Default to the latest, most capable model. Override per-project with the
// ANTHROPIC_MODEL secret (e.g. a cheaper tier for a demo).
const DEFAULT_MODEL = 'claude-opus-5'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

type ToneKey = 'professional' | 'friendly' | 'consultative'
const toneLabel: Record<ToneKey, string> = {
  professional: 'Professional — polished, credible, businesslike.',
  friendly: 'Friendly — warm, conversational, approachable.',
  consultative: 'Consultative — curious, advisory, question-led.',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    // --- Auth: signed-in users only. RLS applies via the caller's JWT. ---
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json({ error: 'Missing authorization header.' }, 401)

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } },
    )
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr || !user) return json({ error: 'Not authenticated.' }, 401)

    const apiKey = Deno.env.get('ANTHROPIC_API_KEY')
    if (!apiKey) {
      return json(
        { error: 'AI is not configured yet. Set the ANTHROPIC_API_KEY secret on this project.' },
        503,
      )
    }

    const body = await req.json().catch(() => ({}))
    switch (body?.action) {
      case 'generate_script':
        return await generateScript(body, apiKey)
      case 'analyze_call':
        return await analyzeCall(body, apiKey)
      case 'insights':
        return await insights(body, apiKey)
      default:
        return json({ error: `Unknown action: ${body?.action ?? '(none)'}` }, 400)
    }
  } catch (e) {
    return json({ error: (e as Error)?.message ?? 'Unexpected error.' }, 500)
  }
})

/* ------------------------------------------------- action: generate_script */

async function generateScript(body: Record<string, unknown>, apiKey: string): Promise<Response> {
  const product = String(body.product_summary ?? '').trim()
  const audience = String(body.target_audience ?? '').trim()
  const toneRaw = String(body.tone ?? 'professional') as ToneKey
  const tone = toneLabel[toneRaw] ? toneRaw : 'professional'

  if (!product && !audience) {
    return json({ error: 'Add a product summary and target audience to the campaign first.' }, 400)
  }

  const model = Deno.env.get('ANTHROPIC_MODEL') ?? DEFAULT_MODEL

  const system =
    'You are an expert cold-calling scriptwriter for B2B sales. You write concise, ' +
    'natural, spoken-word scripts a caller can read aloud. You always respond with a ' +
    'single JSON object and nothing else — no markdown, no code fences, no commentary.'

  const prompt =
    `Write a cold-calling script for this campaign.\n\n` +
    `PRODUCT / OFFER:\n${product || '(not provided)'}\n\n` +
    `TARGET AUDIENCE:\n${audience || '(not provided)'}\n\n` +
    `TONE: ${toneLabel[tone]}\n\n` +
    `Return a JSON object with exactly these keys:\n` +
    `- "opener": a 1–2 sentence opener that earns the first 15 seconds.\n` +
    `- "value_proposition": 2–3 sentences on the core value, tailored to the audience.\n` +
    `- "objection_handling": an array of 3 objects, each { "objection": "...", "response": "..." }, covering the most likely objections.\n` +
    `- "close": a 1–2 sentence close that asks for a specific next step (e.g. a short meeting).\n\n` +
    `Keep it natural and spoken. Output ONLY the JSON object.`

  let resp: Response
  try {
    resp = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: 4000,
        output_config: { effort: 'low' },
        system,
        messages: [{ role: 'user', content: prompt }],
      }),
    })
  } catch (e) {
    return json({ error: `Could not reach the AI service: ${(e as Error).message}` }, 502)
  }

  if (!resp.ok) {
    const detail = await resp.text().catch(() => '')
    return json({ error: 'The AI service returned an error.', status: resp.status, detail }, 502)
  }

  const data = await resp.json()
  if (data.stop_reason === 'refusal') {
    return json({ error: 'The AI declined this request. Try rephrasing the campaign details.' }, 422)
  }

  const textBlock = (data.content ?? []).find(
    (b: { type: string; text?: string }) => b.type === 'text' && b.text,
  )
  if (!textBlock?.text) {
    return json({ error: 'The AI returned no script. Try again.' }, 502)
  }

  let script: unknown
  try {
    script = extractJson(textBlock.text)
  } catch {
    return json({ error: 'The AI returned a malformed script. Try again.' }, 502)
  }

  const validated = validateScript(script)
  if (!validated) {
    return json({ error: 'The AI returned an incomplete script. Try again.' }, 502)
  }

  return json({ script: validated, model }, 200)
}

/* --------------------------------------------------- action: analyze_call */

async function analyzeCall(body: Record<string, unknown>, apiKey: string): Promise<Response> {
  const transcript = String(body.transcript ?? '').trim()
  if (!transcript) return json({ error: 'There is no transcript to analyse.' }, 400)

  const model = Deno.env.get('ANTHROPIC_MODEL') ?? DEFAULT_MODEL

  const system =
    'You are a sales-call analyst. You read a single cold-call transcript and return a ' +
    'tight, honest read of how it went. You always respond with a single JSON object and ' +
    'nothing else — no markdown, no code fences, no commentary.'

  const prompt =
    `Analyse this cold-call transcript and return a JSON object with exactly these keys:\n` +
    `- "summary": 3–4 sentences on what was said, what the prospect wants, and the next step.\n` +
    `- "key_points": an array of 3–4 short strings — the load-bearing moments.\n` +
    `- "sentiment_label": one of "positive", "neutral", "negative" (the prospect's stance).\n` +
    `- "sentiment_score": a number from -1 (very negative) to 1 (very positive).\n` +
    `- "rationale": 1–2 sentences explaining the sentiment call.\n\n` +
    `Guidance: an opt-out / "remove me" / "don't call" is negative; a timing objection ` +
    `("not right now", "next quarter") is neutral; genuine interest or a pricing request is positive.\n\n` +
    `TRANSCRIPT:\n${transcript}\n\nOutput ONLY the JSON object.`

  let resp: Response
  try {
    resp = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: 2000,
        output_config: { effort: 'low' },
        system,
        messages: [{ role: 'user', content: prompt }],
      }),
    })
  } catch (e) {
    return json({ error: `Could not reach the AI service: ${(e as Error).message}` }, 502)
  }

  if (!resp.ok) {
    const detail = await resp.text().catch(() => '')
    return json({ error: 'The AI service returned an error.', status: resp.status, detail }, 502)
  }

  const data = await resp.json()
  if (data.stop_reason === 'refusal') {
    return json({ error: 'The AI declined to analyse this transcript.' }, 422)
  }

  const textBlock = (data.content ?? []).find(
    (b: { type: string; text?: string }) => b.type === 'text' && b.text,
  )
  if (!textBlock?.text) return json({ error: 'The AI returned no analysis. Try again.' }, 502)

  let parsed: unknown
  try {
    parsed = extractJson(textBlock.text)
  } catch {
    return json({ error: 'The AI returned a malformed analysis. Try again.' }, 502)
  }

  const analysis = validateAnalysis(parsed)
  if (!analysis) return json({ error: 'The AI returned an incomplete analysis. Try again.' }, 502)

  return json({ ...analysis, model }, 200)
}

interface Analysis {
  summary: string
  key_points: string[]
  sentiment_label: 'positive' | 'neutral' | 'negative'
  sentiment_score: number
  rationale: string
}

function validateAnalysis(s: unknown): Analysis | null {
  if (!s || typeof s !== 'object') return null
  const o = s as Record<string, unknown>
  const summary = typeof o.summary === 'string' ? o.summary.trim() : ''
  const rationale = typeof o.rationale === 'string' ? o.rationale.trim() : ''
  const label = o.sentiment_label
  if (!summary || (label !== 'positive' && label !== 'neutral' && label !== 'negative')) return null
  let score = typeof o.sentiment_score === 'number' ? o.sentiment_score : Number(o.sentiment_score)
  if (!Number.isFinite(score)) score = label === 'positive' ? 0.7 : label === 'negative' ? -0.7 : 0
  score = Math.max(-1, Math.min(1, score))
  const key_points = (Array.isArray(o.key_points) ? o.key_points : [])
    .map((p) => (typeof p === 'string' ? p.trim() : ''))
    .filter(Boolean)
  if (key_points.length === 0) return null
  return { summary, key_points, sentiment_label: label, sentiment_score: score, rationale }
}

/* -------------------------------------------------------- action: insights */
// Feature 4 — a short trend note from AGGREGATED STATS ONLY. Raw transcripts and
// summaries are never sent here; the frontend passes numeric aggregates.

async function insights(body: Record<string, unknown>, apiKey: string): Promise<Response> {
  const context = body.context === 'campaign' ? 'campaign' : 'caller'
  const stats = body.stats
  if (!stats || typeof stats !== 'object') return json({ error: 'No stats provided.' }, 400)

  const model = Deno.env.get('ANTHROPIC_MODEL') ?? DEFAULT_MODEL

  const system =
    'You are a sales-analytics coach. You are given ONLY aggregated statistics — never ' +
    'call transcripts or summaries. Write a short, concrete trend note. You always respond ' +
    'with a single JSON object {"insight": "..."} and nothing else.'

  const prompt =
    `Context: ${context} performance.\n` +
    `Aggregated stats (JSON, numbers only):\n${JSON.stringify(stats).slice(0, 2000)}\n\n` +
    `Write a 2–3 sentence trend note a ${context === 'caller' ? 'caller' : 'client'} would find ` +
    `useful — call out what's working and one concrete thing to try. Reference the numbers ` +
    `naturally. Output ONLY {"insight": "..."}.`

  let resp: Response
  try {
    resp = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: 800,
        output_config: { effort: 'low' },
        system,
        messages: [{ role: 'user', content: prompt }],
      }),
    })
  } catch (e) {
    return json({ error: `Could not reach the AI service: ${(e as Error).message}` }, 502)
  }

  if (!resp.ok) {
    const detail = await resp.text().catch(() => '')
    return json({ error: 'The AI service returned an error.', status: resp.status, detail }, 502)
  }

  const data = await resp.json()
  if (data.stop_reason === 'refusal') return json({ error: 'The AI declined this request.' }, 422)

  const textBlock = (data.content ?? []).find(
    (b: { type: string; text?: string }) => b.type === 'text' && b.text,
  )
  if (!textBlock?.text) return json({ error: 'The AI returned no insight.' }, 502)

  let parsed: unknown
  try {
    parsed = extractJson(textBlock.text)
  } catch {
    return json({ error: 'The AI returned a malformed insight.' }, 502)
  }
  const insight =
    parsed && typeof parsed === 'object' && typeof (parsed as { insight?: unknown }).insight === 'string'
      ? String((parsed as { insight: string }).insight).trim()
      : ''
  if (!insight) return json({ error: 'The AI returned an empty insight.' }, 502)

  return json({ insight, model }, 200)
}

/* ---------------------------------------------------------------- helpers */

function extractJson(text: string): unknown {
  let t = text.trim()
  // Strip Markdown code fences if the model added them despite instructions.
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
  const start = t.indexOf('{')
  const end = t.lastIndexOf('}')
  if (start >= 0 && end > start) t = t.slice(start, end + 1)
  return JSON.parse(t)
}

interface Script {
  opener: string
  value_proposition: string
  objection_handling: { objection: string; response: string }[]
  close: string
}

function validateScript(s: unknown): Script | null {
  if (!s || typeof s !== 'object') return null
  const o = s as Record<string, unknown>
  const opener = typeof o.opener === 'string' ? o.opener.trim() : ''
  const vp = typeof o.value_proposition === 'string' ? o.value_proposition.trim() : ''
  const close = typeof o.close === 'string' ? o.close.trim() : ''
  if (!opener || !vp || !close) return null
  const rawObjections = Array.isArray(o.objection_handling) ? o.objection_handling : []
  const objection_handling = rawObjections
    .map((it) => {
      const r = it as Record<string, unknown>
      return {
        objection: typeof r?.objection === 'string' ? r.objection.trim() : '',
        response: typeof r?.response === 'string' ? r.response.trim() : '',
      }
    })
    .filter((it) => it.objection && it.response)
  if (objection_handling.length === 0) return null
  return { opener, value_proposition: vp, objection_handling, close }
}
