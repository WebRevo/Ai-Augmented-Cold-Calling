import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/database.types'

export type Campaign = Tables<'campaigns'>
export type Application = Tables<'applications'>
export type ScriptTone = 'professional' | 'friendly' | 'consultative'
export type CampaignStatus = 'open' | 'in_progress' | 'closed'

/** A browse-row: campaign + its company name (joined from client_profiles). */
export type BrowseCampaign = Campaign & { company_name: string | null }

export interface NewCampaignInput {
  title: string
  description: string | null
  product_summary: string | null
  target_audience: string | null
  script_tone: ScriptTone
  budget: number | null
  status: CampaignStatus
}

/* --------------------------------------------------------- browse (caller) */

export function useOpenCampaigns() {
  return useQuery({
    queryKey: ['campaigns', 'open'],
    queryFn: async (): Promise<BrowseCampaign[]> => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*, client_profiles(company_name)')
        .in('status', ['open', 'in_progress'])
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []).map((c) => {
        const { client_profiles, ...rest } = c as Campaign & {
          client_profiles: { company_name: string | null } | null
        }
        return { ...rest, company_name: client_profiles?.company_name ?? null }
      })
    },
  })
}

/* --------------------------------------------------- my campaigns (client) */

export interface MyCampaign extends Campaign {
  applicant_count: number
  call_count: number
}

export function useMyCampaigns(clientProfileId: string | undefined) {
  return useQuery({
    queryKey: ['campaigns', 'mine', clientProfileId],
    enabled: !!clientProfileId,
    queryFn: async (): Promise<MyCampaign[]> => {
      const { data: camps, error } = await supabase
        .from('campaigns')
        .select('*')
        .eq('client_id', clientProfileId as string)
        .order('created_at', { ascending: false })
      if (error) throw error
      const campaigns = camps ?? []
      // Applicant counts: as the owning client, RLS returns exactly the
      // applications on these campaigns.
      const { data: apps } = await supabase.from('applications').select('campaign_id')
      const counts = new Map<string, number>()
      for (const a of apps ?? []) counts.set(a.campaign_id, (counts.get(a.campaign_id) ?? 0) + 1)
      // Call counts: as the owning client, RLS returns exactly the calls on
      // these campaigns.
      const { data: calls } = await supabase.from('calls').select('campaign_id')
      const callCounts = new Map<string, number>()
      for (const c of calls ?? []) callCounts.set(c.campaign_id, (callCounts.get(c.campaign_id) ?? 0) + 1)
      return campaigns.map((c) => ({
        ...c,
        applicant_count: counts.get(c.id) ?? 0,
        call_count: callCounts.get(c.id) ?? 0,
      }))
    },
  })
}

export function useCampaign(campaignId: string | undefined) {
  return useQuery({
    queryKey: ['campaign', campaignId],
    enabled: !!campaignId,
    queryFn: async (): Promise<Campaign | null> => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .eq('id', campaignId as string)
        .maybeSingle()
      if (error) throw error
      return data
    },
  })
}

export function useCreateCampaign(clientProfileId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: NewCampaignInput) => {
      const { data, error } = await supabase
        .from('campaigns')
        .insert({ ...input, client_id: clientProfileId })
        .select('*')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['campaigns'] })
    },
  })
}

export function useUpdateCampaignStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: CampaignStatus }) => {
      const { data, error } = await supabase
        .from('campaigns')
        .update({ status })
        .eq('id', id)
        .select('*')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['campaigns'] }),
  })
}

/* --------------------------------------------- applications (caller side) */

export type MyApplication = Application & {
  campaign: (Pick<Campaign, 'id' | 'title' | 'status'> & { company_name: string | null }) | null
}

export function useMyApplications(callerProfileId: string | undefined) {
  return useQuery({
    queryKey: ['applications', 'mine', callerProfileId],
    enabled: !!callerProfileId,
    queryFn: async (): Promise<MyApplication[]> => {
      const { data, error } = await supabase
        .from('applications')
        .select('*, campaigns(id, title, status, client_profiles(company_name))')
        .eq('caller_id', callerProfileId as string)
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []).map((row) => {
        const { campaigns, ...app } = row as Application & {
          campaigns:
            | (Pick<Campaign, 'id' | 'title' | 'status'> & {
                client_profiles: { company_name: string | null } | null
              })
            | null
        }
        return {
          ...app,
          campaign: campaigns
            ? {
                id: campaigns.id,
                title: campaigns.title,
                status: campaigns.status,
                company_name: campaigns.client_profiles?.company_name ?? null,
              }
            : null,
        }
      })
    },
  })
}

export function useApplyToCampaign(callerProfileId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ campaignId, coverNote }: { campaignId: string; coverNote: string }) => {
      const { error } = await supabase.from('applications').insert({
        campaign_id: campaignId,
        caller_id: callerProfileId,
        cover_note: coverNote.trim() || null,
      })
      if (error) {
        // 23505 = unique_violation → already applied to this campaign.
        if (error.code === '23505') return { duplicate: true as const }
        throw error
      }
      return { duplicate: false as const }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['applications', 'mine'] }),
  })
}

/* -------------------------------------------- applicants (client side, I) */

export interface Applicant {
  application_id: string
  status: 'pending' | 'accepted' | 'rejected'
  cover_note: string | null
  name: string
  headline: string | null
  years: number | null
  rate: number | null
  rating: number
  skills: string[]
}

export function useCampaignApplicants(campaignId: string | undefined) {
  return useQuery({
    queryKey: ['applicants', campaignId],
    enabled: !!campaignId,
    queryFn: async (): Promise<Applicant[]> => {
      const { data, error } = await supabase
        .from('applications')
        .select(
          '*, caller_profiles(headline, years_experience, hourly_rate, rating_avg, skills, profiles(full_name))',
        )
        .eq('campaign_id', campaignId as string)
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []).map((row) => {
        const r = row as Application & {
          caller_profiles: {
            headline: string | null
            years_experience: number | null
            hourly_rate: number | null
            rating_avg: number
            skills: string[]
            profiles: { full_name: string | null } | null
          } | null
        }
        return {
          application_id: r.id,
          status: r.status as Applicant['status'],
          cover_note: r.cover_note,
          name: r.caller_profiles?.profiles?.full_name?.trim() || 'Caller',
          headline: r.caller_profiles?.headline ?? null,
          years: r.caller_profiles?.years_experience ?? null,
          rate: r.caller_profiles?.hourly_rate ?? null,
          rating: r.caller_profiles?.rating_avg ?? 0,
          skills: r.caller_profiles?.skills ?? [],
        }
      })
    },
  })
}

export function useUpdateApplicationStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      applicationId,
      status,
    }: {
      applicationId: string
      status: 'pending' | 'accepted' | 'rejected'
    }) => {
      const { error } = await supabase.from('applications').update({ status }).eq('id', applicationId)
      if (error) throw error
    },
    onSuccess: (_d, vars) => {
      void vars
      qc.invalidateQueries({ queryKey: ['applicants'] })
    },
  })
}
