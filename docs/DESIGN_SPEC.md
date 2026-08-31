# Handoff: CallAug — full product (marketing + app)

## Overview
CallAug is a **two-sided AI-augmented marketplace**: solo/freelance cold callers and small agencies on one side, businesses that post calling campaigns on the other. The product's core value is that **every call is logged and read by AI** — generating scripts before the call and summaries + sentiment + analytics after. Three roles: **caller**, **client** (business), **admin** (platform oversight; admin is not self-signup).

This bundle covers the full 22-screen set: marketing landing page, the caller flow, the client flow, the admin area, and shared shell/states.

## About the design files
The files in `designs/` are **design references created in HTML** (self-contained streaming prototypes) — they show the intended look, motion, and behaviour. They are **not production code to copy directly**. The task is to **recreate these designs in the target codebase** (React/TS recommended if greenfield) using its established patterns and component libraries. Read the inline styles in the HTML to lift exact values; reimplement idiomatically.

## Fidelity
**High-fidelity (hifi).** Final colours, typography, spacing, radius, shadows, copy, and interactions. Recreate pixel-accurately. Do not substitute fonts or snap measurements to a grid.

---

## Design tokens (exact)

### Colour
| Token | Hex | Use |
|---|---|---|
| canvas | `#EBE6D8` | page background (warm bone) |
| surface | `#F7F4EC` | cards, panels |
| ink | `#171410` | text, borders, dark blocks |
| ink-muted | `#6B6353` | secondary text |
| ink-faint | `#8A8372` | mono labels/meta |
| hairline | `#D8D1C0` | inner dividers |
| skeleton base/hi | `#E3DCCB` / `#F1ECDE` | shimmer gradient |
| **signal (primary)** | `#F0400F` | CTAs, accents, the "live" colour |
| signal-press | `#C6320B` | hover/active of primary |
| signal-tint | `#FBE0D5` | tinted hover surfaces |
| sentiment positive | `#1C7A52` (tint `#E1EEE5`) | positive only |
| sentiment neutral | `#B8791A` (tint `#F4E9D3`) | neutral only |
| sentiment negative | `#C4123F` (tint `#FBE6E6`) | negative only |
| on-dark text | `#EBE6D8`; on-dark muted `#B4AD9C`; on-dark hairline `#35301F` |

### Typography
- **Display:** `Archivo` variable, **width axis set to 125 (expanded)**, weights 800–900. Uppercase headlines, letter-spacing ≈ -0.01 to -0.02em, line-height ≈ 0.9–1.05. (CSS: `font-variation-settings:'wdth' 125`.)
- **Body:** `Archivo` normal width, 400–700. Sentence case. Body 14–18px, line-height ~1.55–1.6.
- **Data/labels:** `JetBrains Mono` 400–700. Used for metrics, table headers, meta, badges (often UPPERCASE, letter-spacing .04–.14em).
- **Editorial accent:** `Instrument Serif` (regular + italic) — for pull-quotes/testimonials/colophon only, used sparingly.
- Google Fonts: `Archivo:wdth,wght@62..125,400..900`, `Instrument+Serif:ital@0;1`, `JetBrains+Mono:wght@400;500;700`.

### Spacing / radius / surface / motion
- **Spacing scale (px):** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96.
- **Radius:** controls/cards `4px`; sentiment/status badges `3px` or pill; avatar squares are sharp.
- **Surface style:** flat fills + **1.5px solid ink hairlines**; NOT soft rounded shadow cards. Ledger grids use a 1px ink gap (`gap:1px` on an ink background). Hero/feature cards use a **hard offset shadow**: `box-shadow: 8px 8px 0 #171410` (or `10–12px`; sometimes `8px 8px 0 #F0400F` for emphasis).
- **Focus ring:** `outline:2.5px solid #F0400F; outline-offset:2px`. Inputs on focus: `box-shadow:3px 3px 0 #F0400F; background:#fff`.
- **Motion:** easing `cubic-bezier(.2,.8,.2,1)`. Section/element reveal ~550–700ms. Hover ~150ms. Count-up 1.2–1.4s (ease-out cubic). Signature reveal: processing ~1.3–1.4s then staggered fade/scale-in (badge `popIn`, summary + points stagger 80–120ms apart). Button hover lifts `translateY(-2px)`. **All motion wrapped by `@media (prefers-reduced-motion: reduce){ *{animation:none!important;transition:none!important} }`; count-ups jump to final value in that mode.**

