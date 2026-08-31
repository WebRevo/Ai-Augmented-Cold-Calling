import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { colors } from '@/lib/tokens'
import { useAuth } from '@/auth/AuthProvider'
import { ErrorState, useToast } from '@/components/ui'
import { Reveal } from '@/components/Reveal'
import { LoadingScreen } from '@/auth/guards'
import { PageContainer, PageHeader } from '@/components/PageHeader'
import { useCallerProfile } from '@/features/profiles/api'
import {
  useApplyToCampaign,
  useMyApplications,
  useOpenCampaigns,
  type BrowseCampaign,
} from '@/features/campaigns/api'

type Tab = 'open' | 'applied'

const budgetLabel = (b: number | null) => (b != null ? `£${Number(b).toLocaleString('en-US')}` : '£—')

const seg = (active: boolean) =>
  active
    ? { background: colors.ink, color: colors.canvas }
    : { background: 'transparent', color: colors.inkMuted }

export function BrowseCampaignsPage() {
  const { session } = useAuth()
  const { toast } = useToast()
  const { data: callerProfile } = useCallerProfile(session!.user.id)
  const { data: campaigns, isLoading, isError } = useOpenCampaigns()
  const { data: myApps } = useMyApplications(callerProfile?.id)

  const [tab, setTab] = useState<Tab>('open')
  const [tone, setTone] = useState('all')
  const [budget, setBudget] = useState('all')
  const [kw, setKw] = useState('')
  const [applyFor, setApplyFor] = useState<BrowseCampaign | null>(null)

  const appliedStatus = useMemo(() => {
    const m = new Map<string, string>()
    for (const a of myApps ?? []) if (a.campaign) m.set(a.campaign.id, a.status)
    return m
  }, [myApps])

  const filtered = useMemo(() => {
    const k = kw.trim().toLowerCase()
    return (campaigns ?? []).filter((c) => {
      if (tone !== 'all' && c.script_tone !== tone) return false
      const b = c.budget ?? 0
      if (budget === 'low' && b >= 1000) return false
      if (budget === 'mid' && (b < 1000 || b > 3000)) return false
      if (budget === 'high' && b < 3000) return false
      if (k && !(c.title.toLowerCase().includes(k) || (c.company_name ?? '').toLowerCase().includes(k)))
        return false
      return true
    })
  }, [campaigns, tone, budget, kw])

  const clearFilters = () => {
    setTone('all')
    setBudget('all')
    setKw('')
  }

  const tabToggle = (
    <div className="inline-flex border-hair border-ink rounded-control overflow-hidden">
      {(['open', 'applied'] as const).map((t) => (
        <button
          key={t}
          onClick={() => setTab(t)}
          className="font-mono text-[12px] font-medium tracking-[0.04em] px-[15px] py-[9px] border-0 cursor-pointer transition-[background-color,color] duration-150"
          style={seg(tab === t)}
        >
          {t === 'open' ? 'OPEN' : 'MY APPLICATIONS'}
        </button>
      ))}
    </div>
  )

  if (isLoading) return <LoadingScreen />
  if (isError)
    return (
      <PageContainer>
        <PageHeader title="Open campaigns" eyebrow="CALLER" />
        <ErrorState title="Couldn’t load campaigns" description="Something went wrong reaching the database. Refresh to try again." />
      </PageContainer>
    )

  return (
    <PageContainer>
      <PageHeader
        title={tab === 'open' ? 'Open campaigns' : 'My applications'}
        subtitle={tab === 'open' ? `${filtered.length} MATCHING` : `${(myApps ?? []).length} TOTAL`}
        right={tabToggle}
      />

      {tab === 'open' ? (
        <>
          {/* filter bar */}
          <div className="flex flex-wrap gap-3 items-end mb-[26px]" style={{ animation: 'floatIn .5s ease both', animationDelay: '.05s' }}>
            <Filter label="TONE">
              <select value={tone} onChange={(e) => setTone(e.target.value)} className="font-mono text-[13px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] cursor-pointer">
                <option value="all">All tones</option>
                <option value="professional">Professional</option>
                <option value="friendly">Friendly</option>
                <option value="consultative">Consultative</option>
              </select>
            </Filter>
            <Filter label="BUDGET">
              <select value={budget} onChange={(e) => setBudget(e.target.value)} className="font-mono text-[13px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] cursor-pointer">
                <option value="all">Any budget</option>
                <option value="low">Under £1k</option>
                <option value="mid">£1k–3k</option>
                <option value="high">£3k+</option>
              </select>
            </Filter>
            <Filter label="KEYWORD" grow>
              <input
                value={kw}
                onChange={(e) => setKw(e.target.value)}
                placeholder="Search title or company…"
                className="w-full text-[14px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] outline-none focus:bg-white focus:shadow-focus-input transition-[box-shadow,background-color] duration-150 placeholder:text-ink-faint"
              />
            </Filter>
          </div>

          {filtered.length === 0 ? (
            <div className="border-[1.5px] border-dashed border-ink bg-surface px-7 py-16 text-center flex flex-col items-center gap-2" style={{ animation: 'floatIn .4s ease both' }}>
              <div className="w-[52px] h-[52px] bg-canvas border-hair border-ink flex items-center justify-center text-[22px] text-signal mb-2">⌕</div>
              <div className="xw font-display font-extrabold text-[20px] uppercase">No campaigns match</div>
              <div className="text-[14px] text-ink-muted max-w-[36ch] leading-[1.5]">
                {(campaigns ?? []).length === 0
                  ? 'No open campaigns yet. Check back soon as businesses post work.'
                  : 'Nothing fits those filters right now. Widen your filters to see more open work.'}
              </div>
              {(campaigns ?? []).length > 0 && (
                <button onClick={clearFilters} className="mt-3 font-body font-bold text-[14px] text-ink bg-transparent border-hair border-ink rounded-control px-5 py-[11px] cursor-pointer transition-[background-color,color] duration-150 hover:bg-ink hover:text-canvas">
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-[1px] bg-ink border-hair border-ink" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))' }}>
              {filtered.map((c, i) => {
                const applied = appliedStatus.get(c.id)
                return (
                  <Reveal
                    key={c.id}
                    delay={Math.min(i * 0.05, 0.4)}
                    className="group bg-surface p-6 flex flex-col transition-[background-color,transform] duration-200 hover:-translate-y-[3px]"
                    style={{ ['--tw-bg-opacity' as string]: '1' }}
                  >
                    <div className="flex justify-between items-start gap-3 mb-3">
                      <span className="font-mono text-[11px] text-ink border border-ink px-2 py-[3px] uppercase">{c.script_tone}</span>
                      <span className="xw font-display font-extrabold text-[18px] text-signal whitespace-nowrap">{budgetLabel(c.budget)}</span>
                    </div>
                    <div className="xw font-display font-extrabold text-[20px] uppercase tracking-[-0.01em] leading-[1.05] mb-[5px]">{c.title}</div>
                    <div className="font-mono text-[12px] text-ink-faint mb-[14px]">{(c.company_name ?? 'A company').toUpperCase()}</div>
                    <div className="text-[14px] leading-[1.55] text-ink-soft flex-1 mb-5">
                      {c.description || <span className="italic text-ink-faint">No description provided.</span>}
                    </div>
                    <button
                      onClick={() => setApplyFor(c)}
                      className="self-start font-body font-bold text-[14px] rounded-control px-[18px] py-[10px] cursor-pointer transition-[background-color,color,border-color] duration-150 border-hair"
                      style={
                        applied
                          ? { color: colors.positive, borderColor: colors.positive, background: 'transparent' }
                          : { color: colors.ink, borderColor: colors.ink, background: 'transparent' }
                      }
                    >
                      {applied ? `✓ ${applied.toUpperCase()}` : 'View & apply →'}
                    </button>
                  </Reveal>
                )
              })}
            </div>
          )}
        </>
      ) : (
        <MyApplicationsList apps={myApps ?? []} />
      )}

      <AnimatePresence>
        {applyFor && (
          <ApplyModal
            campaign={applyFor}
            alreadyApplied={appliedStatus.get(applyFor.id) ?? null}
            callerProfileId={callerProfile?.id ?? null}
            onClose={() => setApplyFor(null)}
            onApplied={(dup) => {
              setApplyFor(null)
              toast(dup ? 'You’ve already applied to this campaign' : 'Application sent', dup ? 'suspend' : 'save')
            }}
          />
        )}
      </AnimatePresence>
    </PageContainer>
  )
}

function Filter({ label, grow = false, children }: { label: string; grow?: boolean; children: React.ReactNode }) {
  // A wrapping <label> associates the caption with the control inside it, so
  // screen readers announce the filter by name.
  return (
    <label className={`block ${grow ? 'flex-1 min-w-[180px]' : ''}`}>
      <span className="block font-mono text-[10px] tracking-[0.08em] text-ink-faint mb-[6px]">{label}</span>
      {children}
    </label>
  )
}

function MyApplicationsList({ apps }: { apps: import('@/features/campaigns/api').MyApplication[] }) {
  const navigate = useNavigate()
  if (apps.length === 0) {
    return (
      <div className="border-[1.5px] border-dashed border-ink bg-surface px-7 py-16 text-center flex flex-col items-center gap-2" style={{ animation: 'floatIn .4s ease both' }}>
        <div className="w-[52px] h-[52px] bg-signal text-white flex items-center justify-center text-[22px] mb-2">✦</div>
        <div className="xw font-display font-extrabold text-[20px] uppercase">No applications yet</div>
        <div className="text-[14px] text-ink-muted max-w-[36ch] leading-[1.5]">Browse open campaigns and apply — your applications and their status show here.</div>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-[1px] bg-ink border-hair border-ink">
      {apps.map((a) => (
        <div key={a.id} className="bg-surface p-[22px] flex justify-between items-center gap-4 flex-wrap">
          <div>
            <div className="xw font-display font-extrabold text-[18px] uppercase tracking-[-0.01em]">{a.campaign?.title ?? 'Campaign'}</div>
            <div className="font-mono text-[12px] text-ink-faint mt-1">{(a.campaign?.company_name ?? 'A company').toUpperCase()}</div>
            {a.status === 'accepted' && (
              <div className="text-[13px] text-positive mt-2">You’re accepted — call logging opens in M5.</div>
            )}
          </div>
          <div className="flex items-center gap-3">
            {a.status === 'accepted' && a.campaign && (
              <button
                onClick={() => navigate(`/caller/script?campaign=${a.campaign!.id}`)}
                className="font-body font-bold text-[13px] text-ink bg-transparent border-hair border-ink rounded-control px-[14px] py-2 cursor-pointer transition-[background-color,color] duration-150 hover:bg-ink hover:text-canvas"
              >
                ✦ Generate script
              </button>
            )}
            <ApplicationStatusBadge status={a.status as 'pending' | 'accepted' | 'rejected'} />
          </div>
        </div>
      ))}
    </div>
  )
}

function ApplicationStatusBadge({ status }: { status: 'pending' | 'accepted' | 'rejected' }) {
  const map = {
    pending: { c: colors.neutral, bg: colors.neutralTint, label: 'PENDING' },
    accepted: { c: colors.positive, bg: colors.positiveTint, label: 'ACCEPTED' },
    rejected: { c: colors.inkMuted, bg: colors.skeletonBase, label: 'REJECTED' },
  }
  const m = map[status]
  return (
    <span className="font-mono text-[11px] font-medium tracking-[0.04em] px-[11px] py-[5px]" style={{ color: m.c, background: m.bg, border: `1px solid ${m.c}` }}>
      {m.label}
    </span>
  )
}

function ApplyModal({
  campaign,
  alreadyApplied,
  callerProfileId,
  onClose,
  onApplied,
}: {
  campaign: BrowseCampaign
  alreadyApplied: string | null
  callerProfileId: string | null
  onClose: () => void
  onApplied: (duplicate: boolean) => void
}) {
  const { toast } = useToast()
  const [note, setNote] = useState('')
  const apply = useApplyToCampaign(callerProfileId ?? '')

  const submit = async () => {
    if (!callerProfileId) return
    try {
      const res = await apply.mutateAsync({ campaignId: campaign.id, coverNote: note })
      onApplied(res.duplicate)
    } catch {
      toast('Couldn’t send your application — try again', 'suspend')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[70] flex items-center justify-center p-6 overflow-y-auto"
      style={{ background: 'rgba(23,20,16,.5)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] border-hair border-ink bg-surface shadow-hard-lg my-auto"
      >
        <div className="flex justify-between items-start gap-3 p-6 border-b-[1.5px] border-ink">
          <div>
            <span className="font-mono text-[11px] text-ink border border-ink px-2 py-[3px] uppercase">{campaign.script_tone}</span>
            <div className="xw font-display font-extrabold text-[24px] uppercase tracking-[-0.01em] leading-[1.05] mt-3">{campaign.title}</div>
            <div className="font-mono text-[12px] text-ink-faint mt-1">{(campaign.company_name ?? 'A company').toUpperCase()}</div>
          </div>
          <span className="xw font-display font-extrabold text-[20px] text-signal whitespace-nowrap">{budgetLabel(campaign.budget)}</span>
        </div>

        <div className="p-6">
          {campaign.description && <Detail label="ABOUT">{campaign.description}</Detail>}
          {campaign.product_summary && <Detail label="PRODUCT">{campaign.product_summary}</Detail>}
          {campaign.target_audience && <Detail label="TARGET AUDIENCE">{campaign.target_audience}</Detail>}

          {alreadyApplied ? (
            <div className="mt-4 border-hair border-positive bg-positive-tint px-4 py-3 text-[14px] text-positive">
              You’ve already applied to this campaign — status: <strong>{alreadyApplied}</strong>.
            </div>
          ) : !callerProfileId ? (
            <div className="mt-4 text-[14px] text-ink-muted">
              Complete your <Link to="/caller/profile" className="font-semibold">caller profile</Link> before applying.
            </div>
          ) : (
            <>
              <div className="font-mono text-[11px] tracking-[0.1em] text-ink-faint mt-5 mb-2">COVER NOTE</div>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="A line or two on why you’re a great fit…"
                className="w-full font-body text-[14.5px] leading-[1.55] bg-canvas border-hair border-ink rounded-control px-[13px] py-[11px] outline-none resize-y focus:bg-white focus:shadow-focus-input transition-[box-shadow,background-color] duration-150 placeholder:text-ink-faint"
                style={{ minHeight: 90 }}
              />
            </>
          )}
        </div>

        <div className="flex justify-end gap-3 px-6 pb-6">
          <button onClick={onClose} className="font-body font-bold text-[14px] text-ink bg-transparent border-hair border-ink rounded-control px-[18px] py-[10px] cursor-pointer transition-[background-color,color] duration-150 hover:bg-ink hover:text-canvas">
            {alreadyApplied ? 'Close' : 'Cancel'}
          </button>
          {!alreadyApplied && callerProfileId && (
            <button
              onClick={submit}
              disabled={apply.isPending}
              className="font-body font-bold text-[14px] text-white bg-signal border-hair border-signal rounded-control px-[18px] py-[10px] cursor-pointer transition-[background-color] duration-150 hover:bg-signal-press hover:border-signal-press disabled:opacity-70"
            >
              {apply.isPending ? 'Applying…' : 'Apply now'}
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint mb-[6px]">{label}</div>
      <p className="m-0 text-[14.5px] leading-[1.55] text-ink-deep">{children}</p>
    </div>
  )
}
