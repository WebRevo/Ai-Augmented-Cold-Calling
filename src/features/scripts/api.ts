import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/database.types'
import type { GeneratedScript } from '@/features/ai/service'

export type ScriptRow = Tables<'scripts'>

/** A saved script with its JSON content parsed back into sections. */
export interface SavedScript {
  id: string
  campaign_id: string
  caller_id: string | null
  model: string | null
  created_at: string
  script: GeneratedScript | null
}

function parseContent(content: string): GeneratedScript | null {
  try {
    return JSON.parse(content) as GeneratedScript
  } catch {
    return null
  }
}

export function useCampaignScripts(campaignId: string | undefined) {
  return useQuery({
    queryKey: ['scripts', campaignId],
    enabled: !!campaignId,
    queryFn: async (): Promise<SavedScript[]> => {
      const { data, error } = await supabase
        .from('scripts')
        .select('*')
        .eq('campaign_id', campaignId as string)
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []).map((r) => ({
        id: r.id,
        campaign_id: r.campaign_id,
        caller_id: r.caller_id,
        model: r.model,
        created_at: r.created_at,
        script: parseContent(r.content),
      }))
    },
  })
}

export function useSaveScript() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      campaignId: string
      callerId: string | null
      script: GeneratedScript
      model: string
    }) => {
      const { data, error } = await supabase
        .from('scripts')
        .insert({
          campaign_id: input.campaignId,
          caller_id: input.callerId,
          content: JSON.stringify(input.script),
          model: input.model,
        })
        .select('*')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (_d, vars) => qc.invalidateQueries({ queryKey: ['scripts', vars.campaignId] }),
  })
}