---

## Shared component primitives (Screen P is the visual reference)
- **Buttons:** primary (solid `#F0400F`, white text, 4px radius, hover `#C6320B` + lift); secondary/outline (transparent, 1.5px ink border, hover fills ink); ghost/link (2px vermilion underline); disabled (muted `#DED8C8`). Weight 700.
- **Inputs / selects / textarea:** `#F7F4EC`/`#EBE6D8` fill, 1.5px ink border, 4px radius, focus shadow above.
- **Tag input:** chips are ink pills with mono text + `×`; type + Enter adds, `×` removes; chips animate in (scale/opacity).
- **Badges:** status (Active/Open green, In progress/Paused amber, Closed/Draft grey) and sentiment (▲ POSITIVE green / ■ NEUTRAL amber / ▼ NEGATIVE rose) — mono uppercase, small square glyphs.
- **Cards / ledger grids:** 1.5px ink border; multi-cell groups use `gap:1px` over ink for hairline separators.
- **Table:** mono uppercase header on ink, sticky header, 1px row separators, row hover `#EFE9DB`.
- **Skeletons:** shimmer gradient (`linear-gradient(90deg,#E3DCCB 25%,#F1ECDE 37%,#E3DCCB 63%)`, `background-size:400px 100%`, `shimmer` keyframe ~1.4s). Card / table / chart variants.
- **Empty states:** square icon tile (vermilion or tinted) + expanded-uppercase title + one-line explanation + a CTA that invites the next action.
- **Error states:** rose `!` tile + "what happened, data is safe, how to recover" copy in the interface's voice + a retry button. Never a bare "something went wrong".
- **Toasts:** fixed bottom-right, ink card, coloured square dot by kind (save=green, accept=vermilion, suspend=rose), auto-dismiss ~3.2s, `×` to close, `toastIn` animation.
- **Confirmation dialog:** centred modal, ink overlay `rgba(23,20,16,.5)`, surface card with hard shadow, Cancel (outline) + destructive (rose) or primary action.
- **Charts:** bars = divs with `growY`/`growX` scale animation; donut = `conic-gradient` ring with a surface-coloured inner circle; trend = inline `<svg>` polyline with `stroke-dasharray` draw-on animation. Use ink/vermilion + sentiment colours.

---

## Screens / views

### Marketing — `designs/CallAug Landing.dc.html`
Full-length scrolling landing page. Sections top→bottom:
1. **Nav** — wordmark; links (How it works, Features, Pricing, For callers, For businesses); Log in + Get started. Transparent over hero, fades to blurred bone bar + hairline after 36px scroll.
2. **Hero** — expanded-uppercase headline "Hire the right voice. Let AI sharpen every call.", subcopy naming the 4 AI features, dual CTAs (Join as a caller / Post a campaign), trust line "No card required · Free to join". Right: the AI-analysed call card (sentiment badge + summary ease in on load). Staggered load-in.
3. **Live ticker** — vermilion marquee of call events (mono).
4. **The problem** — two-column before-state (businesses / callers) with rose ✕ items.
5. **How it works** — caller track (bone) beside client track (ink), 4 numbered steps each, scroll-revealed with directional stagger.
6. **The AI advantage** — 4 alternating full-width showcase rows (preview ↔ copy, sides flip): Script generation, Call summarisation, Sentiment analysis (signature), Performance analytics. Each has a looping mini animation.
7. **Product preview** — framed dashboard mockup, gentle float, count-up stats.
8. **Built for both sides** — two premium cards (caller / client), each with CTA.
9. **Live sentiment demo** — interactive: pick one of 3 sample prospect lines → Analyse → sentiment badge + tailored read animate in. (State: selected line, phase idle/loading/done.)
10. **Testimonials** — 3 cards, serif-italic quote + avatar + role.
11. **Pricing** — 3 tiers (Free callers / Pro / Agency) with **monthly/annual toggle** (annual −20%: Pro £29/£23, Agency £99/£79), "See full pricing".
12. **FAQ** — 6-item accordion (single-open): free to join, how AI works, recording (no audio by default), data privacy (encrypted, never sold/trained on shared models), payments, transcript ownership (user owns).
13. **Final CTA** — ink band, dual CTAs, subtle light-sweep.
14. **Footer** — 6 link columns + socials + colophon line.

