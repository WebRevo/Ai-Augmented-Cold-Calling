import { forwardRef } from 'react'
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react'

const fieldBase =
  'w-full font-body text-[15px] text-ink bg-canvas border-hair border-ink rounded-control ' +
  'px-[14px] py-3 outline-none transition-[box-shadow,background-color] duration-150 ' +
  'placeholder:text-ink-faint focus:bg-white focus:shadow-focus-input'

export interface FieldWrapProps {
  label?: string
  hint?: ReactNode
  children: ReactNode
  className?: string
}

/** Optional labelled wrapper — 13px/600 label above the control. */
export function Field({ label, hint, children, className = '' }: FieldWrapProps) {
  return (
    <label className={`block ${className}`}>
      {label && (
        <span className="block text-[13px] font-semibold mb-2 text-ink">{label}</span>
      )}
      {children}
      {hint && <span className="block font-mono text-[11px] text-ink-faint mt-2">{hint}</span>}
    </label>
  )
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className = '', ...rest }, ref) {
    return <input ref={ref} className={`${fieldBase} ${className}`} {...rest} />
  },
)

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className = '', rows = 5, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        className={`${fieldBase} leading-[1.6] resize-y ${className}`}
        {...rest}
      />
    )
  },
)

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className = '', children, ...rest }, ref) {
    return (
      <select ref={ref} className={`${fieldBase} pr-8 cursor-pointer appearance-none ${className}`} {...rest}>
        {children}
      </select>
    )
  },
)
