import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePrefersReducedMotion } from '@/lib/motion'

export interface TagInputProps {
  value: string[]
  onChange: (next: string[]) => void
  placeholder?: string
  /** Uppercase the chip label (matches the skills/languages design). */
  uppercase?: boolean
  /** Use the surface (#F7F4EC) container fill instead of canvas (#EBE6D8). */
  surface?: boolean
}

/**
 * Ink-pill tag input. Type + Enter (or comma) adds — deduped and trimmed;
 * `×` removes. Chips animate in with a scale/opacity pop.
 */
export function TagInput({
  value,
  onChange,
  placeholder = 'add…',
  uppercase = true,
  surface = false,
}: TagInputProps) {
  const [draft, setDraft] = useState('')
  const reduced = usePrefersReducedMotion()

  const add = () => {
    const t = draft.trim()
    if (!t) return
    const exists = value.some((v) => v.toLowerCase() === t.toLowerCase())
    if (!exists) onChange([...value, t])
    setDraft('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add()
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div className={`flex flex-wrap gap-2 items-center ${surface ? 'bg-surface' : 'bg-canvas'} border-hair border-ink rounded-control px-[10px] py-[9px] focus-within:shadow-focus-input focus-within:bg-white transition-[box-shadow,background-color] duration-150`}>
      <AnimatePresence initial={false}>
        {value.map((tag) => (
          <motion.span
            key={tag}
            initial={reduced ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
            className="inline-flex items-center gap-2 bg-ink text-canvas font-mono text-[12px] font-medium pl-[10px] pr-[6px] py-[5px]"
          >
            {uppercase ? tag.toUpperCase() : tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => onChange(value.filter((v) => v !== tag))}
              className="cursor-pointer text-ink-faint text-[14px] leading-none bg-transparent border-0 hover:text-canvas"
            >
              ×
            </button>
          </motion.span>
        ))}
      </AnimatePresence>
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        placeholder={placeholder}
        className="flex-1 min-w-[90px] border-0 outline-none font-mono text-[13px] px-[2px] py-[5px] bg-transparent text-ink placeholder:text-ink-faint"
      />
    </div>
  )
}
