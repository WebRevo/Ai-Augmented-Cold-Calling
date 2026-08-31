import type { HTMLAttributes, ReactNode } from 'react'

type Shadow = 'none' | 'hard' | 'hard-sm' | 'hard-lg' | 'hard-xl' | 'hard-signal'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Hard offset shadow variant (flat, no blur). */
  shadow?: Shadow
  /** Dark (ink) surface instead of the bone surface. */
  dark?: boolean
}

const shadowClass: Record<Shadow, string> = {
  none: '',
  hard: 'shadow-hard',
  'hard-sm': 'shadow-hard-sm',
  'hard-lg': 'shadow-hard-lg',
  'hard-xl': 'shadow-hard-xl',
  'hard-signal': 'shadow-hard-signal',
}

/** Flat panel with a 1.5px ink hairline — the CallAug surface, not a soft card. */
export function Card({
  shadow = 'none',
  dark = false,
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`border-hair border-ink ${
        dark ? 'bg-ink text-canvas' : 'bg-surface'
      } ${shadowClass[shadow]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}

/**
 * Ledger grid — multi-cell group separated by 1px hairlines, achieved with a
 * 1px gap over an ink background and a 1.5px ink border, exactly as the design.
 */
export interface LedgerGridProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function LedgerGrid({ className = '', children, style, ...rest }: LedgerGridProps) {
  return (
    <div
      className={`grid gap-[1px] bg-ink border-hair border-ink ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </div>
  )
}

/** A single cell inside a LedgerGrid. */
export function LedgerCell({
  dark = false,
  className = '',
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { dark?: boolean }) {
  return (
    <div
      className={`${dark ? 'bg-ink text-canvas' : 'bg-surface'} ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
