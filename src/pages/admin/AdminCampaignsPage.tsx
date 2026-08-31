import { useMemo, useState } from 'react'
import { colors } from '@/lib/tokens'
import { CampaignStatusBadge, ErrorState, useToast } from '@/components/ui'
import { LoadingScreen } from '@/auth/guards'
import { PageContainer, PageHeader } from '@/components/PageHeader'
import { useAdminCampaigns, useUpdateCampaignAdmin } from '@/features/admin/api'
import type { CampaignStatus } from '@/features/campaigns/api'

export function AdminCampaignsPage() {
  const { toast } = useToast()
  const { data: campaigns, isLoading, isError } = useAdminCampaigns()
  const update = useUpdateCampaignAdmin()
  const [statusF, setStatusF] = useState<'all' | CampaignStatus>('all')

  const filtered = useMemo(
    () => (campaigns ?? []).filter((c) => statusF === 'all' || c.status === statusF),
    [campaigns, statusF],
  )

  if (isLoading) return <LoadingScreen />
  if (isError)
    return (
      <PageContainer wide>
        <PageHeader title="Manage campaigns" />
        <ErrorState title="Couldn’t load campaigns" description="Something went wrong reaching the database. Refresh to try again." />
      </PageContainer>
    )

  const toggleFeature = async (id: string, featured: boolean) => {
    try {
      await update.mutateAsync({ id, patch: { featured: !featured } })
      toast(!featured ? 'Campaign featured' : 'Campaign unfeatured', !featured ? 'accept' : 'save')
    } catch {
      toast('Couldn’t update the campaign', 'suspend')
    }
  }
  const toggleClose = async (id: string, status: CampaignStatus) => {
    const next: CampaignStatus = status === 'closed' ? 'open' : 'closed'
    try {
      await update.mutateAsync({ id, patch: { status: next } })
      toast(next === 'closed' ? 'Campaign closed' : 'Campaign reopened', next === 'closed' ? 'suspend' : 'save')
    } catch {
      toast('Couldn’t update the campaign', 'suspend')
    }
  }

  const th =
    'font-mono text-[11px] tracking-[0.06em] font-medium text-ondark-muted px-[18px] py-3 whitespace-nowrap sticky bg-ink'
  const td = 'px-[18px] py-[13px] border-t border-skeleton-base'

  const filterSelect = (
    <select aria-label="Filter campaigns by status" value={statusF} onChange={(e) => setStatusF(e.target.value as typeof statusF)} className="font-mono text-[13px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] cursor-pointer">
      <option value="all">All statuses</option>
      <option value="open">Open</option>
      <option value="in_progress">In progress</option>
      <option value="closed">Closed</option>
    </select>
  )

  return (
    <PageContainer wide>
      <PageHeader title="Manage campaigns" right={filterSelect} />

      <div className="border-hair border-ink overflow-x-auto" style={{ animation: 'floatIn .5s ease both', animationDelay: '.08s' }}>
        <table className="w-full border-collapse min-w-[720px]">
          <thead>
            <tr className="bg-ink text-canvas">
              <th className={`${th} text-left`} style={{ top: 56 }}>CAMPAIGN</th>
              <th className={`${th} text-left`} style={{ top: 56 }}>CLIENT</th>
              <th className={`${th} text-left`} style={{ top: 56 }}>STATUS</th>
              <th className={`${th} text-right`} style={{ top: 56 }}>APPL.</th>
              <th className={`${th} text-right`} style={{ top: 56 }}>CALLS</th>
              <th className={`${th} text-left`} style={{ top: 56 }}>CREATED</th>
              <th className={`${th} text-right`} style={{ top: 56 }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr className="bg-surface">
                <td colSpan={7} className="px-[18px] py-10 border-t border-skeleton-base text-center font-mono text-[12px] text-ink-muted">
                  No campaigns match this filter.
                </td>
              </tr>
            )}
            {filtered.map((c) => (
              <tr key={c.id} className="bg-surface transition-colors duration-150 hover:bg-rowhover">
                <td className={td}>
                  <span className="flex items-center gap-[9px]">
                    {c.featured && <span className="text-signal">★</span>}
                    <span className="font-semibold text-[14px]">{c.title}</span>
                  </span>
                </td>
                <td className={`${td} font-mono text-[12px] text-ink-muted`}>{c.client_name}</td>
                <td className={td}>
                  <CampaignStatusBadge status={c.status} />
                </td>
                <td className={`${td} text-right font-mono text-[13px]`}>{c.applicants}</td>
                <td className={`${td} text-right font-mono text-[13px]`}>{c.calls}</td>
                <td className={`${td} font-mono text-[12px] text-ink-muted`}>{c.created_at.slice(0, 10)}</td>
                <td className={`${td} text-right`}>
                  <span className="inline-flex gap-2 justify-end">
                    <button
                      onClick={() => toggleFeature(c.id, c.featured)}
                      className="font-mono text-[11px] tracking-[0.03em] bg-transparent border-hair border-ink rounded-control px-[11px] py-[6px] cursor-pointer text-ink transition-[background-color,color] duration-150 hover:bg-ink hover:text-canvas"
                    >
                      {c.featured ? 'Unfeature' : 'Feature'}
                    </button>
                    <button
                      onClick={() => toggleClose(c.id, c.status)}
                      className="font-mono text-[11px] tracking-[0.03em] rounded-control px-[11px] py-[6px] cursor-pointer transition-[background-color,color] duration-150"
                      style={
                        c.status === 'closed'
                          ? { background: colors.positive, color: '#fff', border: `1.5px solid ${colors.positive}` }
                          : { background: 'transparent', color: colors.negative, border: `1.5px solid ${colors.negative}` }
                      }
                    >
                      {c.status === 'closed' ? 'Reopen' : 'Close'}
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageContainer>
  )
}
