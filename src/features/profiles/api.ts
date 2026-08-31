import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Tables, TablesInsert } from '@/lib/database.types'

export type CallerProfile = Tables<'caller_profiles'>
export type ClientProfile = Tables<'client_profiles'>

export type CallerProfileInput = Omit<TablesInsert<'caller_profiles'>, 'id' | 'profile_id' | 'rating_avg'>
export type ClientProfileInput = Omit<TablesInsert<'client_profiles'>, 'id' | 'profile_id'>

/* ----------------------------------------------------------------- queries */

async function getCallerProfile(userId: string): Promise<CallerProfile | null> {
  const { data, error } = await supabase
    .from('caller_profiles')
    .select('*')
    .eq('profile_id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

async function getClientProfile(userId: string): Promise<ClientProfile | null> {
  const { data, error } = await supabase
    .from('client_profiles')
    .select('*')
    .eq('profile_id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

export function useCallerProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ['caller_profile', userId],
    queryFn: () => getCallerProfile(userId as string),
    enabled: !!userId,
  })
}

export function useClientProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ['client_profile', userId],
    queryFn: () => getClientProfile(userId as string),
    enabled: !!userId,
  })
}

/* --------------------------------------------------------------- mutations */

export function useSaveCallerProfile(userId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: CallerProfileInput) => {
      const { data, error } = await supabase
        .from('caller_profiles')
        .upsert({ ...input, profile_id: userId }, { onConflict: 'profile_id' })
        .select('*')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => qc.setQueryData(['caller_profile', userId], data),
  })
}

export function useSaveClientProfile(userId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: ClientProfileInput) => {
      const { data, error } = await supabase
        .from('client_profiles')
        .upsert({ ...input, profile_id: userId }, { onConflict: 'profile_id' })
        .select('*')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => qc.setQueryData(['client_profile', userId], data),
  })
}
