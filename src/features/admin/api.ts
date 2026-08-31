import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Role } from '@/lib/roles'
import type { CampaignStatus } from '@/features/campaigns/api'

export interface PlatformStats {
  totalUsers: number
  totalCampaigns: number
  totalCalls: number
  positiveSentimentPct: number
  usersByRole: Record<Role, number>
  sentiment: { positivePct: number; neutralPct: number; negativePct: number }
  campaignsByStatus: Record<CampaignStatus, number>
}

const pct = (n: number, total: number) => (total > 0 ? Math.round((n / total) * 100) : 0)

/** Platform-wide aggregates (admin only — RLS returns all rows to admins). */
export function usePlatformStats() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: async (): Promise<PlatformStats> => {
      const [profilesRes, campaignsRes, callsRes] = await Promise.all([
        supabase.from('profiles').select('role'),
        supabase.from('campaigns').select('status'),
        supabase.from('calls').select('sentiment_label'),
      ])
      if (profilesRes.error) throw profilesRes.error
      if (campaignsRes.error) throw campaignsRes.error
      if (callsRes.error) throw callsRes.error

      const usersByRole: Record<Role, number> = { caller: 0, client: 0, admin: 0 }
      for (const p of profilesRes.data ?? []) {
        if (p.role in usersByRole) usersByRole[p.role as Role]++
      }
      const campaignsByStatus: Record<CampaignStatus, number> = { open: 0, in_progress: 0, closed: 0 }
      for (const c of campaignsRes.data ?? []) {
        if (c.status in campaignsByStatus) campaignsByStatus[c.status as CampaignStatus]++
      }
      let pos = 0
      let neu = 0
      let neg = 0
      for (const c of callsRes.data ?? []) {
        if (c.sentiment_label === 'positive') pos++
        else if (c.sentiment_label === 'neutral') neu++
        else if (c.sentiment_label === 'negative') neg++
      }
      const sentimentTotal = pos + neu + neg
      const totalCalls = callsRes.data?.length ?? 0

      return {
        totalUsers: profilesRes.data?.length ?? 0,
        totalCampaigns: campaignsRes.data?.length ?? 0,
        totalCalls,
        positiveSentimentPct: pct(pos, sentimentTotal),
        usersByRole,
        sentiment: {
          positivePct: pct(pos, sentimentTotal),
          neutralPct: pct(neu, sentimentTotal),
          negativePct: pct(neg, sentimentTotal),
        },
        campaignsByStatus,
      }
    },
  })
}

/* ----------------------------------------------------------------- users */

export interface AdminUser {
  id: string
  full_name: string | null
  role: Role
  is_suspended: boolean
  created_at: string
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ['admin', 'users'],
    queryFn: async (): Promise<AdminUser[]> => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role, is_suspended, created_at')
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []) as AdminUser[]
    },
  })
}

export function useSetSuspended() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, suspended }: { id: string; suspended: boolean }) => {
      const { error } = await supabase.from('profiles').update({ is_suspended: suspended }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] })
      qc.invalidateQueries({ queryKey: ['admin', 'stats'] })
    },
  })
}

/* ------------------------------------------------------------- campaigns */

export interface AdminCampaign {
  id: string
  title: string
  client_name: string
  status: CampaignStatus
  featured: boolean
  applicants: number
  calls: number
  created_at: string
}

export function useAdminCampaigns() {
  return useQuery({
    queryKey: ['admin', 'campaigns'],
    queryFn: async (): Promise<AdminCampaign[]> => {
      const [campsRes, appsRes, callsRes] = await Promise.all([
        supabase
          .from('campaigns')
          .select('id, title, status, featured, created_at, client_profiles(company_name)')
          .order('created_at', { ascending: false }),
        supabase.from('applications').select('campaign_id'),
        supabase.from('calls').select('campaign_id'),
      ])
      if (campsRes.error) throw campsRes.error
      if (appsRes.error) throw appsRes.error
      if (callsRes.error) throw callsRes.error

      const appCounts = new Map<string, number>()
      for (const a of appsRes.data ?? []) appCounts.set(a.campaign_id, (appCounts.get(a.campaign_id) ?? 0) + 1)
      const callCounts = new Map<string, number>()
      for (const c of callsRes.data ?? []) callCounts.set(c.campaign_id, (callCounts.get(c.campaign_id) ?? 0) + 1)

      return (campsRes.data ?? []).map((c) => {
        const r = c as {
          id: string
          title: string
          status: string
          featured: boolean
          created_at: string
          client_profiles: { company_name: string | null } | null
        }
        return {
          id: r.id,
          title: r.title,
          client_name: r.client_profiles?.company_name ?? '—',
          status: r.status as CampaignStatus,
          featured: r.featured,
          applicants: appCounts.get(r.id) ?? 0,
          calls: callCounts.get(r.id) ?? 0,
          created_at: r.created_at,
        }
      })
    },
  })
}

export function useUpdateCampaignAdmin() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string
      patch: { featured?: boolean; status?: CampaignStatus }
    }) => {
      const { error } = await supabase.from('campaigns').update(patch).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'campaigns'] })
      qc.invalidateQueries({ queryKey: ['admin', 'stats'] })
    },
  })
}
