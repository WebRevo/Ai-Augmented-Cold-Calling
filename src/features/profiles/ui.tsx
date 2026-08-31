import { forwardRef } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'

/** Screen B/F page header — expanded-uppercase title + mono eyebrow. */
export function ProfileHeader({ title, eyebrow }: { title: string; eyebrow: string }) {
  return (
    <div
      className="flex justify-between items-baseline border-b-[1.5px] border-ink pb-[14px] mb-[34px] gap-4"
      style={{ animation: 'floatIn .5s ease both' }}
    >
      <h1 className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0" style={{ fontSize: 'clamp(24px,3.5vw,38px)' }}>
        {title}
      </h1>
      <span className="font-mono text-[12px] tracking-[0.08em] text-ink-faint">{eyebrow}</span>
    </div>
  )
}

/** 13px/600 field label; optional muted hint text after it. */
export function FieldLabel({ children, hint, className = '' }: { children: ReactNode; hint?: string; className?: string }) {
  return (
    <label className={`block text-[13px] font-semibold mb-[7px] ${className}`}>
      {children}
      {hint && <span className="text-ink-faint font-normal"> — {hint}</span>}
    </label>
  )
}

/** Surface-fill text input matching Screens B/F (F7F4EC bg, vermilion focus). */
export const ProfileInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function ProfileInput({ className = '', ...rest }, ref) {
    return (
      <input
        ref={ref}
        className={
          'w-full text-[15px] text-ink bg-surface border-hair border-ink rounded-control px-[13px] py-[11px] ' +
          'outline-none transition-[box-shadow,background-color] duration-150 focus:bg-white focus:shadow-focus-input ' +
          'placeholder:text-ink-faint ' +
          className
        }
        {...rest}
      />
    )
  },
)

/** The "SAVED ✓" confirmation that pops in after a successful save. */
export function SavedFlag({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[12px] text-positive" style={{ animation: 'popIn .4s ease both' }}>
      <span className="w-4 h-4 bg-positive text-white inline-flex items-center justify-center text-[10px]">✓</span>
      SAVED
    </span>
  )
}
