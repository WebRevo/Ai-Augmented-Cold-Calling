import type { ReactNode } from 'react'
import { colors } from '@/lib/tokens'

/**
 * Screen A layout language — a centred card under the brand mark, both easing
 * in on entrance. Shared by Sign up and Log in.
 */
export function AuthScaffold({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-10 bg-canvas">
      <div className="flex items-center gap-[10px] mb-8" style={{ animation: 'floatIn .5s ease both' }}>
        <span className="w-[28px] h-[28px] bg-signal inline-flex items-center justify-center">
          <span className="w-[10px] h-[10px] bg-canvas" />
        </span>
        <span className="xw font-display font-extrabold text-[21px] tracking-[-0.01em] uppercase">CallAug</span>
      </div>
      <div
        className="w-full max-w-[440px] border-hair border-ink bg-surface shadow-hard-lg p-[clamp(26px,4vw,40px)]"
        style={{ animation: 'floatIn .6s cubic-bezier(.2,.8,.2,1) both', animationDelay: '.08s' }}
      >
        {children}
      </div>
    </div>
  )
}

/** The Caller/Client role selector card used on Sign up. */
export function RoleCard({
  active,
  title,
  subtitle,
  onClick,
}: {
  active: boolean
  title: string
  subtitle: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left rounded-control px-4 py-[14px] cursor-pointer transition-all duration-150"
      style={
        active
          ? { background: colors.ink, color: colors.canvas, border: `1.5px solid ${colors.ink}`, boxShadow: '3px 3px 0 #F0400F' }
          : { background: colors.canvas, color: colors.ink, border: `1.5px solid ${colors.hairline}` }
      }
    >
      <span className="xw font-display font-extrabold text-[15px] uppercase block">{title}</span>
      <span className="font-mono text-[11px] opacity-75">{subtitle}</span>
    </button>
  )
}

/** Field label — 13px/600, matching the design. */
export function AuthLabel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <label className={`block text-[13px] font-semibold mb-[7px] ${className}`}>{children}</label>
}