### Caller flow — `designs/CallAug Caller Flow.dc.html` (screens A–E)
Top app bar (Profile / Browse / Log a call / Analytics) + avatar + Sign out.
- **A · Sign up** — centred card. Role toggle (Caller/Client; admin not self-signup), email, password, "Create account", "Log in" link. Error state example: email-already-in-use inline banner with recovery link (toggled via "Preview error state"). Entrance animation.
- **B · Caller profile** — left editable form (headline, years, hourly rate, skills tag input, languages tag input, availability full/part-time toggle); right **live preview card** updating as you type (initials avatar, headline, years/rate/availability stats, skills/languages chips). Save → "Saved ✓". Empty fields show italic placeholders.
- **C · Browse campaigns** — filter bar (tone select, budget select, keyword input) + responsive card grid (tone tag, budget, title, company, description, View & apply). Cards stagger in, hover lift/tint. Empty state with Clear filters.
- **D · Log a call (SIGNATURE)** — mode tabs: **Live mic** (record button pulses `ripple`, animated waveform bars, words transcribe in live), **Paste** (textarea), **Sample** (pick a bundled transcript). Campaign select + outcome pills (Sale/Callback/Not interested/No answer/Gatekeeper) + optional duration. **Analyse call** → processing skeleton (~1.4s) → reveal: sentiment badge `popIn` + confidence + rationale + staggered key points + actions. Sentiment is derived from transcript keywords (negative if opt-out language, neutral if timing objection, else positive). Analyse disabled until transcript non-empty.
- **E · Performance analytics** — count-up stat cards (total calls, conversion rate, avg sentiment /100), outcomes bar chart, sentiment donut, animated trend line (SVG), AI-insight note. Toggle to "New caller" empty state.

### Client flow — `designs/CallAug Client Flow.dc.html` (screens F–K)
Top app bar (My campaigns / New campaign / Applicants / Calls / Analytics / Company).
- **F · Company profile** — form (name, industry select, website, size pills) + live company card preview. Save confirmation.
- **G · New campaign** — form: title, description, **Product summary** + **Target audience** (both flagged as inputs that feed the AI script generator), script tone segmented (Professional/Friendly/Consultative), budget, status select (Open/In progress/Closed) + live campaign-card preview. Publish confirmation.
- **H · My campaigns** — count-up summary (active campaigns, total applicants, calls logged) + campaign cards (status badge, applicant/call counts, quick actions: Applicants, Calls, Close/Reopen). Hover lift. Empty toggle → "Post your first campaign".
- **I · Applicants** — applicant cards (avatar, name, rating ★, headline, skills chips, years/rate, cover note) with **Accept / Reject** → animated accepted (green inset bar + badge) / rejected (dimmed) state + Undo. Sort by rating / experience / rate.
- **J · Campaign calls** — expandable call rows: caller, outcome chip, animated sentiment badge; expand reveals AI summary + key points + collapsible transcript. Filters by outcome and sentiment. Empty state.
- **K · Campaign analytics** — count-up stat cards (total calls, conversion, avg sentiment, active callers), outcomes bar, sentiment trend line, top callers by conversion (horizontal bars), call volume bars, AI-insight note, no-calls empty state.

### Admin — `designs/CallAug Admin.dc.html` (screens L–N)
Dark top nav (Dashboard / Users / Campaigns). Utilitarian, dense, on-brand.
- **L · Dashboard** — count-up platform stats (total users, campaigns, calls, positive sentiment %), users-by-role bars, sentiment-mix donut, campaigns-by-status bars.
- **M · Manage users** — search + role filter + status filter; table (name/avatar, role, status badge, joined, action). **Suspend/Unsuspend** with a **confirmation modal**; suspended rows dim; sticky header; row hover.
- **N · Manage campaigns** — status filter; table (campaign [★ if featured], client, status, applicants, calls, created, actions). Actions: **Feature/Unfeature** and **Close/Reopen**.

