import type { Tables } from './database.types'

export type Role = 'caller' | 'client' | 'admin'

export type Profile = Tables<'profiles'> & { role: Role }

/** The home route for each role once signed in. */
export const roleHome: Record<Role, string> = {
  caller: '/caller',
  client: '/client',
  admin: '/admin',
}

/** Where the avatar-menu "Profile" item goes for each role. */
export const roleProfilePath: Record<Role, string> = {
  caller: '/caller/profile',
  client: '/client/company',
  admin: '/admin',
}

interface NavItem {
  label: string
  to: string
}

/** Role-aware nav item sets (Screen O), per CLAUDE.md §7. */
export const roleNav: Record<Role, NavItem[]> = {
  caller: [
    { label: 'Profile', to: '/caller/profile' },
    { label: 'Browse', to: '/caller/browse' },
    { label: 'Log a call', to: '/caller/log' },
    { label: 'Analytics', to: '/caller/analytics' },
  ],
  client: [
    { label: 'My campaigns', to: '/client/campaigns' },
    { label: 'New campaign', to: '/client/new' },
    { label: 'Applicants', to: '/client/applicants' },
    { label: 'Calls', to: '/client/calls' },
    { label: 'Analytics', to: '/client/analytics' },
    { label: 'Company', to: '/client/company' },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin' },
    { label: 'Users', to: '/admin/users' },
    { label: 'Campaigns', to: '/admin/campaigns' },
  ],
}

/** Two-letter avatar initials from a name (or email as a fallback). */
export function initialsFrom(name: string | null | undefined, email?: string): string {
  const src = (name && name.trim()) || email || '?'
  const parts = src.replace(/@.*$/, '').split(/[\s._-]+/).filter(Boolean)
  const letters = parts.length >= 2 ? parts[0][0] + parts[1][0] : src.slice(0, 2)
  return letters.toUpperCase()
}
