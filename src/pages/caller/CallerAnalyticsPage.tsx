import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { colors } from '@/lib/tokens'
import { useAuth } from '@/auth/AuthProvider'
import { LoadingScreen } from '@/auth/guards'
import { ErrorState } from '@/components/ui'
import { PageContainer, PageHeader } from '@/components/PageHeader'
import { useCallerProfile } from '@/features/profiles/api'
import { useMyCalls } from '@/features/calls/api'
import { aggregate, insightStats } from '@/features/analytics/compute'
import {
  AIInsightPanel,
  ChartCard,
  OutcomesBar,
  SentimentDonut,
  StatCardsLedger,
  TrendLine,
} from '@/components/charts'

export function CallerAnalyticsPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const { data: callerProfile, isLoading: profileLoading } = useCallerProfile(session!.user.id)
  const { data: calls, isLoading, isError } = useMyCalls(callerProfile?.id)

  const agg = useMemo(() => aggregate(calls ?? []), [calls])

  if (profileLoading || isLoading) return <LoadingScreen />
  if (isError)
    return (
      <PageContainer>
        <PageHeader title="My performance" eyebrow="CALLER" />
        <ErrorState title="Couldn’t load your analytics" description="Something went wrong reaching the database. Refresh to try again." />
      </PageContainer>
    )

  if (agg.totalCalls === 0) {
    return (
      <PageContainer>
        <PageHeader title="My performance" eyebrow="CALLER" />
        <div className="border-[1.5px] border-dashed border-ink bg-surface px-7 py-[72px] text-center flex flex-col items-center gap-2" style={{ animation: 'floatIn .4s ease both' }}>
          <div className="w-[56px] h-[56px] bg-signal text-white flex items-center justify-center text-[24px] mb-2">✦</div>
          <div className="xw font-display font-extrabold text-[22px] uppercase">No calls yet</div>
          <div className="text-[14.5px] text-ink-muted max-w-[38ch] leading-[1.5]">
            Log your first call to see conversion, sentiment, and trends come to life here.
          </div>
          <button onClick={() => navigate('/caller/log')} className="mt-[14px] font-body font-bold text-[14px] text-white bg-signal border-hair border-signal rounded-control px-[22px] py-3 cursor-pointer hover:bg-signal-press hover:border-signal-press">
            Log your first call
          </button>
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader title="My performance" eyebrow="CALLER" />

      <AIInsightPanel context="caller" stats={insightStats(agg)} />

      <StatCardsLedger
        items={[
          { to: agg.totalCalls, label: 'TOTAL CALLS' },
          { to: agg.conversionRate, suffix: '%', color: colors.signal, label: 'CONVERSION RATE' },
          { to: agg.avgSentiment100, color: colors.positive, label: 'AVG SENTIMENT / 100' },
        ]}
      />

      <div className="grid gap-[22px]" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
        <ChartCard title="OUTCOMES" delay={0.1}>
          <OutcomesBar counts={agg.outcomeCounts} />
        </ChartCard>
        <ChartCard title="SENTIMENT SPLIT" delay={0.16}>
          <SentimentDonut split={agg.sentiment} />
        </ChartCard>
        <ChartCard title="SENTIMENT TREND" delay={0.22} full>
          <TrendLine scores={agg.trend} />
        </ChartCard>
      </div>
    </PageContainer>
  )
}