### Shell & shared states — `designs/CallAug Shell and States.dc.html` (screens O–P)
- **O · App shell (role-aware)** — browser-framed shell with a role switcher (Caller/Client/Admin). Nav items per role: caller = Profile/Browse/Log a call/Analytics; client = My campaigns/New campaign/Applicants/Calls/Analytics/Company; admin = Dashboard/Users/Campaigns (admin shell is dark). Active item = sliding vermilion underline. Avatar opens a menu (Profile/Settings/Sign out). Mobile drawer (≤~760px) slides in from left; ☰ toggles it.
- **P · Shared states** — the reusable set described under "Shared component primitives" above, shown live (skeletons, empty, error, fireable toasts, confirmation dialog).

---

## Interactions & behaviour (summary)
- **Nav on scroll** (landing): transparent → `rgba(235,230,216,.88)` + blur + hairline after 36px.
- **Scroll reveals** (landing): IntersectionObserver; elements start `opacity:0` + offset (translateY / translateX left|right / scale .94), transition to visible on intersect; per-item `data-delay` stagger. Skipped under reduced-motion.
- **Count-up:** trigger when the stat block enters view (landing) or when its screen becomes active (app); ease-out cubic over 1.2–1.4s; formats with thousands separators + optional suffix (%, +).
- **The AI reveal (signature):** click Analyse → set phase `loading` → after ~1.4s → `done`; on done, badge `popIn` then summary/points stagger. Reduced-motion shortens delay to ~150–200ms.
- **Accordion (FAQ):** single-open; chevron +/−; answer fades in.
- **Pricing toggle:** monthly/annual switches displayed prices + billing note.
- **Tag inputs:** Enter adds (dedup + trim), `×` removes; chips animate in.
- **Accept/Reject, Suspend, Close:** optimistic state change + confirmation (destructive actions) + toast.
- **Toasts:** auto-dismiss ~3.2s.

## State management (per screen; lift into app state/store as appropriate)
- **Auth/shell:** current role, current route/active nav item, avatar menu open, mobile drawer open.
- **Sign up:** role, email, password, emailInUse error flag.
- **Caller profile:** headline, years, rate, skills[], langs[], draft inputs, availability, saved flag.
- **Browse:** tone/budget/keyword filters → filtered campaign list.
- **Log a call:** mode (live/paste/sample), transcript, recording flag, liveText, selected campaign, outcome, duration, analyze phase (idle/loading/done), result {label,color,score,rationale,points[]}.
- **Caller analytics:** data vs empty mode.
- **Company profile / Create campaign:** field values + saved flag; create computes a live preview.
- **My campaigns / Applicants / Calls / Campaign analytics:** list data, per-applicant status map (pending/accepted/rejected), per-call expanded + transcript-shown maps, filters, sort key, data/empty mode.
- **Admin:** users[] (with status), campaigns[] (status + featured), search/role/status filters, confirm dialog target.

## Data / backend notes
- Entities: User(role, status, profile), CallerProfile, Company, Campaign(status, featured, budget, tone, productSummary, targetAudience), Application(status), Call(transcript, outcome, duration, aiSummary, keyPoints[], sentiment{label,score}).
- AI service interface: `generateScript(campaign)`, `summariseCall(transcript)`, `analyseSentiment(transcript) -> {label, score, rationale, points}`. Keep provider-swappable. No audio recording by default (privacy — see FAQ copy).
- Payments: per-campaign terms + payouts to callers on completion; Pro/Agency subscriptions monthly/annual.

## Assets
No external image or logo assets — the brand mark is a CSS square (`#F0400F` with a small inset square) + the "CallAug" wordmark set in Archivo Expanded. Icons are unicode glyphs (▲ ■ ▼ ✦ ★ ✓ × ☰ ↻) and simple CSS shapes; no icon font is required, but you may substitute a matching set. All charts are CSS/SVG, no libraries required.

## Files
- `CLAUDE.md` — orientation for the coding agent (read first).
- `designs/CallAug Design System.dc.html` — tokens + component specimens + the signature reveal.
- `designs/CallAug Landing.dc.html` — marketing page (14 sections).
- `designs/CallAug Caller Flow.dc.html` — screens A–E.
- `designs/CallAug Client Flow.dc.html` — screens F–K.
- `designs/CallAug Admin.dc.html` — screens L–N.
- `designs/CallAug Shell and States.dc.html` — screens O–P.

Open each `.dc.html` in a browser to see the live design; read inline styles for exact values.
