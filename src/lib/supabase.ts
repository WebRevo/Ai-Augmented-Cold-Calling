import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

/**
 * Typed Supabase client.
 *
 * Reads ONLY the public Supabase URL + anon key from the environment.
 * The Anthropic API key never lives here — it stays server-side in a
 * Supabase Edge Function secret (see CLAUDE.md §11).
 *
 * Fails loudly at module load if either value is missing, so a
 * mis-configured environment surfaces immediately rather than at first query.
 */
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error(
    'Missing Supabase environment variables. Copy `.env.local.example` to ' +
      '`.env.local` and set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. ' +
      '(Supabase dashboard → Project Settings → API.)',
  )
}

export const supabase = createClient<Database>(url, anonKey)
