import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { ErrorState, SentimentBadge } from '@/components/ui'
import { LoadingScreen } from '@/auth/guards'
import { PageContainer, PageHeader } from '@/components/PageHeader'
import { useClientProfile } from '@/features/profiles/api'
import { useMyCampaigns } from '@/features/campaigns/api'
import { useCampaignCalls, outcomeLabel, formatDuration, type Outcome } from '@/features/calls/api'

export function CampaignCallsPage() {
  const { session } = useAuth()
  const [params, setParams] = useSearchParams()
  const { data: company } = useClientProfile(session!.user.id)
  const { data: campaigns, isLoading: campsLoading } = useMyCampaigns(company?.id)

  const campaignId = params.get('campaign') ?? campaigns?.[0]?.id
  const selected = campaigns?.find((c) => c.id === campaignId)
  const { data: calls, isLoading, isError } = useCampaignCalls(campaignId)

  const [fOutcome, setFOutcome] = useState<'all' | Outcome>('all')
  const [fSent, setFSent] = useState<'all' | 'positive' | 'neutral' | 'negative'>('all')
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [showT, setShowT] = useState<Record<string, boolean>>({})

  const filtered = useMemo(
    () =>
      (calls ?? []).filter(
        (c) =>
          (fOutcome === 'all' || c.outcome === fOutcome) &&
          (fSent === 'all' || c.sentiment_label === fSent),
      ),
    [calls, fOutcome, fSent],
  )

  if (campsLoading) return <LoadingScreen />

  if (!campaigns || campaigns.length === 0) {
    return (
      <PageContainer narrow>
        <PageHeader title="Campaign calls" eyebrow="★ AI OUTPUT" signal />
        <div className="border-hair border-ink bg-surface p-8 text-[14.5px] text-ink-muted">
          Post a campaign and accept a caller — the calls they log will show here with AI summaries and
          sentiment.
        </div>
      </PageContainer>
    )
  }

  const clearFilters = () => {
    setFOutcome('all')
    setFSent('all')
  }

  const right = (
    <div className="flex items-end gap-[10px] flex-wrap">
      {campaigns.length > 1 && (
        <Filter label="CAMPAIGN">
          <select aria-label="Select campaign" value={campaignId} onChange={(e) => setParams({ campaign: e.target.value })} className="font-mono text-[13px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] cursor-pointer">
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </Filter>
      )}
      <Filter label="OUTCOME">
        <select aria-label="Filter calls by outcome" value={fOutcome} onChange={(e) => setFOutcome(e.target.value as typeof fOutcome)} className="font-mono text-[13px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] cursor-pointer">
          <option value="all">All</option>
          <option value="sale">Sale</option>
          <option value="callback">Callback</option>
          <option value="not_interested">Not interested</option>
          <option value="no_answer">No answer</option>
          <option value="gatekeeper">Gatekeeper</option>
        </select>
      </Filter>
      <Filter label="SENTIMENT">
        <select aria-label="Filter calls by sentiment" value={fSent} onChange={(e) => setFSent(e.target.value as typeof fSent)} className="font-mono text-[13px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] cursor-pointer">
          <option value="all">All</option>
          <option value="positive">Positive</option>
          <option value="neutral">Neutral</option>
          <option value="negative">Negative</option>
        </select>
      </Filter>
    </div>
  )

  return (
    <PageContainer narrow>
      <PageHeader
        title="Campaign calls"
        subtitle={`★ AI OUTPUT · ${(selected?.title ?? '').toUpperCase()}`}
        signal
        right={right}
      />

      {isLoading ? (
        <LoadingScreen />
      ) : isError ? (
        <ErrorState title="Couldn’t load calls" description="Something went wrong reaching the database. Refresh to try again." />
      ) : (calls ?? []).length === 0 ? (
        <div className="border-[1.5px] border-dashed border-ink bg-surface px-7 py-12 text-center flex flex-col items-center gap-2" style={{ animation: 'floatIn .4s ease both' }}>
          <div className="w-[52px] h-[52px] bg-signal text-white flex items-center justify-center text-[22px] mb-2">✦</div>
          <div className="xw font-display font-extrabold text-[20px] uppercase">No calls logged yet</div>
          <div className="text-[14px] text-ink-muted max-w-[38ch] leading-[1.5]">Once your callers log calls on this campaign, their AI summaries and sentiment land here.</div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="border-[1.5px] border-dashed border-ink bg-surface px-7 py-12 text-center text-[14px] text-ink-muted" style={{ animation: 'floatIn .4s ease both' }}>
          No calls match these filters.{' '}
          <button onClick={clearFilters} className="font-semibold text-signal bg-transparent border-0 cursor-pointer">Clear filters</button>
        </div>
      ) : (
        <div className="flex flex-col gap-[1px] bg-ink border-hair border-ink">
          {filtered.map((c) => {
            const isOpen = !!open[c.id]
            const tShown = !!showT[c.id]
            return (
              <div key={c.id} className="bg-surface">
                <button
                  onClick={() => setOpen((s) => ({ ...s, [c.id]: !s[c.id] }))}
                  className="w-full bg-transparent border-0 cursor-pointer text-left px-[22px] py-[18px] flex items-center justify-between gap-[14px] flex-wrap"
                >
                  <span className="flex items-center gap-[14px] flex-wrap">
                    <span className="font-bold text-[15px]">{c.caller_name}</span>
                    {c.outcome && (
                      <span className="font-mono text-[11px] text-ink border border-ink px-2 py-[3px]">
                        {outcomeLabel[c.outcome as Outcome] ?? c.outcome}
                      </span>
                    )}
                    {c.sentiment_label && <SentimentBadge label={c.sentiment_label} />}
                    {c.duration_seconds != null && (
                      <span className="font-mono text-[11px] text-ink-faint">{formatDuration(c.duration_seconds)}</span>
                    )}
                  </span>
                  <span className="font-mono text-[12px] text-ink-faint">{isOpen ? '▲' : '▼'}</span>
                </button>

                {isOpen && (
                  <div className="px-[22px] pb-[22px]" style={{ animation: 'floatIn .35s ease both' }}>
                    {c.ai_summary && (
                      <>
                        <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint mb-2">AI SUMMARY</div>
                        <p className="m-0 mb-4 text-[14.5px] leading-[1.6] text-ink-deep">{c.ai_summary}</p>
                      </>
                    )}
                    {c.key_points.length > 0 && (
                      <>
                        <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint mb-[10px]">KEY POINTS</div>
                        <div className="flex flex-col gap-2 mb-4">
                          {c.key_points.map((p, i) => (
                            <div key={i} className="flex gap-[10px] text-[14px] text-ink-deep">
                              <span className="text-signal shrink-0">▪</span>
                              {p}
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                    {c.transcript && (
                      <>
                        <button
                          onClick={() => setShowT((s) => ({ ...s, [c.id]: !s[c.id] }))}
                          className="font-mono text-[12px] tracking-[0.04em] text-signal bg-transparent border-0 cursor-pointer"
                        >
                          {tShown ? '▲ HIDE TRANSCRIPT' : '▼ SHOW TRANSCRIPT'}
                        </button>
                        {tShown && (
                          <div className="mt-3 font-mono text-[12.5px] leading-[1.6] text-ink-soft bg-canvas border-l-[3px] border-ink px-4 py-3" style={{ animation: 'floatIn .3s ease both' }}>
                            {c.transcript}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </PageContainer>
  )
}

function Filter({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="font-mono text-[10px] tracking-[0.08em] text-ink-faint mb-[6px]">{label}</div>
      {children}
    </div>
  )
}
