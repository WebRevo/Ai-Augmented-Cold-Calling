import { useMemo, useState } from 'react'
import { colors } from '@/lib/tokens'
import { initialsFrom } from '@/lib/roles'
import { ConfirmDialog, ErrorState, useToast } from '@/components/ui'
import { LoadingScreen } from '@/auth/guards'
import { PageContainer, PageHeader } from '@/components/PageHeader'
import { useAdminUsers, useSetSuspended, type AdminUser } from '@/features/admin/api'

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function UserStatusBadge({ suspended }: { suspended: boolean }) {
  const s = suspended
    ? { c: colors.negative, bg: colors.negativeTint, label: 'SUSPENDED' }
    : { c: colors.positive, bg: colors.positiveTint, label: 'ACTIVE' }
  return (
    <span className="font-mono text-[11px] font-medium tracking-[0.04em] uppercase px-[9px] py-[3px]" style={{ color: s.c, background: s.bg, border: `1px solid ${s.c}` }}>
      {s.label}
    </span>
  )
}

export function AdminUsersPage() {
  const { toast } = useToast()
  const { data: users, isLoading, isError } = useAdminUsers()
  const setSuspended = useSetSuspended()

  const [search, setSearch] = useState('')
  const [roleF, setRoleF] = useState('all')
  const [statusF, setStatusF] = useState('all')
  const [confirm, setConfirm] = useState<AdminUser | null>(null)

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase()
    return (users ?? []).filter((u) => {
      if (roleF !== 'all' && u.role !== roleF) return false
      if (statusF === 'active' && u.is_suspended) return false
      if (statusF === 'suspended' && !u.is_suspended) return false
      if (kw && !(u.full_name ?? '').toLowerCase().includes(kw)) return false
      return true
    })
  }, [users, search, roleF, statusF])

  if (isLoading) return <LoadingScreen />
  if (isError)
    return (
      <PageContainer wide>
        <PageHeader title="Manage users" />
        <ErrorState title="Couldn’t load users" description="Something went wrong reaching the database. Refresh to try again." />
      </PageContainer>
    )

  const doConfirm = async () => {
    if (!confirm) return
    const next = !confirm.is_suspended
    const name = confirm.full_name || 'This user'
    setConfirm(null)
    try {
      await setSuspended.mutateAsync({ id: confirm.id, suspended: next })
      toast(next ? `${name} suspended` : `${name} unsuspended`, next ? 'suspend' : 'save')
    } catch {
      toast('Couldn’t update the user — try again', 'suspend')
    }
  }

  const th =
    'text-left font-mono text-[11px] tracking-[0.06em] font-medium text-ondark-muted px-[18px] py-3 whitespace-nowrap sticky bg-ink'

  return (
    <PageContainer wide>
      <PageHeader title="Manage users" eyebrow={`${filtered.length} SHOWN`} />

      {/* filters */}
      <div className="flex flex-wrap gap-[10px] mb-[18px]" style={{ animation: 'floatIn .5s ease both', animationDelay: '.05s' }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name…"
          aria-label="Search users by name"
          className="flex-1 min-w-[180px] text-[14px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] outline-none focus:bg-white focus:shadow-focus-input transition-[box-shadow,background-color] duration-150 placeholder:text-ink-faint"
        />
        <select aria-label="Filter users by role" value={roleF} onChange={(e) => setRoleF(e.target.value)} className="font-mono text-[13px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] cursor-pointer">
          <option value="all">All roles</option>
          <option value="caller">Caller</option>
          <option value="client">Client</option>
          <option value="admin">Admin</option>
        </select>
        <select aria-label="Filter users by status" value={statusF} onChange={(e) => setStatusF(e.target.value)} className="font-mono text-[13px] bg-surface border-hair border-ink rounded-control px-3 py-[9px] cursor-pointer">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <div className="border-hair border-ink overflow-x-auto" style={{ animation: 'floatIn .5s ease both', animationDelay: '.1s' }}>
        <table className="w-full border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-ink text-canvas">
              <th className={th} style={{ top: 56 }}>NAME</th>
              <th className={th} style={{ top: 56 }}>ROLE</th>
              <th className={th} style={{ top: 56 }}>STATUS</th>
              <th className={th} style={{ top: 56 }}>JOINED</th>
              <th className={`${th} text-right`} style={{ top: 56 }}>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr className="bg-surface">
                <td colSpan={5} className="px-[18px] py-10 border-t border-skeleton-base text-center font-mono text-[12px] text-ink-muted">
                  No users match these filters.
                </td>
              </tr>
            )}
            {filtered.map((u) => (
              <tr key={u.id} className="bg-surface transition-colors duration-150 hover:bg-rowhover" style={{ opacity: u.is_suspended ? 0.7 : 1 }}>
                <td className="px-[18px] py-[13px] border-t border-skeleton-base">
                  <span className="flex items-center gap-[11px]">
                    <span className="w-[30px] h-[30px] bg-ink text-canvas inline-flex items-center justify-center font-mono font-bold text-[11px] shrink-0">
                      {initialsFrom(u.full_name)}
                    </span>
                    <span className="font-semibold text-[14px]">{u.full_name || '—'}</span>
                  </span>
                </td>
                <td className="px-[18px] py-[13px] border-t border-skeleton-base font-mono text-[12px] text-ink-muted">{cap(u.role)}</td>
                <td className="px-[18px] py-[13px] border-t border-skeleton-base"><UserStatusBadge suspended={u.is_suspended} /></td>
                <td className="px-[18px] py-[13px] border-t border-skeleton-base font-mono text-[12px] text-ink-muted">{u.created_at.slice(0, 10)}</td>
                <td className="px-[18px] py-[13px] border-t border-skeleton-base text-right">
                  <button
                    onClick={() => setConfirm(u)}
                    className="font-mono text-[11px] tracking-[0.03em] rounded-control px-3 py-[6px] cursor-pointer transition-[background-color,color] duration-150"
                    style={
                      u.is_suspended
                        ? { background: colors.positive, color: '#fff', border: `1.5px solid ${colors.positive}` }
                        : { background: 'transparent', color: colors.negative, border: `1.5px solid ${colors.negative}` }
                    }
                  >
                    {u.is_suspended ? 'Unsuspend' : 'Suspend'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.is_suspended ? 'Unsuspend user?' : 'Suspend user?'}
        body={
          confirm?.is_suspended
            ? `${confirm?.full_name || 'This user'} will regain access to CallAug and can work campaigns again.`
            : `${confirm?.full_name || 'This user'} will lose access immediately and be removed from active campaigns. You can reverse this anytime.`
        }
        confirmLabel={confirm?.is_suspended ? 'Unsuspend' : 'Suspend'}
        destructive={!confirm?.is_suspended}
        onCancel={() => setConfirm(null)}
        onConfirm={doConfirm}
      />
    </PageContainer>
  )
}
