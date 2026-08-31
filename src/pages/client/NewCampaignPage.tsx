import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { colors } from '@/lib/tokens'
import { useAuth } from '@/auth/AuthProvider'
import { useToast } from '@/components/ui'
import { PageContainer, PageHeader } from '@/components/PageHeader'
import { useClientProfile } from '@/features/profiles/api'
import { CampaignStatusBadge } from '@/components/ui'
import { useCreateCampaign, type CampaignStatus, type ScriptTone } from '@/features/campaigns/api'

const fieldCls =
  'w-full text-[15px] text-ink bg-surface border-hair border-ink rounded-control px-[13px] py-[11px] ' +
  'outline-none transition-[box-shadow,background-color] duration-150 focus:bg-white focus:shadow-focus-input placeholder:text-ink-faint'
const areaCls = fieldCls + ' leading-[1.55] resize-y font-body'

const TONES: { label: string; value: ScriptTone }[] = [
  { label: 'Professional', value: 'professional' },
  { label: 'Friendly', value: 'friendly' },
  { label: 'Consultative', value: 'consultative' },
]
const STATUSES: { label: string; value: CampaignStatus }[] = [
  { label: 'Open', value: 'open' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Closed', value: 'closed' },
]

const seg = (active: boolean) =>
  active
    ? { background: colors.ink, color: colors.canvas }
    : { background: 'transparent', color: colors.inkMuted }

function Label({ children, className = '' }: { children: string; className?: string }) {
  return <label className={`block text-[13px] font-semibold mb-[7px] ${className}`}>{children}</label>
}

export function NewCampaignPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { data: company, isLoading } = useClientProfile(session!.user.id)
  const clientProfileId = company?.id
  const create = useCreateCampaign(clientProfileId ?? '')

  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [product, setProduct] = useState('')
  const [audience, setAudience] = useState('')
  const [tone, setTone] = useState<ScriptTone>('professional')
  const [budget, setBudget] = useState('')
  const [status, setStatus] = useState<CampaignStatus>('open')

  const onPublish = async () => {
    if (!clientProfileId) return
    if (!title.trim()) {
      toast('Give your campaign a title first', 'suspend')
      return
    }
    try {
      await create.mutateAsync({
        title: title.trim(),
        description: desc.trim() || null,
        product_summary: product.trim() || null,
        target_audience: audience.trim() || null,
        script_tone: tone,
        budget: budget.trim() ? parseFloat(budget) || null : null,
        status,
      })
      toast('Campaign published', 'save')
      navigate('/client/campaigns')
    } catch {
      toast('Couldn’t publish — try again', 'suspend')
    }
  }

  if (isLoading) return null

  // A client must have a company profile before posting (campaign.client_id).
  if (!clientProfileId) {
    return (
      <PageContainer>
        <PageHeader title="New campaign" eyebrow="POST IN MINUTES" />
        <div className="border-hair border-ink bg-surface p-8 max-w-[560px]">
          <div className="font-bold text-[16px] mb-2">Finish your company profile first</div>
          <p className="text-[14.5px] text-ink-muted leading-[1.55] mb-4">
            Campaigns are posted under your company. Add your company details, then come back to post.
          </p>
          <Link
            to="/client/company"
            className="inline-block font-body font-bold text-[14px] text-white bg-signal border-hair border-signal rounded-control px-[18px] py-[10px] hover:bg-signal-press hover:border-signal-press"
          >
            Go to company profile
          </Link>
        </div>
      </PageContainer>
    )
  }

  const budgetDisp = budget.trim() ? `£${Number(budget).toLocaleString('en-US')}` : '£—'
  const companyName = (company?.company_name || 'Your company').toUpperCase()

  return (
    <PageContainer>
      <PageHeader title="New campaign" eyebrow="POST IN MINUTES" />

      <div className="grid gap-[clamp(24px,3vw,44px)]" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))' }}>
        {/* form */}
        <div style={{ animation: 'floatIn .55s ease both', animationDelay: '.05s' }}>
          <Label>Title</Label>
          <input className={fieldCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="SaaS demo booking" />

          <Label className="!mt-4">Description</Label>
          <textarea className={areaCls} style={{ minHeight: 80 }} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What are callers doing, and for whom?" />

          {/* AI-feed callout */}
          <div className="border-hair border-ink flex gap-[11px] items-start my-[18px] px-4 py-[14px]" style={{ background: colors.signalTint }}>
            <span className="text-signal shrink-0">✦</span>
            <span className="text-[13px] leading-[1.5]" style={{ color: '#8A2A0E' }}>
              These two fields feed the <strong>AI script generator</strong> — the more specific, the sharper the
              scripts your callers get.
            </span>
          </div>

          <Label>Product summary</Label>
          <textarea className={areaCls} style={{ minHeight: 66 }} value={product} onChange={(e) => setProduct(e.target.value)} placeholder="What you sell, in a sentence or two." />

          <Label className="!mt-4">Target audience</Label>
          <textarea className={areaCls} style={{ minHeight: 66 }} value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="Who should callers reach?" />

          <Label className="!mt-4">Script tone</Label>
          <div className="inline-flex border-hair border-ink rounded-control overflow-hidden">
            {TONES.map((t) => (
              <button
                key={t.value}
                onClick={() => setTone(t.value)}
                className="font-mono text-[12px] font-medium tracking-[0.04em] px-[15px] py-[9px] border-0 cursor-pointer transition-[background-color,color] duration-150 whitespace-nowrap"
                style={seg(tone === t.value)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-[14px] mt-4">
            <div>
              <Label>Budget (£)</Label>
              <input className={fieldCls} value={budget} onChange={(e) => setBudget(e.target.value.replace(/[^\d.]/g, ''))} inputMode="numeric" placeholder="2400" />
            </div>
            <div>
              <Label>Status</Label>
              <select value={status} onChange={(e) => setStatus(e.target.value as CampaignStatus)} className={`${fieldCls} cursor-pointer`}>
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-[26px]">
            <button
              onClick={onPublish}
              disabled={create.isPending}
              className="font-body font-bold text-[15px] text-white bg-signal border-hair border-signal rounded-control px-6 py-3 cursor-pointer transition-[background-color,transform] duration-150 hover:bg-signal-press hover:border-signal-press hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70"
            >
              {create.isPending ? 'Publishing…' : 'Publish campaign'}
            </button>
          </div>
        </div>

        {/* live preview */}
        <div style={{ animation: 'floatIn .55s ease both', animationDelay: '.12s' }}>
          <div className="font-mono text-[11px] tracking-[0.1em] text-ink-faint mb-[18px]">LIVE CARD PREVIEW</div>
          <div className="border-hair border-ink bg-surface shadow-hard p-6 flex flex-col">
            <div className="flex justify-between items-start gap-3 mb-3">
              <CampaignStatusBadge status={status} />
              <span className="xw font-display font-extrabold text-[18px] text-signal whitespace-nowrap">{budgetDisp}</span>
            </div>
            <div className="xw font-display font-extrabold text-[22px] uppercase tracking-[-0.01em] leading-[1.05] mb-[5px]">
              {title.trim() || 'Campaign title'}
            </div>
            <div className="font-mono text-[12px] text-ink-faint mb-[14px]">
              {companyName} · <span className="uppercase">{tone}</span>
            </div>
            <div className="text-[14px] leading-[1.55] text-ink-soft">
              {desc.trim() ? (
                desc
              ) : (
                <span className="italic" style={{ color: '#B0A996' }}>
                  Your description appears here as callers browse.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
