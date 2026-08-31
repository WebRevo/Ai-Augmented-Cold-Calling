import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { colors } from '@/lib/tokens'
import { useAuth } from '@/auth/AuthProvider'
import { LoadingScreen } from '@/auth/guards'
import { ErrorState } from '@/components/ui'
import { PageContainer, PageHeader } from '@/components/PageHeader'
import { useClientProfile } from '@/features/profiles/api'
import { useMyCampaigns } from '@/features/campaigns/api'
import { useCampaignCalls } from '@/features/calls/api'
import { aggregate, insightStats, topCallersByConversion, volumeByDay } from '@/features/analytics/compute'
import {
  AIInsightPanel,
  ChartCard,
  HorizontalBars,
  OutcomesBar,
  StatCardsLedger,
  TrendLine,
  VolumeBars,
} from '@/components/charts'

export function CampaignAnalyticsPage() {
  const { session } = useAuth()
  const [params, setParams] = useSearchParams()
  const { data: company } = useClientProfile(session!.user.id)
  const { data: campaigns, isLoading: campsLoading } = useMyCampaigns(company?.id)

  const campaignId = params.get('campaign') ?? campaigns?.[0]?.id
  const selected = campaigns?.find((c) => c.id === campaignId)
  const { data: calls, isLoading, isError } = useCampaignCalls(campaignId)

  const agg = useMemo(() => aggregate(calls ?? []), [calls])
  const topCallers = useMemo(() => {
    const names = new Map((calls ?? []).map((c) => [c.caller_id, c.caller_name]))
    return topCallersByConversion(calls ?? [], (id) => names.get(id) ?? 'Caller')
  }, [calls])
  const volume = useMemo(() => volumeByDay(calls ?? []), [calls])

  if (campsLoading) return <LoadingScreen />

  if (!campaigns || campaigns.length === 0) {
    return (
      <PageContainer>
        <PageHeader title="Campaign analytics" eyebrow="CLIENT" />
        <div className="border-hair border-ink bg-surface p-8 text-[14.5px] text-ink-muted">
          Post a campaign and let your callers log calls — conversion and sentiment analytics land here.
        </div>
      </PageContainer>
    )
  }

  const selector =
    campaigns.length > 1 ? (
      <div>
        <div className="font-mono text-[10px] tracking-[0.08em] text-ink-faint mb-[6px]">CAMPAIGN</div>
        <select aria-label="Select campaign" value={campaignId} onChange={(e) => setParams({ campaign: e.target.value })} className="font-mono text-[13px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] cursor-pointer">
          {campaigns.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
      </div>
    ) : undefined

  return (
    <PageContainer>
      <PageHeader title="Campaign analytics" subtitle={selected?.title?.toUpperCase()} right={selector} />

      {isLoading ? (
        <LoadingScreen />
      ) : isError ? (
        <ErrorState title="Couldn’t load analytics" description="Something went wrong reaching the database. Refresh to try again." />
      ) : agg.totalCalls === 0 ? (
        <div className="border-[1.5px] border-dashed border-ink bg-surface px-7 py-[72px] text-center flex flex-col items-center gap-2" style={{ animation: 'floatIn .4s ease both' }}>
          <div className="w-[56px] h-[56px] bg-signal text-white flex items-center justify-center text-[24px] mb-2">✦</div>
          <div className="xw font-display font-extrabold text-[22px] uppercase">No calls logged yet</div>
          <div className="text-[14.5px] text-ink-muted max-w-[38ch] leading-[1.5]">
            Once your callers start logging calls, conversion and sentiment insights land here.
          </div>
        </div>
      ) : (
        <>
          <AIInsightPanel context="campaign" stats={insightStats(agg)} />

          <StatCardsLedger
            items={[
              { to: agg.totalCalls, label: 'TOTAL CALLS' },
              { to: agg.conversionRate, suffix: '%', color: colors.signal, label: 'CONVERSION' },
              { to: agg.avgSentiment100, color: colors.positive, label: 'AVG SENTIMENT' },
              { to: agg.activeCallers, label: 'ACTIVE CALLERS' },
            ]}
          />

          <div className="grid gap-[22px]" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
            <ChartCard title="OUTCOMES" delay={0.1}>
              <OutcomesBar counts={agg.outcomeCounts} />
            </ChartCard>
            <ChartCard title="SENTIMENT TREND" delay={0.16}>
              <TrendLine scores={agg.trend} />
            </ChartCard>
            <ChartCard title="TOP CALLERS BY CONVERSION" delay={0.22}>
              <HorizontalBars items={topCallers} />
            </ChartCard>
            <ChartCard title="CALL VOLUME · BY DAY" delay={0.28}>
              <VolumeBars values={volume} />
            </ChartCard>
          </div>
        </>
      )}
    </PageContainer>
  )
}
