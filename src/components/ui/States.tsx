import type { ReactNode } from 'react'

/**
 * Empty state — square icon tile (vermilion or tinted), expanded-uppercase
 * title, a one-line explanation, and a CTA that invites the next action.
 */
export function EmptyState({
  icon = '✦',
  title,
  description,
  action,
  tinted = false,
}: {
  icon?: ReactNode
  title: string
  description: ReactNode
  action?: ReactNode
  /** Use the tinted signal tile instead of the solid vermilion tile. */
  tinted?: boolean
}) {
  return (
    <div className="bg-surface px-7 py-12 text-center flex flex-col items-center gap-[7px]">
      <div
        className={`w-[50px] h-[50px] flex items-center justify-center text-[22px] mb-2 ${
          tinted ? 'bg-signal-tint text-signal' : 'bg-signal text-white'
        }`}
      >
        {icon}
      </div>
      <div className="xw font-display font-extrabold text-[19px] uppercase tracking-[-0.01em]">
        {title}
      </div>
      <div className="text-[14px] text-ink-muted max-w-[32ch] leading-[1.5]">{description}</div>
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

/**
 * Error state — rose `!` tile, "what happened / data is safe / how to recover"
 * copy in the interface's voice, and a retry button. Never a bare "went wrong".
 */
export function ErrorState({
  title,
  description,
  action,
}: {
  title: string
  description: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="bg-surface px-7 py-12 text-center flex flex-col items-center gap-[7px]">
      <div className="w-[50px] h-[50px] flex items-center justify-center text-[22px] mb-2 bg-negative-tint border-hair border-negative text-negative">
        !
      </div>
      <div className="xw font-display font-extrabold text-[19px] uppercase tracking-[-0.01em]">
        {title}
      </div>
      <div className="text-[14px] text-ink-muted max-w-[34ch] leading-[1.5]">{description}</div>
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
