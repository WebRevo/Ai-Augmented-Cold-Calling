import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { CampaignStatusBadge, ErrorState, useToast } from '@/components/ui'
import { CountUpText } from '@/components/CountUpText'
import { LoadingScreen } from '@/auth/guards'
import { PageContainer, PageHeader } from '@/components/PageHeader'
import { useClientProfile } from '@/features/profiles/api'
import { useMyCampaigns, useUpdateCampaignStatus, type MyCampaign } from '@/features/campaigns/api'

export function MyCampaignsPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { data: company } = useClientProfile(session!.user.id)
  const { data: campaigns, isLoading, isError } = useMyCampaigns(company?.id)
  const setStatus = useUpdateCampaignStatus()

  if (isLoading) return <LoadingScreen />
  if (isError)
    return (
      <PageContainer>
        <PageHeader title="My campaigns" eyebrow="CLIENT" />
        <ErrorState title="Couldn’t load your campaigns" description="Something went wrong reaching the database. Refresh to try again." />
      </PageContainer>
    )

  const list = campaigns ?? []

  if (list.length === 0) {
    return (
      <PageContainer>
        <PageHeader title="My campaigns" eyebrow="CLIENT" />
        <div className="border-[1.5px] border-dashed border-ink bg-surface px-7 py-[72px] text-center flex flex-col items-center gap-2" style={{ animation: 'floatIn .4s ease both' }}>
          <div className="w-[56px] h-[56px] bg-signal text-white flex items-center justify-center text-[24px] mb-2">✦</div>
          <div className="xw font-display font-extrabold text-[22px] uppercase">No campaigns yet</div>
          <div className="text-[14.5px] text-ink-muted max-w-[38ch] leading-[1.5]">
            Post your first campaign and proven callers can start applying within the hour.
          </div>
          <button
            onClick={() => navigate('/client/new')}
            className="mt-[14px] font-body font-bold text-[14px] text-white bg-signal border-hair border-signal rounded-control px-[22px] py-3 cursor-pointer hover:bg-signal-press hover:border-signal-press"
          >
            Post your first campaign
          </button>
        </div>
      </PageContainer>
    )
  }

  const activeCount = list.filter((c) => c.status === 'open' || c.status === 'in_progress').length
  const totalApplicants = list.reduce((s, c) => s + c.applicant_count, 0)
  const callsLogged = list.reduce((s, c) => s + c.call_count, 0)

  const toggleStatus = async (c: MyCampaign) => {
    const next = c.status === 'closed' ? 'open' : 'closed'
    try {
      await setStatus.mutateAsync({ id: c.id, status: next })
      toast(next === 'closed' ? 'Campaign closed' : 'Campaign reopened', next === 'closed' ? 'suspend' : 'save')
    } catch {
      toast('Couldn’t update the campaign — try again', 'suspend')
    }
  }

  return (
    <PageContainer>
      <PageHeader title="My campaigns" eyebrow="CLIENT" />

      {/* summary */}
      <div className="grid gap-[1px] bg-ink border-hair border-ink mb-[26px]" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
        {[
          { to: activeCount, c: undefined, l: 'ACTIVE CAMPAIGNS' },
          { to: totalApplicants, c: '#F0400F', l: 'TOTAL APPLICANTS' },
          // Call volume is not a sentiment reading — keep it ink, not green.
          { to: callsLogged, c: undefined, l: 'CALLS LOGGED' },
        ].map((s) => (
          <div key={s.l} className="bg-surface p-6">
            <CountUpText to={s.to} className="xw font-display font-black block" style={{ fontSize: 44, lineHeight: 1, color: s.c }} />
            <div className="font-mono text-[11px] text-ink-faint mt-[10px]">{s.l}</div>
          </div>
        ))}
      </div>

      {/* cards */}
      <div className="grid gap-[1px] bg-ink border-hair border-ink" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))' }}>
        {list.map((c, i) => (
          <div
            key={c.id}
            className="bg-surface p-6 transition-transform duration-200 hover:-translate-y-[3px]"
            style={{ animation: 'floatIn .5s ease both', animationDelay: `${(i * 0.06).toFixed(2)}s` }}
          >
            <div className="flex justify-between items-start gap-3 mb-[14px]">
              <span className="xw font-display font-extrabold text-[20px] uppercase tracking-[-0.01em] leading-[1.05]">{c.title}</span>
              <CampaignStatusBadge status={c.status as 'open' | 'in_progress' | 'closed'} />
            </div>
            <div className="flex gap-6 mb-[18px]">
              <span>
                <span className="xw font-display font-black text-[22px]">{c.applicant_count}</span>
                <br />
                <span className="font-mono text-[12px] text-ink-faint">APPLICANTS</span>
              </span>
              <span>
                <span className="xw font-display font-black text-[22px]">{c.call_count}</span>
                <br />
                <span className="font-mono text-[12px] text-ink-faint">CALLS</span>
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => navigate(`/client/applicants?campaign=${c.id}`)}
                className="font-body font-bold text-[13px] text-ink bg-transparent border-hair border-ink rounded-control px-[14px] py-2 cursor-pointer transition-[background-color,color] duration-150 hover:bg-ink hover:text-canvas"
              >
                Applicants
              </button>
              <button
                onClick={() => navigate(`/client/calls?campaign=${c.id}`)}
                className="font-body font-bold text-[13px] text-ink bg-transparent border-hair border-ink rounded-control px-[14px] py-2 cursor-pointer transition-[background-color,color] duration-150 hover:bg-ink hover:text-canvas"
              >
                Calls
              </button>
              <button
                onClick={() => navigate(`/client/script?campaign=${c.id}`)}
                className="font-body font-bold text-[13px] text-ink bg-transparent border-hair border-ink rounded-control px-[14px] py-2 cursor-pointer transition-[background-color,color] duration-150 hover:bg-ink hover:text-canvas"
              >
                ✦ Script
              </button>
              <button
                onClick={() => toggleStatus(c)}
                disabled={setStatus.isPending}
                className="font-body font-bold text-[13px] text-signal bg-transparent border-hair border-signal rounded-control px-[14px] py-2 cursor-pointer transition-[background-color,color] duration-150 hover:bg-signal hover:text-white disabled:opacity-60"
              >
                {c.status === 'closed' ? 'Reopen' : 'Close'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </PageContainer>
  )
}
