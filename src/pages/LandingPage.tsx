import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { colors } from '@/lib/tokens'
import { Reveal } from '@/components/Reveal'
import { CountUpText } from '@/components/CountUpText'
import { BrandMark, Button } from '@/components/ui'
import { useNavScrolled } from './landing/useNavOnScroll'
import { LiveSentimentDemo } from './landing/LiveSentimentDemo'

/* Shared bits -------------------------------------------------------------- */

function SectionHead({
  title,
  index,
  signal = false,
  maxWidth,
}: {
  title: string
  index: string
  signal?: boolean
  maxWidth?: string
}) {
  return (
    <Reveal
      className="flex justify-between items-baseline gap-4 pt-[14px]"
      style={{ borderTop: `1.5px solid ${signal ? colors.signal : colors.ink}` }}
    >
      <h2
        className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0"
        style={{
          fontSize: 'clamp(26px,4.4vw,46px)',
          color: signal ? colors.signal : colors.ink,
          maxWidth,
        }}
      >
        {title}
      </h2>
      <span
        className="font-mono text-[12px] tracking-[0.1em] whitespace-nowrap"
        style={{ color: signal ? colors.signal : colors.inkFaint }}
      >
        {index}
      </span>
    </Reveal>
  )
}

/* Landing page ------------------------------------------------------------- */

