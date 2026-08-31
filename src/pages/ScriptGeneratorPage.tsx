import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { colors } from '@/lib/tokens'
import { useAuth } from '@/auth/AuthProvider'
import { useToast } from '@/components/ui'
import { LoadingScreen } from '@/auth/guards'
import { PageContainer, PageHeader } from '@/components/PageHeader'
import { useCallerProfile, useClientProfile } from '@/features/profiles/api'
import { useCampaign, useMyApplications, useMyCampaigns } from '@/features/campaigns/api'
import { aiService, type GeneratedScript } from '@/features/ai/service'
import { useCampaignScripts, useSaveScript } from '@/features/scripts/api'

type Phase = 'idle' | 'loading' | 'done' | 'error'

const toneLabel: Record<string, string> = {
  professional: 'PROFESSIONAL',
  friendly: 'FRIENDLY',
  consultative: 'CONSULTATIVE',
}

export function ScriptGeneratorPage() {
  const { session, profile } = useAuth()
  const role = profile?.role ?? 'caller'
  const { toast } = useToast()
  const [params, setParams] = useSearchParams()

  const { data: clientProfile } = useClientProfile(role === 'client' ? session!.user.id : undefined)
  const { data: callerProfile } = useCallerProfile(role === 'caller' ? session!.user.id : undefined)
  const { data: myCampaigns } = useMyCampaigns(role === 'client' ? clientProfile?.id : undefined)
  const { data: myApps } = useMyApplications(role === 'caller' ? callerProfile?.id : undefined)

  // The campaigns this user may generate scripts for.
  const options = useMemo(() => {
    if (role === 'client') return (myCampaigns ?? []).map((c) => ({ id: c.id, title: c.title }))
    return (myApps ?? [])
      .filter((a) => a.status === 'accepted' && a.campaign)
      .map((a) => ({ id: a.campaign!.id, title: a.campaign!.title }))
  }, [role, myCampaigns, myApps])

  const campaignId = params.get('campaign') ?? options[0]?.id
  const { data: campaign, isLoading: campaignLoading } = useCampaign(campaignId)
  const { data: savedScripts } = useCampaignScripts(campaignId)
  const save = useSaveScript()

  const [phase, setPhase] = useState<Phase>('idle')
  const [result, setResult] = useState<GeneratedScript | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  // Reset the working state whenever the selected campaign changes.
  useEffect(() => {
    setPhase('idle')
    setResult(null)
    setErrorMsg('')
  }, [campaignId])

  const generate = async () => {
    if (!campaign) return
    setPhase('loading')
    setErrorMsg('')
    try {
      const { script, model } = await aiService.generateScript({
        product_summary: campaign.product_summary,
        target_audience: campaign.target_audience,
        tone: campaign.script_tone,
      })
      setResult(script)
      setPhase('done')
      // Persist it. RLS enforces who may write (owner client / accepted caller).
      try {
        await save.mutateAsync({
          campaignId: campaign.id,
          callerId: role === 'caller' ? (callerProfile?.id ?? null) : null,
          script,
          model,
        })
        toast('Script generated & saved', 'save')
      } catch {
        toast('Script generated (couldn’t save)', 'suspend')
      }
    } catch (e) {
      setErrorMsg((e as Error).message || 'Something went wrong.')
      setPhase('error')
    }
  }

  if (campaignLoading && campaignId) return <LoadingScreen />

  if (options.length === 0) {
    return (
      <PageContainer narrow>
        <PageHeader title="Script generator" eyebrow="★ AI SCRIPT" signal />
        <div className="border-hair border-ink bg-surface p-8 text-[14.5px] text-ink-muted">
          {role === 'client'
            ? 'Post a campaign first — then generate a calling script from its product summary and target audience.'
            : 'Once you’re accepted on a campaign, you can generate a calling script for it here.'}
        </div>
      </PageContainer>
    )
  }

  // Show the latest saved script when we haven't generated a fresh one this session.
  const shown = result ?? savedScripts?.[0]?.script ?? null
  const savedCount = savedScripts?.length ?? 0

  const selector =
    options.length > 1 ? (
      <div>
        <div className="font-mono text-[10px] tracking-[0.08em] text-ink-faint mb-[6px]">CAMPAIGN</div>
        <select
          aria-label="Select campaign"
          value={campaignId}
          onChange={(e) => setParams({ campaign: e.target.value })}
          className="font-mono text-[13px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] cursor-pointer"
        >
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.title}
            </option>
          ))}
        </select>
      </div>
    ) : undefined

  return (
    <PageContainer narrow>
      <PageHeader title="Script generator" subtitle={campaign?.title?.toUpperCase()} signal right={selector} />

      {/* AI inputs — the fields that feed the generator */}
      <div className="border-hair border-ink bg-surface shadow-hard mb-6">
        <div className="px-6 py-4 border-b-[1.5px] border-ink flex items-center justify-between gap-3 flex-wrap">
          <span className="font-mono text-[11px] tracking-[0.1em] text-ink-faint">✦ SOURCE INPUTS</span>
          <span className="font-mono text-[11px] text-ink-faint">
            TONE · <span className="text-signal">{toneLabel[campaign?.script_tone ?? 'professional']}</span>
          </span>
        </div>
        <div className="p-6 grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))' }}>
          <div>
            <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint mb-2">PRODUCT SUMMARY</div>
            <p className="m-0 text-[14.5px] leading-[1.55] text-ink-deep">
              {campaign?.product_summary || <span className="italic text-ink-faint">Not provided on the campaign.</span>}
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint mb-2">TARGET AUDIENCE</div>
            <p className="m-0 text-[14.5px] leading-[1.55] text-ink-deep">
              {campaign?.target_audience || <span className="italic text-ink-faint">Not provided on the campaign.</span>}
            </p>
          </div>
        </div>
        <div className="px-6 pb-6 flex items-center gap-4 flex-wrap">
          <button
            onClick={generate}
            disabled={phase === 'loading'}
            className="font-body font-bold text-[15px] text-white bg-signal border-hair border-signal rounded-control px-6 py-3 cursor-pointer transition-[background-color,transform] duration-150 hover:bg-signal-press hover:border-signal-press hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:hover:translate-y-0"
          >
            {phase === 'loading' ? 'Generating…' : shown ? '✦ Regenerate script' : '✦ Generate script'}
          </button>
          {savedCount > 0 && (
            <span className="font-mono text-[11px] text-ink-faint">
              {savedCount} SAVED VERSION{savedCount === 1 ? '' : 'S'}
            </span>
          )}
        </div>
      </div>

      {/* Output */}
      {phase === 'loading' && <GeneratingState />}
      {phase === 'error' && <ErrorPanel message={errorMsg} onRetry={generate} />}
      {phase !== 'loading' && phase !== 'error' && shown && <ScriptView script={shown} fresh={phase === 'done'} />}
    </PageContainer>
  )
}

