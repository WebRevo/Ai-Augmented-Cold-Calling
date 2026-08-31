import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthProvider'
import { roleHome, type Role } from '@/lib/roles'
import { BrandMark } from '@/components/ui'

/** Full-screen calm loader while the initial session + profile settle. */
export function LoadingScreen() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center gap-4">
      <BrandMark size={30} inset={11} showWord={false} />
      <div className="font-mono text-[12px] tracking-[0.1em] text-ink-faint">
        LOADING<span style={{ animation: 'blink 1s step-end infinite' }}>_</span>
      </div>
    </div>
  )
}

/** Requires a signed-in user; otherwise redirects to /login (remembering where). */
export function RequireAuth() {
  const { session, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen />
  if (!session) return <Navigate to="/login" replace state={{ from: location }} />
  // Session exists but no profile row (rare) — treat as not fully provisioned.
  if (!profile) return <Navigate to="/login" replace />
  return <Outlet />
}

/** Requires the signed-in user to hold a specific role; else sends them home. */
export function RequireRole({ role }: { role: Role }) {
  const { profile, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!profile) return <Navigate to="/login" replace />
  if (profile.role !== role) return <Navigate to={roleHome[profile.role]} replace />
  return <Outlet />
}
