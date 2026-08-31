import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { colors } from '@/lib/tokens'
import { useAuth } from '@/auth/AuthProvider'
import { initialsFrom } from '@/lib/roles'
import { ErrorState, useToast } from '@/components/ui'
import { LoadingScreen } from '@/auth/guards'
import { PageContainer, PageHeader } from '@/components/PageHeader'
import { useClientProfile } from '@/features/profiles/api'
import {
  useCampaignApplicants,
  useMyCampaigns,
  useUpdateApplicationStatus,
  type Applicant,
} from '@/features/campaigns/api'

type Sort = 'rating' | 'years' | 'rate'

export function ApplicantsPage() {
  const { session } = useAuth()
  const { toast } = useToast()
  const [params, setParams] = useSearchParams()
  const { data: company } = useClientProfile(session!.user.id)
  const { data: campaigns, isLoading: campsLoading } = useMyCampaigns(company?.id)

  const campaignId = params.get('campaign') ?? campaigns?.[0]?.id
  const selected = campaigns?.find((c) => c.id === campaignId)
  const { data: applicants, isLoading, isError } = useCampaignApplicants(campaignId)
  const updateStatus = useUpdateApplicationStatus()
  const [sort, setSort] = useState<Sort>('rating')

  const sorted = useMemo(() => {
    const list = [...(applicants ?? [])]
    list.sort((a, b) => {
      if (sort === 'years') return (b.years ?? 0) - (a.years ?? 0)
      if (sort === 'rate') return (a.rate ?? Infinity) - (b.rate ?? Infinity)
      return b.rating - a.rating
    })
    return list
  }, [applicants, sort])

  if (campsLoading) return <LoadingScreen />

  if (!campaigns || campaigns.length === 0) {
    return (
      <PageContainer narrow>
        <PageHeader title="Applicants" eyebrow="CLIENT" />
        <div className="border-hair border-ink bg-surface p-8 text-[14.5px] text-ink-muted">
          Post a campaign first — applicants show up here once callers apply.
        </div>
      </PageContainer>
    )
  }

  const decide = async (a: Applicant, status: 'accepted' | 'rejected' | 'pending') => {
    try {
      await updateStatus.mutateAsync({ applicationId: a.application_id, status })
      if (status === 'accepted') toast(`${a.name} accepted — they’ve been notified`, 'accept')
      else if (status === 'rejected') toast(`${a.name} rejected`, 'suspend')
    } catch {
      toast('Couldn’t update — try again', 'suspend')
    }
  }

  const selector = (
    <div className="flex items-end gap-[10px] flex-wrap">
      {campaigns.length > 1 && (
        <div>
          <div className="font-mono text-[10px] tracking-[0.08em] text-ink-faint mb-[6px]">CAMPAIGN</div>
          <select
            value={campaignId}
            onChange={(e) => setParams({ campaign: e.target.value })}
            className="font-mono text-[13px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] cursor-pointer"
          >
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      )}
      <div>
        <div className="font-mono text-[10px] tracking-[0.08em] text-ink-faint mb-[6px]">SORT BY</div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="font-mono text-[13px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] cursor-pointer"
        >
          <option value="rating">Rating</option>
          <option value="years">Experience</option>
          <option value="rate">Rate (low→high)</option>
        </select>
      </div>
    </div>
  )

  return (
    <PageContainer narrow>
      <PageHeader
        title="Applicants"
        subtitle={`${(selected?.title ?? '').toUpperCase()}${company?.company_name ? ' · ' + company.company_name.toUpperCase() : ''}`}
        right={selector}
      />

      {isLoading ? (
        <LoadingScreen />
      ) : isError ? (
        <ErrorState title="Couldn’t load applicants" description="Something went wrong reaching the database. Refresh to try again." />
      ) : sorted.length === 0 ? (
        <div className="border-[1.5px] border-dashed border-ink bg-surface px-7 py-12 text-center text-[14px] text-ink-muted" style={{ animation: 'floatIn .4s ease both' }}>
          No applicants yet. Once callers apply to this campaign, they’ll appear here.
        </div>
      ) : (
        <div className="flex flex-col gap-[1px] bg-ink border-hair border-ink">
          {sorted.map((a) => (
            <div
              key={a.application_id}
              className="bg-surface p-[22px] transition-opacity duration-200"
              style={{
                opacity: a.status === 'rejected' ? 0.55 : 1,
                boxShadow: a.status === 'accepted' ? `inset 4px 0 0 ${colors.positive}` : undefined,
              }}
            >
              <div className="flex gap-4 items-start flex-wrap">
                <span className="w-[48px] h-[48px] bg-ink text-canvas inline-flex items-center justify-center font-mono font-bold text-[15px] shrink-0">
                  {initialsFrom(a.name)}
                </span>
                <div className="flex-1 min-w-[200px]">
                  <div className="flex items-center gap-3 flex-wrap mb-[3px]">
                    <span className="font-bold text-[16px]">{a.name}</span>
                    <span className="font-mono text-[12px]" style={{ color: colors.neutral }}>★ {a.rating.toFixed(1)}</span>
                    {a.status === 'accepted' && (
                      <span className="font-mono text-[11px] font-medium text-white bg-positive px-[9px] py-[3px]" style={{ animation: 'popIn .4s ease both' }}>
                        ACCEPTED
                      </span>
                    )}
                    {a.status === 'rejected' && (
                      <span className="font-mono text-[11px] font-medium text-ink-faint px-[9px] py-[3px]" style={{ border: '1px solid #C8C0AF' }}>
                        REJECTED
                      </span>
                    )}
                  </div>
                  {a.headline && <div className="text-[14px] text-ink-soft mb-2">{a.headline}</div>}
                  {a.skills.length > 0 && (
                    <div className="flex flex-wrap gap-[6px] mb-[10px]">
                      {a.skills.map((s) => (
                        <span key={s} className="font-mono text-[11px] text-ink border border-ink px-2 py-[3px]">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  {a.cover_note && (
                    <div className="text-[13.5px] leading-[1.55] text-ink-muted italic border-l-2 border-hairline pl-3">
                      “{a.cover_note}”
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2 items-end min-w-[130px]">
                  <div className="font-mono text-[12px] text-ink-faint">
                    {a.years ?? '—'} YRS · £{a.rate ?? '—'}/HR
                  </div>
                  {a.status === 'pending' ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => decide(a, 'accepted')}
                        className="font-body font-bold text-[13px] text-white bg-positive border-hair border-positive rounded-control px-[15px] py-[9px] cursor-pointer hover:brightness-90"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => decide(a, 'rejected')}
                        className="font-body font-bold text-[13px] text-ink bg-transparent border-hair border-ink rounded-control px-[15px] py-[9px] cursor-pointer transition-[background-color,color] duration-150 hover:bg-ink hover:text-canvas"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => decide(a, 'pending')}
                      className="font-mono text-[11px] tracking-[0.04em] text-signal bg-transparent border-0 cursor-pointer hover:text-signal-press"
                    >
                      ↻ UNDO
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageContainer>
  )
}