/* -------------------------------------------------------------- sub-views */

function GeneratingState() {
  return (
    <div className="border-hair border-ink bg-surface shadow-hard p-6" style={{ animation: 'floatIn .4s ease both' }}>
      <div className="flex items-center gap-[10px] font-mono text-[13px] tracking-[0.06em] text-signal mb-5">
        <span className="w-[9px] h-[9px] bg-signal" style={{ animation: 'ripple 1.1s ease-out infinite' }} />
        WRITING YOUR SCRIPT
        <span style={{ animation: 'blink 1s step-end infinite' }}>_</span>
      </div>
      {['40%', '92%', '84%', '64%', '78%'].map((w, i) => (
        <div key={i} className="shimmer mb-3" style={{ height: 12, width: w }} />
      ))}
    </div>
  )
}

function ErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="border-hair border-ink bg-surface shadow-hard px-7 py-10 text-center flex flex-col items-center gap-2" style={{ animation: 'floatIn .4s ease both' }}>
      <div className="w-[50px] h-[50px] flex items-center justify-center text-[22px] mb-2 bg-negative-tint border-hair border-negative text-negative">!</div>
      <div className="xw font-display font-extrabold text-[19px] uppercase tracking-[-0.01em]">Couldn’t generate the script</div>
      <div className="text-[14px] text-ink-muted max-w-[46ch] leading-[1.5]">
        {message} Your campaign details are safe — try again.
      </div>
      <button
        onClick={onRetry}
        className="mt-3 font-body font-bold text-[14px] text-ink bg-transparent border-hair border-ink rounded-control px-5 py-[11px] cursor-pointer transition-[background-color,color] duration-150 hover:bg-ink hover:text-canvas"
      >
        ↻ Try again
      </button>
    </div>
  )
}

function ScriptView({ script, fresh }: { script: GeneratedScript; fresh: boolean }) {
  // Stagger the sections in when freshly generated (the "intelligence appearing"
  // beat); render static when viewing a saved script.
  const anim = (delay: number) => (fresh ? { animation: `floatIn .5s ease both`, animationDelay: `${delay}s` } : undefined)
  return (
    <div className="border-hair border-ink bg-surface shadow-hard">
      <div className="px-6 py-4 border-b-[1.5px] border-ink flex items-center gap-3" style={anim(0)}>
        <span className="inline-flex items-center gap-2 font-mono text-[12px] font-medium text-white px-[13px] py-[6px]" style={{ background: colors.signal }}>
          ✦ GENERATED SCRIPT
        </span>
        {fresh && <span className="font-mono text-[11px] text-ink-faint">READY TO USE</span>}
      </div>
      <div className="p-6 flex flex-col gap-6">
        <Section label="OPENER" delay={0.08} anim={anim}>
          {script.opener}
        </Section>
        <Section label="VALUE PROPOSITION" delay={0.16} anim={anim}>
          {script.value_proposition}
        </Section>
        <div style={anim(0.24)}>
          <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint mb-3">OBJECTION HANDLING</div>
          <div className="flex flex-col gap-3">
            {script.objection_handling.map((o, i) => (
              <div key={i} className="border border-hairline bg-canvas p-4">
                <div className="flex gap-2 items-start mb-2">
                  <span className="text-negative font-mono shrink-0">✕</span>
                  <span className="text-[14px] font-semibold text-ink">{o.objection}</span>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-positive font-mono shrink-0">→</span>
                  <span className="text-[14px] leading-[1.55] text-ink-deep">{o.response}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <Section label="CLOSE" delay={0.32} anim={anim}>
          {script.close}
        </Section>
      </div>
    </div>
  )
}

function Section({
  label,
  children,
  delay,
  anim,
}: {
  label: string
  children: React.ReactNode
  delay: number
  anim: (d: number) => React.CSSProperties | undefined
}) {
  return (
    <div style={anim(delay)}>
      <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint mb-2">{label}</div>
      <p className="m-0 text-[15px] leading-[1.65] text-ink-deep">{children}</p>
    </div>
  )
}
