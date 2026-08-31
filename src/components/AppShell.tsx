import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { colors } from '@/lib/tokens'
import { useAuth } from '@/auth/AuthProvider'
import { initialsFrom, roleHome, roleNav, roleProfilePath } from '@/lib/roles'

/**
 * Screen O — the role-aware application shell. Nav items differ by role, the
 * active item carries a sliding vermilion underline, the avatar opens a menu,
 * and under ~760px the nav collapses into a drawer. The admin shell is dark.
 */
export function AppShell() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const role = profile?.role ?? 'caller'
  const dark = role === 'admin'
  const items = roleNav[role]
  const fg = dark ? colors.onDarkText : colors.ink
  const bg = dark ? colors.ink : colors.canvas
  const name = profile?.full_name || ''
  const initials = initialsFrom(name, profile?.id)
  const roleTag = role.toUpperCase()

  // Close the avatar menu on outside-click, and close menu + drawer on Escape.
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setDrawerOpen(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [])
  useEffect(() => {
    setMenuOpen(false)
    setDrawerOpen(false)
  }, [location.pathname])

  const doSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  const navBase =
    'relative font-mono text-[12.5px] tracking-[0.03em] bg-transparent border-0 cursor-pointer py-[5px] px-[1px] ' +
    'transition-colors duration-200'

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <nav
        className="sticky top-0 z-40 flex items-center justify-between gap-4 py-3 px-[clamp(18px,4vw,44px)] border-b-[1.5px] border-ink"
        style={{
          background: dark ? colors.ink : 'rgba(235,230,216,.9)',
          backdropFilter: dark ? undefined : 'saturate(140%) blur(9px)',
          WebkitBackdropFilter: dark ? undefined : 'saturate(140%) blur(9px)',
        }}
      >
        <div className="flex items-center gap-[26px]">
          {/* mobile drawer toggle (under ~760px) */}
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="min-[761px]:hidden bg-transparent border-0 cursor-pointer text-[20px] leading-none hover:opacity-70"
            style={{ color: fg }}
          >
            ☰
          </button>

          <Link to={roleHome[role]} className="flex items-center gap-[9px]">
            <span className="w-[24px] h-[24px] bg-signal inline-flex items-center justify-center">
              <span className="w-2 h-2" style={{ background: bg }} />
            </span>
            <span className="xw font-display font-extrabold text-[17px] tracking-[-0.01em] uppercase" style={{ color: fg }}>
              CallAug
            </span>
            <span
              className="font-mono text-[10px] tracking-[0.1em] rounded-chip px-[6px] py-[2px]"
              style={{ color: colors.inkFaint, border: `1px solid ${dark ? colors.onDarkHairline : colors.hairline}` }}
            >
              {roleTag}
            </span>
          </Link>

          {/* inline nav (desktop) */}
          <div className="hidden min-[761px]:flex gap-[18px] flex-wrap">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === roleHome[role]}
                className={navBase}
                style={({ isActive }) => ({ color: isActive ? colors.signal : fg })}
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-signal"
                        transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        {/* avatar + menu */}
        <div className="relative" ref={menuRef}>
          <button onClick={() => setMenuOpen((v) => !v)} className="flex items-center gap-[9px] bg-transparent border-0 cursor-pointer" aria-haspopup="menu" aria-expanded={menuOpen}>
            <span className="w-[30px] h-[30px] bg-signal text-white inline-flex items-center justify-center font-mono font-bold text-[12px]">
              {initials}
            </span>
            <span className="font-mono text-[12px]" style={{ color: fg }}>▾</span>
          </button>
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                role="menu"
                className="absolute right-0 top-[44px] w-[190px] bg-surface border-hair border-ink shadow-hard-sm z-20"
              >
                <div className="px-4 py-[14px] border-b border-hairline">
                  <div className="font-bold text-[14px]">{name || 'Your account'}</div>
                  <div className="font-mono text-[11px] text-ink-faint">{roleTag}</div>
                </div>
                <button
                  onClick={() => navigate(roleProfilePath[role])}
                  className="w-full text-left bg-transparent border-0 cursor-pointer px-4 py-[11px] font-mono text-[12.5px] text-ink hover:bg-canvas"
                  role="menuitem"
                >
                  Profile
                </button>
                <button
                  onClick={doSignOut}
                  className="w-full text-left bg-transparent border-0 cursor-pointer px-4 py-[11px] font-mono text-[12.5px] text-negative border-t border-hairline hover:bg-negative-tint"
                  role="menuitem"
                >
                  Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      {/* mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 min-[761px]:hidden"
            style={{ background: 'rgba(23,20,16,.5)' }}
            onClick={() => setDrawerOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="absolute top-0 bottom-0 left-0 w-[250px] bg-ink text-canvas p-6 overflow-y-auto"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
            >
              <div className="flex items-center justify-between mb-5">
                <span className="font-mono text-[11px] tracking-[0.1em] text-ink-faint">MENU · {roleTag}</span>
                <button
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="bg-transparent border-0 cursor-pointer text-canvas text-[18px] leading-none hover:opacity-70"
                >
                  ✕
                </button>
              </div>
              <div className="flex flex-col gap-1">
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === roleHome[role]}
                    onClick={() => setDrawerOpen(false)}
                    className="text-left bg-transparent border-0 cursor-pointer px-3 py-[11px] font-mono text-[13px]"
                    style={({ isActive }) => ({
                      color: isActive ? colors.signal : colors.canvas,
                      borderLeft: `2px solid ${isActive ? colors.signal : 'transparent'}`,
                    })}
                  >
                    {item.label}
                  </NavLink>
                ))}
                <button
                  onClick={doSignOut}
                  className="text-left bg-transparent border-0 cursor-pointer px-3 py-[11px] font-mono text-[13px] text-negative mt-2 border-t border-ondark-hairline"
                >
                  Sign out
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* routed content */}
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
