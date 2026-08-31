import { colors } from '@/lib/tokens'
import { LoadingScreen } from '@/auth/guards'
import { ErrorState } from '@/components/ui'
import { PageContainer, PageHeader } from '@/components/PageHeader'
import {
  ChartCard,
  LabeledHBars,
  LabeledVBars,
  SentimentDonut,
  StatCardsLedger,
} from '@/components/charts'
import { usePlatformStats } from '@/features/admin/api'

export function AdminDashboardPage() {
  const { data: stats, isLoading, isError } = usePlatformStats()
  if (isLoading) return <LoadingScreen />
  if (isError || !stats)
    return (
      <PageContainer wide>
        <PageHeader title="Platform overview" eyebrow="LAST 30 DAYS" />
        <ErrorState title="Couldn’t load platform stats" description="Something went wrong reaching the database. Refresh to try again." />
      </PageContainer>
    )

  return (
    <PageContainer wide>
      <PageHeader title="Platform overview" eyebrow="LAST 30 DAYS" />

      <StatCardsLedger
        items={[
          { to: stats.totalUsers, label: 'TOTAL USERS' },
          { to: stats.totalCampaigns, color: colors.signal, label: 'CAMPAIGNS' },
          { to: stats.totalCalls, color: colors.positive, label: 'CALLS LOGGED' },
          { to: stats.positiveSentimentPct, suffix: '%', label: 'POSITIVE SENTIMENT' },
        ]}
      />

      <div className="grid gap-[22px]" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
        <ChartCard title="USERS BY ROLE" delay={0.08}>
          <LabeledHBars
            items={[
              { label: 'CALLERS', value: stats.usersByRole.caller, color: colors.signal },
              { label: 'CLIENTS', value: stats.usersByRole.client, color: colors.ink },
              { label: 'ADMIN', value: stats.usersByRole.admin, color: colors.inkMuted },
            ]}
          />
        </ChartCard>
        <ChartCard title="SENTIMENT MIX" delay={0.14}>
          <SentimentDonut split={stats.sentiment} />
        </ChartCard>
        <ChartCard title="CAMPAIGNS BY STATUS" delay={0.2} full>
          <LabeledVBars
            items={[
              { label: 'OPEN', value: stats.campaignsByStatus.open, color: colors.positive },
              { label: 'IN PROG', value: stats.campaignsByStatus.in_progress, color: colors.neutral },
              { label: 'CLOSED', value: stats.campaignsByStatus.closed, color: colors.inkMuted },
            ]}
          />
        </ChartCard>
      </div>
    </PageContainer>
  )
}
