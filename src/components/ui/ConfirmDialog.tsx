import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Button } from './Button'

export interface ConfirmDialogProps {
  open: boolean
  title: string
  body: ReactNode
  /** Label for the confirming action. */
  confirmLabel: string
  cancelLabel?: string
  /** Destructive → rose button; otherwise primary vermilion. */
  destructive?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Centred modal over an ink overlay with a hard offset shadow: Cancel (outline)
 * + a destructive (rose) or primary action.
 */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)

  // Escape closes; move focus into the dialog on open and restore it on close.
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    cancelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [open, onCancel])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-center justify-center p-6"
          style={{ background: 'rgba(23,20,16,.5)' }}
          onClick={onCancel}
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: [0.85, 1.04, 1] }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] border-hair border-ink bg-surface shadow-hard-lg p-7"
          >
            <div className="xw font-display font-extrabold text-[20px] uppercase tracking-[-0.01em] mb-2">
              {title}
            </div>
            <p className="m-0 mb-6 text-[14.5px] leading-[1.55] text-ink-soft">{body}</p>
            <div className="flex gap-3 justify-end">
              <Button ref={cancelRef} variant="secondary" size="sm" onClick={onCancel}>
                {cancelLabel}
              </Button>
              <Button variant={destructive ? 'danger' : 'primary'} size="sm" onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