export function LandingPage() {
  const scrolled = useNavScrolled()
  const navigate = useNavigate()
  const [annual, setAnnual] = useState(false)
  const [faq, setFaq] = useState<number | null>(null)

  const faqs = [
    {
      q: 'Is it free to join?',
      a: 'Yes. Callers join and work completely free — no card, no catch. Businesses only pay once they’re running campaigns on a paid plan.',
    },
    {
      q: 'How does the AI work?',
      a: 'You log a call with a few notes or a transcript. CallAug drafts scripts before the call and, after, produces a summary, key points, and a sentiment read with a confidence score.',
    },
    {
      q: 'Do you record real calls?',
      a: 'No audio is recorded by default. You choose what to log — notes or a transcript you paste. Recording is never automatic and always under your control and local law.',
    },
    {
      q: 'Is my data private?',
      a: 'Your call data is encrypted, never sold, and never used to train shared models. It’s visible only to you and the client on that specific campaign.',
    },
    {
      q: 'How do payments work?',
      a: 'Businesses set terms per campaign; CallAug handles secure payouts to callers on completion. Subscriptions are billed monthly or annually and can be cancelled anytime.',
    },
    {
      q: 'Who owns the transcripts?',
      a: 'You do. Transcripts and notes you create belong to you and the campaign client. Export or delete them at any time — CallAug never claims ownership.',
    },
  ]

  const shell = 'max-w-shell mx-auto px-[clamp(20px,5vw,56px)]'

  return (
    <div className="bg-canvas overflow-hidden">
      {/* NAV ---------------------------------------------------------------- */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between py-[13px] px-[clamp(20px,5vw,56px)]"
        style={{
          borderBottom: '1px solid',
          borderColor: scrolled ? colors.hairline : 'transparent',
          background: scrolled ? 'rgba(235,230,216,.88)' : 'transparent',
          backdropFilter: scrolled ? 'saturate(140%) blur(9px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'saturate(140%) blur(9px)' : 'none',
          transition: 'background .25s, border-color .25s',
        }}
      >
        <BrandMark size={26} inset={9} wordSize={19} />
        <div className="hidden lg:flex gap-6 items-center font-mono text-[12.5px] tracking-[0.03em]">
          {['How it works', 'Features', 'Pricing', 'For callers', 'For businesses'].map((l) => (
            <a key={l} className="text-ink hover:text-signal cursor-pointer">
              {l}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-[10px]">
          <Link to="/login" className="font-body font-semibold text-[14px] text-ink px-3 py-[9px] hover:text-signal">
            Log in
          </Link>
          <Button size="sm" className="!px-[18px]" onClick={() => navigate('/signup')}>
            Get started
          </Button>
        </div>
      </nav>

      {/* HERO --------------------------------------------------------------- */}
      <header className={`${shell} pt-[clamp(108px,14vh,164px)] pb-[clamp(44px,6vw,76px)]`}>
        <div
          className="grid items-center"
          style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 'clamp(32px,5vw,64px)' }}
        >
          <div>
            <div
              className="font-mono text-[12px] tracking-[0.14em] text-signal mb-[22px]"
              style={{ animation: 'floatIn .6s ease both' }}
            >
              TWO-SIDED MARKETPLACE · AI-AUGMENTED
            </div>
            <h1
              className="xw font-display font-black uppercase tracking-[-0.02em] m-0"
              style={{
                fontSize: 'clamp(40px,7vw,80px)',
                lineHeight: 0.92,
                animation: 'riseWide .7s cubic-bezier(.2,.8,.2,1) both',
                animationDelay: '.05s',
              }}
            >
              Hire the right voice.
              <br />
              Let AI sharpen
              <br />
              every call<span style={{ color: colors.signal }}>.</span>
            </h1>
            <p
              className="mt-[26px] mb-0 text-ink-soft"
              style={{
                fontSize: 'clamp(15px,1.7vw,18px)',
                lineHeight: 1.6,
                maxWidth: '50ch',
                animation: 'floatIn .7s ease both',
                animationDelay: '.18s',
              }}
            >
              CallAug connects businesses with independent cold callers — then makes every call count
              with{' '}
              <strong className="font-bold text-ink">generated scripts</strong>,{' '}
              <strong className="font-bold text-ink">call summaries</strong>,{' '}
              <strong className="font-bold text-ink">sentiment analysis</strong>, and{' '}
              <strong className="font-bold text-ink">performance analytics</strong>.
            </p>
            <div
              className="flex flex-wrap gap-3 mt-[34px]"
              style={{ animation: 'floatIn .7s ease both', animationDelay: '.28s' }}
            >
              <Button size="lg" onClick={() => navigate('/signup')}>
                Join as a caller
              </Button>
              <Button size="lg" variant="secondary" onClick={() => navigate('/signup')}>
                Post a campaign
              </Button>
            </div>
            <div
              className="font-mono text-[12px] text-ink-faint mt-5"
              style={{ animation: 'floatIn .7s ease both', animationDelay: '.36s' }}
            >
              NO CARD REQUIRED · FREE TO JOIN
            </div>
          </div>

          {/* AI-analysed call card */}
          <div style={{ animation: 'riseWide .8s cubic-bezier(.2,.8,.2,1) both', animationDelay: '.2s' }}>
            <div className="border-hair border-ink bg-surface shadow-hard-lg">
              <div className="flex items-center justify-between gap-[10px] px-[18px] py-[14px] border-b-[1.5px] border-ink font-mono text-[11.5px] tracking-[0.05em]">
                <span className="font-medium">CALL #0412 · DANA REYES</span>
                <span className="text-ink-faint">00:04:12</span>
              </div>
              <div className="p-[22px]">
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className="inline-flex items-center gap-2 font-mono text-[12px] font-medium tracking-[0.04em] text-white px-[13px] py-[7px]"
                    style={{ background: colors.positive, animation: 'popIn .55s cubic-bezier(.2,.8,.2,1) both', animationDelay: '.9s' }}
                  >
                    ▲ POSITIVE
                  </span>
                  <span
                    className="font-mono text-[11px] text-ink-faint"
                    style={{ animation: 'floatIn .5s ease both', animationDelay: '1.05s' }}
                  >
                    CONFIDENCE 91%
                  </span>
                </div>
                <p
                  className="m-0 mb-4 text-[14.5px] leading-[1.6] text-ink-deep"
                  style={{ animation: 'floatIn .5s ease both', animationDelay: '1s' }}
                >
                  Dana asked about onboarding time — a clear buying signal. Open to a follow-up, wants
                  pricing first.
                </p>
                <div className="flex flex-wrap gap-[7px]">
                  {[
                    { t: 'RAMP TIME', d: '1.15s' },
                    { t: 'NEEDS PRICING', d: '1.25s' },
                    { t: 'DECISION MAKER', d: '1.35s' },
                  ].map((tag) => (
                    <span
                      key={tag.t}
                      className="font-mono text-[11px] text-ink border border-ink px-[9px] py-1"
                      style={{ animation: 'floatIn .5s ease both', animationDelay: tag.d }}
                    >
                      {tag.t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="font-mono text-[11px] tracking-[0.08em] text-ink-faint text-right mt-[14px]">
              ↑ ANALYSED IN 1.4s BY CALLAUG AI
            </div>
          </div>
        </div>
      </header>

      {/* TICKER ------------------------------------------------------------- */}
      <div className="overflow-hidden bg-signal border-y-[1.5px] border-ink">
        <div
          className="inline-flex whitespace-nowrap font-mono text-[13px] font-medium text-ink py-3"
          style={{ animation: 'marquee 32s linear infinite' }}
        >
          {[0, 1].map((k) => (
            <span key={k} className="pr-[28px]">
              2,400+ CALLERS ONLINE&nbsp;&nbsp;·&nbsp;&nbsp;▲ D. REYES / NORTHWIND — POSITIVE&nbsp;&nbsp;·&nbsp;&nbsp;★
              MEETING BOOKED / KETTLE CO&nbsp;&nbsp;·&nbsp;&nbsp;■ ACME — NEUTRAL&nbsp;&nbsp;·&nbsp;&nbsp;▲ J. OSEI /
              MERIDIAN — POSITIVE&nbsp;&nbsp;·&nbsp;&nbsp;312 CAMPAIGNS LIVE&nbsp;&nbsp;·&nbsp;&nbsp;
            </span>
          ))}
        </div>
      </div>

      <main className={shell}>
        {/* TRUST STATS ------------------------------------------------------ */}
        <section className="pt-[clamp(48px,6vw,80px)]">
          <Reveal className="font-mono text-[12px] tracking-[0.1em] text-ink-faint text-center mb-[26px]">
            TRUSTED BY INDEPENDENT CALLERS AND LEAN SALES TEAMS
          </Reveal>
          <div className="grid grid-cols-3 gap-[1px] bg-ink border-hair border-ink">
            {[
              { to: 1, suf: 'M+', color: colors.ink, label: 'CALLS ANALYSED' },
              { to: 2400, suf: '+', color: colors.signal, label: 'CALLERS HIRED' },
              { to: 27, pre: '+', suf: '%', color: colors.positive, label: 'AVG SENTIMENT LIFT' },
            ].map((s) => (
              <div key={s.label} className="bg-surface text-center p-[clamp(22px,3vw,34px)]">
                <CountUpText
                  to={s.to}
                  prefix={s.pre}
                  suffix={s.suf}
                  className="xw font-display font-black block"
                  style={{
                    fontSize: 'clamp(36px,5vw,58px)',
                    lineHeight: 1,
                    letterSpacing: '-.02em',
                    color: s.color,
                  }}
                />
                <div className="font-mono text-[12px] tracking-[0.06em] text-ink-faint mt-3">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 01 THE PROBLEM --------------------------------------------------- */}
        <section className="pt-[clamp(56px,8vw,104px)]">
          <SectionHead title="Cold calling is broken on both sides" index="01 / THE PROBLEM" maxWidth="18ch" />
          <Reveal as="p" className="mt-2 mb-[34px] text-ink-muted text-[15px] max-w-[56ch]">
            Talent and demand exist — they just can’t find each other, and neither side can see what’s
            actually working.
          </Reveal>
          <div
            className="grid gap-[1px] bg-ink border-hair border-ink"
            style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}
          >
            {[
              {
                who: 'BUSINESSES',
                from: 'left' as const,
                items: [
                  'No way to find callers with a proven track record.',
                  'Hire blind, hope it works, no visibility into calls.',
                  'Outcomes buried in spreadsheets, sentiment invisible.',
                ],
              },
              {
                who: 'CALLERS',
                from: 'right' as const,
                items: [
                  'Nowhere to prove skill or build a reputation.',
                  'No feedback loop — you never learn what landed.',
                  'Chasing gigs across scattered job boards and DMs.',
                ],
              },
            ].map((col) => (
              <Reveal key={col.who} from={col.from} className="bg-surface p-[clamp(24px,3vw,36px)]">
                <div className="font-mono text-[12px] tracking-[0.1em] text-negative mb-[18px]">{col.who}</div>
                <div className="flex flex-col gap-[14px]">
                  {col.items.map((it) => (
                    <div key={it} className="flex gap-3 items-start">
                      <span className="text-negative font-mono shrink-0">✕</span>
                      <span className="text-[15px] leading-[1.5] text-ink-deep">{it}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 02 HOW IT WORKS -------------------------------------------------- */}
        <section className="pt-[clamp(56px,8vw,104px)]">
          <SectionHead title="How it works" index="02 / THE SOLUTION" />
          <div className="h-[36px]" />
          <div
            className="grid"
            style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 'clamp(20px,3vw,40px)' }}
          >
            {/* callers track (bone) */}
            <div>
              <Reveal className="font-mono text-[12px] tracking-[0.1em] text-signal mb-4">FOR CALLERS</Reveal>
              <div className="flex flex-col gap-[1px] bg-ink border-hair border-ink">
                {[
                  ['Build your profile', 'Add your skills, languages, and track record.'],
                  ['Apply to campaigns', 'Browse live campaigns and apply with a generated pitch.'],
                  ['Log calls', 'Log every dial in seconds, right from the workspace.'],
                  ['Get AI insight', 'See sentiment and summaries, and win more work.'],
                ].map(([t, d], i) => (
                  <Reveal
                    key={t}
                    from="left"
                    delay={i * 0.06}
                    className="bg-surface px-6 py-[22px] flex gap-[18px] items-start"
                  >
                    <span className="xw font-display font-black text-[34px] leading-none text-signal">{i + 1}</span>
                    <div>
                      <div className="font-bold text-[17px] mb-[5px]">{t}</div>
                      <div className="text-[14px] leading-[1.55] text-ink-muted">{d}</div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            {/* businesses track (ink) */}
            <div>
              <Reveal className="font-mono text-[12px] tracking-[0.1em] text-ink mb-4">FOR BUSINESSES</Reveal>
              <div className="flex flex-col gap-[1px] bg-ink border-hair border-ink">
                {[
                  ['Post a campaign', 'Describe the offer and target, set terms, go live.'],
                  ['Review & hire callers', 'Compare applicants by track record and fit.'],
                  ['Track performance', 'Watch connect rate, sentiment, and meetings update live.'],
                  ['Scale what works', 'Double down on the voices and scripts that convert.'],
                ].map(([t, d], i) => (
                  <Reveal
                    key={t}
                    from="right"
                    delay={i * 0.06}
                    className="bg-ink text-canvas px-6 py-[22px] flex gap-[18px] items-start"
                  >
                    <span className="xw font-display font-black text-[34px] leading-none text-signal">{i + 1}</span>
                    <div>
                      <div className="font-bold text-[17px] mb-[5px]">{t}</div>
                      <div className="text-[14px] leading-[1.55] text-ondark-muted">{d}</div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 03 AI ADVANTAGE -------------------------------------------------- */}
        <section className="pt-[clamp(56px,8vw,104px)]">
          <SectionHead title="The AI advantage" index="03 / DIFFERENTIATOR" signal />
          <Reveal as="p" className="mt-2 mb-[clamp(32px,4vw,56px)] text-ink-muted text-[15px] max-w-[56ch]">
            Four ways CallAug turns raw calls into an edge — working quietly behind every dial.
          </Reveal>
          <div className="flex flex-col gap-[1.5px] bg-ink border-hair border-ink">
            {/* row 1 — script generation */}
            <div className="grid bg-canvas" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
              <Reveal from="left" className="p-[clamp(26px,3.5vw,48px)] flex flex-col justify-center">
                <div className="font-mono text-[12px] tracking-[0.1em] text-signal mb-[14px]">01 · SCRIPT GENERATION</div>
                <h3 className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0 mb-3 leading-none" style={{ fontSize: 'clamp(22px,2.8vw,32px)' }}>
                  Turn a brief into a ready script
                </h3>
                <p className="m-0 text-[15px] leading-[1.6] text-ink-soft max-w-[44ch]">
                  Paste the campaign brief and CallAug drafts your opener, value prop, objection handling, and
                  close — in your voice.
                </p>
              </Reveal>
              <Reveal from="right" className="p-[clamp(26px,3.5vw,48px)] bg-surface border-l-[1.5px] border-ink flex items-center">
                <div className="w-full border border-hairline bg-canvas p-[18px] flex flex-col gap-[14px] overflow-hidden">
                  <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint">GENERATED SCRIPT</div>
                  {[
                    { label: 'OPENER', w: '84%', c: colors.ink, d: '0s' },
                    { label: 'VALUE PROP', w: '70%', c: colors.inkMuted, d: '.3s' },
                    { label: 'OBJECTION', w: '76%', c: colors.inkMuted, d: '.6s' },
                  ].map((b) => (
                    <div key={b.label}>
                      <div className="font-mono text-[9px] text-ink-faint mb-[5px]">{b.label}</div>
                      <div className="h-2 origin-left" style={{ width: b.w, background: b.c, animation: 'growX 2.6s ease-in-out infinite alternate', animationDelay: b.d }} />
                    </div>
                  ))}
                  <div>
                    <div className="font-mono text-[9px] text-ink-faint mb-[5px]">CLOSE</div>
                    <div className="flex items-center gap-[5px]">
                      <div className="h-2 w-[40%] origin-left" style={{ background: colors.signal, animation: 'growX 2.6s ease-in-out infinite alternate', animationDelay: '.9s' }} />
                      <span className="w-[2px] h-3 bg-ink" style={{ animation: 'blink 1s step-end infinite' }} />
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* row 2 — summarisation (reversed) */}
            <div className="grid bg-canvas" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
              <Reveal from="left" className="p-[clamp(26px,3.5vw,48px)] bg-surface flex items-center order-2">
                <div className="w-full border border-hairline bg-canvas p-[18px] flex flex-col gap-[10px] overflow-hidden">
                  <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint">KEY POINTS</div>
                  <div className="h-[9px] w-[92%]" style={{ background: 'linear-gradient(90deg,#D8D1C0 25%,#EFEADC 37%,#D8D1C0 63%)', backgroundSize: '300px 100%', animation: 'shimmer 1.5s ease infinite' }} />
                  {[
                    { icon: '✓', bg: colors.positive, fg: '#fff', w: '60%', bar: colors.ink },
                    { icon: '✓', bg: colors.positive, fg: '#fff', w: '72%', bar: colors.ink },
                    { icon: '→', bg: colors.ink, fg: colors.canvas, w: '50%', bar: colors.signal },
                  ].map((r, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-[15px] h-[15px] inline-flex items-center justify-center text-[10px] shrink-0" style={{ background: r.bg, color: r.fg }}>
                        {r.icon}
                      </span>
                      <div className="h-2" style={{ width: r.w, background: r.bar }} />
                    </div>
                  ))}
                </div>
              </Reveal>
              <Reveal from="right" className="p-[clamp(26px,3.5vw,48px)] border-l-[1.5px] border-ink flex flex-col justify-center order-1">
                <div className="font-mono text-[12px] tracking-[0.1em] text-signal mb-[14px]">02 · CALL SUMMARISATION</div>
                <h3 className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0 mb-3 leading-none" style={{ fontSize: 'clamp(22px,2.8vw,32px)' }}>
                  Every call, condensed to what matters
                </h3>
                <p className="m-0 text-[15px] leading-[1.6] text-ink-soft max-w-[44ch]">
                  Auto-summarised into what was said, what they want, and the next step — no note-taking,
                  nothing missed.
                </p>
              </Reveal>
            </div>

            {/* row 3 — sentiment (signature) */}
            <div className="grid bg-canvas" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
              <Reveal from="left" className="p-[clamp(26px,3.5vw,48px)] flex flex-col justify-center">
                <div className="font-mono text-[12px] tracking-[0.1em] text-signal mb-[14px]">03 · SENTIMENT ANALYSIS ★</div>
                <h3 className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0 mb-3 leading-none" style={{ fontSize: 'clamp(22px,2.8vw,32px)' }}>
                  See how it actually landed
                </h3>
                <p className="m-0 text-[15px] leading-[1.6] text-ink-soft max-w-[44ch]">
                  The signature moment: a sentiment badge eases into view after every call — positive,
                  neutral, or negative, with confidence.
                </p>
              </Reveal>
              <Reveal from="right" className="p-[clamp(26px,3.5vw,48px)] bg-surface border-l-[1.5px] border-ink flex items-center">
                <div className="w-full border border-hairline bg-canvas p-5 flex flex-col gap-4 overflow-hidden">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[12px] font-medium text-white px-[13px] py-[7px]" style={{ background: colors.positive, animation: 'popIn 3.4s ease-in-out infinite' }}>
                      ▲ POSITIVE
                    </span>
                    <span className="font-mono text-[11px] text-ink-faint">
                      <CountUpText to={91} suffix="%" /> CONF.
                    </span>
                  </div>
                  <div className="h-3 bg-skeleton-base border border-hairline overflow-hidden">
                    <div className="h-full w-[80%] origin-left" style={{ background: colors.positive, animation: 'growX 2.8s ease-in-out infinite alternate' }} />
                  </div>
                  <div className="flex gap-[6px]">
                    <span className="flex-1 h-[6px]" style={{ background: colors.positive }} />
                    <span className="flex-1 h-[6px]" style={{ background: colors.neutral, opacity: 0.4 }} />
                    <span className="flex-1 h-[6px]" style={{ background: colors.negative, opacity: 0.25 }} />
                  </div>
                </div>
              </Reveal>
            </div>

            {/* row 4 — analytics (reversed) */}
            <div className="grid bg-canvas" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
              <Reveal from="left" className="p-[clamp(26px,3.5vw,48px)] bg-surface flex items-center order-2">
                <div className="w-full border border-hairline bg-canvas p-5 overflow-hidden">
                  <div className="flex justify-between font-mono text-[10px] text-ink-faint mb-4">
                    <span>OUTCOMES / WK</span>
                    <span className="text-positive">▲ +18%</span>
                  </div>
                  <div className="flex items-end gap-2 h-[90px]">
                    {[
                      { h: '40%', c: colors.inkMuted, d: '0s' },
                      { h: '62%', c: colors.inkMuted, d: '.2s' },
                      { h: '50%', c: colors.inkMuted, d: '.4s' },
                      { h: '78%', c: colors.inkMuted, d: '.6s' },
                      { h: '100%', c: colors.signal, d: '.8s' },
                    ].map((b, i) => (
                      <div key={i} className="flex-1 origin-bottom" style={{ height: b.h, background: b.c, animation: 'growY 2.4s ease-in-out infinite alternate', animationDelay: b.d }} />
                    ))}
                  </div>
                </div>
              </Reveal>
              <Reveal from="right" className="p-[clamp(26px,3.5vw,48px)] border-l-[1.5px] border-ink flex flex-col justify-center order-1">
                <div className="font-mono text-[12px] tracking-[0.1em] text-signal mb-[14px]">04 · PERFORMANCE ANALYTICS</div>
                <h3 className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0 mb-3 leading-none" style={{ fontSize: 'clamp(22px,2.8vw,32px)' }}>
                  The numbers that matter, in one place
                </h3>
                <p className="m-0 text-[15px] leading-[1.6] text-ink-soft max-w-[44ch]">
                  Connect rate, sentiment trend, and conversions — one dashboard, so you know what’s working
                  and what to drop.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 04 PRODUCT PREVIEW ----------------------------------------------- */}
        <section className="pt-[clamp(56px,8vw,104px)]">
          <SectionHead title="See it work" index="04 / THE DASHBOARD" />
          <Reveal as="p" className="mt-2 mb-[36px] text-ink-muted text-[15px] max-w-[56ch]">
            Your whole operation — calls, sentiment, and outcomes — on one calm screen.
          </Reveal>
          <Reveal from="scale" className="border-hair border-ink bg-surface shadow-hard-xl" style={{ animation: 'floaty 6s ease-in-out infinite' }}>
            <div className="flex items-center justify-between px-[18px] py-[13px] border-b-[1.5px] border-ink font-mono text-[11.5px] tracking-[0.05em]">
              <span className="flex items-center gap-[9px]">
                <span className="w-[9px] h-[9px] bg-signal" />
                CALLAUG · DASHBOARD
              </span>
              <span className="text-ink-faint">THIS WEEK</span>
            </div>
            <div
              className="grid gap-[1px] bg-hairline border border-hairline m-[clamp(20px,3vw,32px)]"
              style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}
            >
              {[
                { to: 128, suf: '', c: colors.ink, l: 'CALLS' },
                { to: 34, suf: '%', c: colors.signal, l: 'CONNECT RATE' },
                { to: 12, suf: '', c: colors.positive, l: 'BOOKED' },
              ].map((s) => (
                <div key={s.l} className="bg-canvas p-5">
                  <CountUpText to={s.to} suffix={s.suf} className="xw font-display font-black block" style={{ fontSize: 40, lineHeight: 1, letterSpacing: '-.02em', color: s.c }} />
                  <div className="font-mono text-[11px] text-ink-faint mt-[10px]">{s.l}</div>
                </div>
              ))}
            </div>
            <div
              className="grid px-[clamp(20px,3vw,32px)] pb-[clamp(20px,3vw,32px)]"
              style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 'clamp(16px,2vw,24px)' }}
            >
              <div className="border border-hairline bg-canvas p-[18px]">
                <div className="font-mono text-[11px] text-ink-faint mb-[14px]">SENTIMENT TREND</div>
                <div className="flex items-end gap-[6px] h-[72px]">
                  {[
                    { h: '45%', c: colors.inkMuted },
                    { h: '60%', c: colors.inkMuted },
                    { h: '52%', c: colors.inkMuted },
                    { h: '74%', c: colors.positive },
                    { h: '92%', c: colors.positive },
                  ].map((b, i) => (
                    <div key={i} className="flex-1 origin-bottom" style={{ height: b.h, background: b.c, animation: 'growY 2.5s ease-in-out infinite alternate', animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </div>
              <div className="border border-hairline bg-canvas p-[18px]">
                <div className="font-mono text-[11px] text-ink-faint mb-[14px]">RECENT CALLS</div>
                <div className="flex flex-col gap-[10px] font-mono text-[12px]">
                  {[
                    { who: 'D. REYES · NORTHWIND', g: '▲', c: colors.positive },
                    { who: 'ACME CO', g: '■', c: colors.neutral },
                    { who: 'J. OSEI · MERIDIAN', g: '▲', c: colors.positive },
                  ].map((r) => (
                    <div key={r.who} className="flex justify-between items-center">
                      <span>{r.who}</span>
                      <span className="text-white px-2 py-[2px]" style={{ background: r.c }}>{r.g}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* 05 BUILT FOR BOTH SIDES ------------------------------------------ */}
        <section className="pt-[clamp(56px,8vw,104px)]">
          <SectionHead title="Built for both sides" index="05 / THE MARKETPLACE" />
          <div className="h-[36px]" />
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 'clamp(16px,2.5vw,28px)' }}>
            <Reveal from="left" className="border-hair border-ink bg-surface p-[clamp(28px,3.5vw,44px)] shadow-hard transition-transform duration-200 hover:-translate-y-1">
              <div className="font-mono text-[12px] tracking-[0.1em] text-signal mb-4">FOR CALLERS</div>
              <h3 className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0 mb-[18px] leading-none" style={{ fontSize: 'clamp(22px,2.6vw,30px)' }}>
                Prove your voice. Win the work.
              </h3>
              <div className="flex flex-col gap-3 mb-[26px]">
                {['A profile that shows your real track record', 'Generated scripts for every campaign', 'AI feedback that sharpens each call'].map((t) => (
                  <div key={t} className="flex gap-[11px] text-[15px] text-ink-deep">
                    <span className="text-positive">✓</span>
                    {t}
                  </div>
                ))}
              </div>
              <Button>Join as a caller</Button>
            </Reveal>
            <Reveal from="right" className="border-hair border-ink bg-ink text-canvas p-[clamp(28px,3.5vw,44px)] shadow-hard-signal transition-transform duration-200 hover:-translate-y-1">
              <div className="font-mono text-[12px] tracking-[0.1em] text-signal mb-4">FOR BUSINESSES</div>
              <h3 className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0 mb-[18px] leading-none text-canvas" style={{ fontSize: 'clamp(22px,2.6vw,30px)' }}>
                Hire proven callers. See every result.
              </h3>
              <div className="flex flex-col gap-3 mb-[26px]">
                {['Callers ranked by verified track record', 'Live sentiment and outcomes per campaign', 'Scale the scripts and voices that convert'].map((t) => (
                  <div key={t} className="flex gap-[11px] text-[15px] text-ondark-subtle">
                    <span className="text-signal">✓</span>
                    {t}
                  </div>
                ))}
              </div>
              <button className="font-body font-bold text-[15px] text-ink bg-canvas border-hair border-canvas rounded-control px-[22px] py-3 cursor-pointer transition-[background-color,color,border-color] duration-150 hover:bg-signal hover:border-signal hover:text-white">
                Post a campaign
              </button>
            </Reveal>
          </div>
        </section>

        {/* 09 LIVE SENTIMENT DEMO ------------------------------------------- */}
        <section className="pt-[clamp(56px,8vw,104px)]">
          <SectionHead title="Try the AI" index="★ LIVE DEMO" signal />
          <Reveal as="p" className="mt-2 mb-[30px] text-ink-muted text-[15px] max-w-[56ch]">
            Pick a line a prospect might say, then watch CallAug read the room — right here on the page.
          </Reveal>
          <Reveal>
            <LiveSentimentDemo />
          </Reveal>
        </section>

        {/* 10 TESTIMONIALS -------------------------------------------------- */}
        <section className="pt-[clamp(56px,8vw,104px)]">
          <SectionHead title="From the floor" index="06 / TESTIMONIALS" />
          <div className="h-[36px]" />
          <div className="grid gap-[1px] bg-ink border-hair border-ink" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
            {[
              { quote: 'I finally have proof of what I’m worth. My connect rate is up and clients can see it.', initials: 'MO', bg: colors.signal, fg: '#fff', name: 'MARCUS O.', role: 'SOLO COLD CALLER', delay: 0 },
              { quote: 'We staffed a campaign in a day and watched sentiment climb all week. Nothing else comes close.', initials: 'PA', bg: colors.ink, fg: colors.canvas, name: 'PRIYA A.', role: 'AGENCY OWNER, 6 CALLERS', delay: 0.08 },
              { quote: 'The summaries alone save me an hour a day. The sentiment read is scary accurate.', initials: 'JL', bg: colors.positive, fg: '#fff', name: 'JEN L.', role: 'FRACTIONAL SDR', delay: 0.16 },
            ].map((t) => (
              <Reveal key={t.name} delay={t.delay} className="bg-surface p-[clamp(26px,3vw,36px)] flex flex-col">
                <p className="font-serif italic text-[22px] leading-[1.3] text-ink m-0 mb-6 flex-1">“{t.quote}”</p>
                <div className="flex items-center gap-3">
                  <span className="w-[40px] h-[40px] inline-flex items-center justify-center font-mono font-bold shrink-0" style={{ background: t.bg, color: t.fg }}>
                    {t.initials}
                  </span>
                  <div className="font-mono text-[12px] leading-[1.5]">
                    <div className="text-ink font-medium">{t.name}</div>
                    <div className="text-ink-faint">{t.role}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 11 PRICING ------------------------------------------------------- */}
        <section className="pt-[clamp(56px,8vw,104px)]">
          <SectionHead title="Simple pricing" index="07 / PLANS" />
          <Reveal className="flex items-center gap-4 my-[18px] mb-8 flex-wrap">
            <span className="text-[14px] text-ink-muted">Callers always free. Businesses:</span>
            <div className="inline-flex border-hair border-ink rounded-control overflow-hidden">
              {[
                { on: !annual, label: 'MONTHLY', fn: () => setAnnual(false) },
                { on: annual, label: 'ANNUAL −20%', fn: () => setAnnual(true) },
              ].map((b) => (
                <button
                  key={b.label}
                  onClick={b.fn}
                  className="font-mono text-[12px] font-medium tracking-[0.05em] px-4 py-[9px] border-0 cursor-pointer transition-[background-color,color] duration-150"
                  style={b.on ? { background: colors.ink, color: colors.canvas } : { background: 'transparent', color: colors.inkMuted }}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </Reveal>
          <div className="grid gap-[1px] bg-ink border-hair border-ink" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
            {/* Free */}
            <Reveal from="left" className="bg-surface p-[clamp(26px,3vw,36px)]">
              <div className="font-mono text-[12px] tracking-[0.1em] text-ink-faint mb-[18px]">FREE · FOR CALLERS</div>
              <div className="xw font-display font-black text-[52px] leading-none tracking-[-0.02em]">£0</div>
              <div className="font-mono text-[11px] text-ink-faint mt-2">FOREVER</div>
              <div className="h-px bg-hairline my-[22px]" />
              <div className="flex flex-col gap-[10px] text-[14px] text-ink-deep">
                {['Profile & applications', 'Call logging & AI insight', 'Generated scripts'].map((t) => (
                  <div key={t} className="flex gap-[10px]"><span className="text-positive">✓</span>{t}</div>
                ))}
              </div>
            </Reveal>
            {/* Pro (dark, popular) */}
            <Reveal from="scale" className="bg-ink text-canvas p-[clamp(26px,3vw,36px)] relative">
              <span className="absolute right-4 -top-[1.5px] bg-signal text-white font-mono text-[10px] tracking-[0.1em] px-[10px] py-[5px]">POPULAR</span>
              <div className="font-mono text-[12px] tracking-[0.1em] text-signal mb-[18px]">PRO · SMALL TEAMS</div>
              <div className="flex items-baseline gap-1">
                <span className="xw font-display font-black text-[52px] leading-none tracking-[-0.02em]">£{annual ? '23' : '29'}</span>
                <span className="font-mono text-[13px] text-ondark-muted">/mo</span>
              </div>
              <div className="font-mono text-[11px] text-ink-faint mt-2">{annual ? 'PER SEAT · BILLED ANNUALLY' : 'PER SEAT · BILLED MONTHLY'}</div>
              <div className="h-px my-[22px]" style={{ background: colors.onDarkHairline }} />
              <div className="flex flex-col gap-[10px] text-[14px] text-ondark-subtle">
                {['Up to 3 live campaigns', 'Full analytics & sentiment', 'Priority caller matching'].map((t) => (
                  <div key={t} className="flex gap-[10px]"><span className="text-signal">✓</span>{t}</div>
                ))}
              </div>
            </Reveal>
            {/* Agency */}
            <Reveal from="right" className="bg-surface p-[clamp(26px,3vw,36px)]">
              <div className="font-mono text-[12px] tracking-[0.1em] text-ink-faint mb-[18px]">AGENCY · AT SCALE</div>
              <div className="flex items-baseline gap-1">
                <span className="xw font-display font-black text-[52px] leading-none tracking-[-0.02em]">£{annual ? '79' : '99'}</span>
                <span className="font-mono text-[13px] text-ink-faint">/mo</span>
              </div>
              <div className="font-mono text-[11px] text-ink-faint mt-2">{annual ? 'PER SEAT · BILLED ANNUALLY' : 'PER SEAT · BILLED MONTHLY'}</div>
              <div className="h-px bg-hairline my-[22px]" />
              <div className="flex flex-col gap-[10px] text-[14px] text-ink-deep">
                {['Unlimited campaigns', 'Team roles & seats', 'API & exports'].map((t) => (
                  <div key={t} className="flex gap-[10px]"><span className="text-positive">✓</span>{t}</div>
                ))}
              </div>
            </Reveal>
          </div>
          <Reveal className="text-center mt-7">
            <a className="font-body font-bold text-[15px] pb-[3px] cursor-pointer" style={{ borderBottom: `2px solid ${colors.signal}` }}>
              See full pricing →
            </a>
          </Reveal>
        </section>

        {/* 12 FAQ ----------------------------------------------------------- */}
        <section className="pt-[clamp(56px,8vw,104px)]">
          <SectionHead title="Questions" index="08 / FAQ" />
          <div className="h-8" />
          <Reveal className="border-hair border-ink bg-surface">
            {faqs.map((item, i) => {
              const open = faq === i
              return (
                <div key={item.q} className={i < faqs.length - 1 ? 'border-b-[1.5px] border-ink' : ''}>
                  <button
                    onClick={() => setFaq(open ? null : i)}
                    className="w-full text-left bg-transparent border-0 px-6 py-5 cursor-pointer flex justify-between gap-4 items-center font-body font-bold text-[16px] text-ink"
                  >
                    <span>{item.q}</span>
                    <span className="text-signal font-mono text-[18px] shrink-0">{open ? '−' : '+'}</span>
                  </button>
                  {open && (
                    <div
                      className="px-6 pb-[22px] text-[15px] leading-[1.6] text-ink-soft max-w-[70ch]"
                      style={{ animation: 'floatIn .35s ease both' }}
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              )
            })}
          </Reveal>
        </section>
      </main>

      {/* 13 FINAL CTA ------------------------------------------------------- */}
      <Reveal
        as="section"
        className="bg-ink text-canvas mt-[clamp(56px,8vw,104px)] relative overflow-hidden"
        style={{ padding: 'clamp(56px,9vw,116px) clamp(20px,5vw,56px)' }}
      >
        <div
          className="absolute top-0 bottom-0 w-[40%] pointer-events-none"
          style={{ background: 'linear-gradient(90deg,transparent,rgba(240,64,15,.12),transparent)', animation: 'sweep 5s ease-in-out infinite' }}
        />
        <div className="max-w-shell mx-auto text-center relative">
          <div className="font-mono text-[12px] tracking-[0.14em] text-signal mb-[22px]">START TODAY</div>
          <h2 className="xw font-display font-black uppercase tracking-[-0.02em] m-0 mx-auto max-w-[16ch]" style={{ fontSize: 'clamp(34px,6.5vw,80px)', lineHeight: 0.94 }}>
            Pick up the phone with an edge<span style={{ color: colors.signal }}>.</span>
          </h2>
          <div className="flex flex-wrap gap-3 justify-center mt-9">
            <Button size="lg">Join as a caller</Button>
            <button className="font-body font-bold text-[16px] text-canvas bg-transparent rounded-control px-7 py-[14px] cursor-pointer transition-[background-color,color,border-color,transform] duration-150 hover:bg-canvas hover:text-ink hover:-translate-y-0.5" style={{ border: `1.5px solid ${colors.onDarkSubtle}` }}>
              Post a campaign
            </button>
          </div>
          <div className="font-mono text-[12px] text-ink-faint mt-[22px]">NO CARD REQUIRED · CANCEL ANYTIME</div>
        </div>
      </Reveal>

      {/* 14 FOOTER ---------------------------------------------------------- */}
      <footer className="bg-canvas" style={{ padding: 'clamp(40px,5vw,64px) clamp(20px,5vw,56px)' }}>
        <div className="max-w-shell mx-auto">
          <div className="grid gap-6 border-t-[1.5px] border-ink pt-8" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))' }}>
            <div className="min-w-[200px]">
              <div className="mb-[14px]">
                <BrandMark size={24} inset={8} wordSize={18} />
              </div>
              <div className="font-serif italic text-[19px] text-ink-muted max-w-[26ch] leading-[1.2]">
                Made for people who live on the phone.
              </div>
            </div>
            {[
              { h: 'PRODUCT', links: ['Features', 'Pricing', 'How it works'] },
              { h: 'FOR CALLERS', links: ['Join', 'Find campaigns', 'Guides'] },
              { h: 'FOR BUSINESSES', links: ['Post a campaign', 'Hire callers', 'Analytics'] },
              { h: 'COMPANY', links: ['About', 'Careers', 'Contact'] },
              { h: 'LEGAL', links: ['Privacy', 'Terms'] },
            ].map((col) => (
              <div key={col.h} className="font-mono text-[13px] leading-[2] text-ink-muted">
                <div className="text-ink font-medium mb-[6px]">{col.h}</div>
                {col.links.map((l) => (
                  <div key={l}>
                    <a className="cursor-pointer">{l}</a>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="font-mono text-[11px] text-ink-faint mt-9 flex justify-between flex-wrap gap-[10px] items-center">
            <span>© 2026 CALLAUG · MADE FOR THE DIAL</span>
            <span className="flex gap-[14px]">
              <a className="cursor-pointer">X</a>
              <a className="cursor-pointer">IN</a>
              <a className="cursor-pointer">YT</a>
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
