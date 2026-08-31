# CallAug

A two-sided, AI-augmented marketplace connecting **freelance cold callers** with **businesses**
that post calling campaigns. Every call is logged and read by AI — scripts before the call,
summaries + sentiment + analytics after. Three roles: **caller**, **client**, **admin**.

> MSc dissertation prototype (University of Leeds, Exploratory Software Engineering). A genuine,
> working, honest prototype — deliberately scoped tight. Real telephony, audio recording, payments,
> and email are explicitly out of scope (see `docs/DESIGN_SPEC.md` → Future Work).

## Stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | TailwindCSS (design tokens → `theme.extend`) |
| Motion | Framer Motion |
| Routing | React Router v6 |
| Server state | TanStack Query |
| Backend / DB | Supabase (PostgreSQL) |
| Auth | Supabase Auth (email/password); roles via `profiles`; admin not self-signup |
| Access control | Postgres Row-Level Security — real per-role policies on every table |
| AI | Anthropic Claude via **one** Supabase Edge Function (Deno) holding the key server-side |
| Live transcription | Browser Web Speech API (mic → text only; **no audio stored**) |
| Charts | Hand-built CSS/SVG — no chart library |

## Quick start

```bash
npm install
# create .env with the two values below
npm run dev                 # http://localhost:5173
```

### Environment (`.env`)

Only the Supabase URL + anon key live in the frontend. **The Anthropic key is never here.**

```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

### Scripts

| Command | Does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | `tsc --noEmit` typecheck + production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Types only |

## Database & security

- **8 tables:** `profiles`, `caller_profiles`, `client_profiles`, `campaigns`, `applications`,
  `scripts`, `calls`. RLS is **enabled on every table** with explicit per-role policies. Helper
  predicates live in a non-API-exposed `private` schema (SECURITY DEFINER) to avoid policy
  recursion.
- **Cross-role isolation is verified** end-to-end: a caller sees only their own applications/calls;
  a client sees only their own campaigns, applicants, and calls; admin sees everything.
- **Admin is manual only** — never self-signup. Promote a user with
  `update public.profiles set role = 'admin' where id = '<auth-user-id>';`

## The AI features (all via one edge function)

The Anthropic key lives **only** in the `ai-proxy` edge-function secret. Browser → `ai-proxy` →
Anthropic. Deploy and configure:

```bash
supabase functions deploy ai-proxy
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
# optional: pick a cheaper model for a demo
supabase secrets set ANTHROPIC_MODEL=claude-sonnet-5
```

1. **generateScript(campaign)** → structured script (opener, value prop, objections, close)
2. **summariseCall + analyseSentiment** — one call returning
   `{summary, key_points, sentiment_label, sentiment_score(−1..1), rationale}`
3. **insights(aggregates)** — a short trend note from **numeric aggregates only** (never transcripts)

Without the key set, AI calls return a graceful `503 "AI is not configured yet"` and the insight
panel hides itself. Everything else — including the **pre-populated seed analytics** — still renders.

## Seed data / demo accounts

`supabase/seed.sql` loads a fixed corpus that doubles as the Chapter 5 evaluation set: 8 callers,
3 clients, 1 admin, 6 campaigns, 13 applications, and **14 calls** (all 5 outcomes, a positive/
neutral/negative sentiment spread) with transcripts and **pre-computed AI fields** so every
analytics screen renders fully **without** the Anthropic key.

Run it in the Supabase SQL editor (or `psql`). All accounts share the password **`callaug123`**:

| Role | Login | Shows off |
|---|---|---|
| Caller | `marcus@callaug.demo` | browse, profile, log-a-call, caller analytics (5 calls) |
| Client | `northwind@callaug.demo` | my campaigns, applicants (3), campaign calls (5), analytics |
| Admin | `admin@callaug.demo` | dashboard, manage users (12), manage campaigns (6) |

Other seed callers: `jen@`, `sam@`, `priya@`, `nadia@`, `tom@`, `lena@`, `omar@callaug.demo`.
Other clients: `kettle@`, `meridian@callaug.demo`.

Reset the seed: `delete from auth.users where email like '%@callaug.demo';` then re-run the file.

## Documentation

- `docs/DESIGN_SPEC.md` — full per-screen behavioural spec (the approved design handoff)
- `docs/FIGURES.md` — every screen, its route, best seed login, and screenshot-readiness
- `docs/EVALUATION.md` — the frozen 14-call ground-truth table + how to reproduce the AI evaluation
- `CLAUDE.md` — the master build guide (tokens, scope, staged build order)

## Project layout

```
src/
  auth/            route guards (RequireAuth, RequireRole) + session
  components/      AppShell, PageHeader, charts, shared UI primitives (Screen P set)
  features/        api hooks + logic per domain (campaigns, applications, calls, analytics,
                   admin, profiles, scripts, ai) — the single swappable AI service lives here
  lib/             design tokens, role config, Web Speech hook, Supabase client
  pages/           the 22 screens, grouped by role (caller / client / admin / auth / landing)
supabase/
  functions/ai-proxy/   the one Deno edge function (holds the Anthropic key)
  seed.sql              demo + evaluation dataset
```

## Accessibility & responsiveness

Keyboard-navigable with a 2.5px vermilion focus ring; icon buttons carry `aria-label`s; the
confirm dialog and mobile drawer close on **Escape**; the nav collapses to a drawer under 760px; and
**all motion — CSS *and* Framer Motion — is disabled under `prefers-reduced-motion`** (via
`MotionConfig reducedMotion="user"`), with count-ups jumping straight to their final value.

## Privacy note

The microphone performs **live speech-to-text only** — no audio is ever recorded or stored, matching
the landing-page FAQ. Only the resulting transcript text is saved.
