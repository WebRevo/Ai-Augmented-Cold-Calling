import { Navigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { useClientProfile } from '@/features/profiles/api'
import { LoadingScreen } from '@/auth/guards'

/**
 * Client landing decision: a client without a company profile yet is sent to
 * onboarding (Company profile); otherwise to their campaigns dashboard.
 */
export function ClientIndex() {
  const { session } = useAuth()
  const { data, isLoading } = useClientProfile(session?.user.id)
  if (isLoading) return <LoadingScreen />
  const hasProfile = !!data && (!!data.company_name || !!data.industry || !!data.company_size)
  return <Navigate to={hasProfile ? '/client/campaigns' : '/client/company'} replace />
}
