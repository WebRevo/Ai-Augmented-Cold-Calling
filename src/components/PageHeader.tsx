import type { ReactNode } from 'react'
import { colors } from '@/lib/tokens'

/**
 * The standard in-app screen header — expanded-uppercase title with a mono
 * eyebrow, an ink (or signal) rule beneath, and optional subtitle + right slot.
 */
export function PageHeader({
  title,
  eyebrow,
  subtitle,
  signal = false,
  right,
}: {
  title: string
  eyebrow?: string
  subtitle?: ReactNode
  signal?: boolean
  right?: ReactNode
}) {
  return (
    <div
      className="flex justify-between items-baseline gap-4 flex-wrap pb-[14px] mb-[26px]"
      style={{ borderBottom: `1.5px solid ${signal ? colors.signal : colors.ink}`, animation: 'floatIn .5s ease both' }}
    >
      <div>
        <h1 className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0" style={{ fontSize: 'clamp(24px,3.5vw,38px)' }}>
          {title}
        </h1>
        {subtitle && <div className="font-mono text-[12px] mt-1" style={{ color: signal ? colors.signal : colors.inkFaint }}>{subtitle}</div>}
      </div>
      {right ?? (eyebrow && <span className="font-mono text-[12px] tracking-[0.08em]" style={{ color: signal ? colors.signal : colors.inkFaint }}>{eyebrow}</span>)}
    </div>
  )
}

/** A page container matching the in-app screen padding + max width. */
export function PageContainer({
  children,
  narrow = false,
  wide = false,
}: {
  children: ReactNode
  narrow?: boolean
  wide?: boolean
}) {
  const max = narrow ? 'max-w-[1000px]' : wide ? 'max-w-[1240px]' : 'max-w-[1180px]'
  return (
    <div className={`${max} mx-auto px-[clamp(18px,4vw,44px)] py-[clamp(28px,4vw,52px)]`}>{children}</div>
  )
}
