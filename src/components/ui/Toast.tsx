import { createContext, useCallback, useContext, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

export type ToastKind = 'save' | 'accept' | 'suspend'

interface ToastItem {
  id: number
  msg: string
  kind: ToastKind
}

interface ToastContextValue {
  /** Fire a toast; auto-dismisses after ~3.2s. */
  toast: (msg: string, kind?: ToastKind) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

/** Coloured square dot by kind — save=green, accept=vermilion, suspend=rose. */
const dotColor: Record<ToastKind, string> = {
  save: '#1C7A52',
  accept: '#F0400F',
  suspend: '#C4123F',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(1)
  const timers = useRef<Record<number, ReturnType<typeof setTimeout>>>({})

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id))
    const timer = timers.current[id]
    if (timer) {
      clearTimeout(timer)
      delete timers.current[id]
    }
  }, [])

  const toast = useCallback(
    (msg: string, kind: ToastKind = 'save') => {
      const id = nextId.current++
      setItems((prev) => [...prev, { id, msg, kind }])
      timers.current[id] = setTimeout(() => dismiss(id), 3200)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[70] flex flex-col gap-3 items-end pointer-events-none">
        <AnimatePresence initial={false}>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
              className="pointer-events-auto flex items-center gap-3 bg-ink text-canvas border-hair border-ink shadow-toast px-[18px] py-[14px] max-w-[340px]"
            >
              <span className="w-[10px] h-[10px] shrink-0" style={{ background: dotColor[t.kind] }} />
              <span className="text-[14px] font-semibold">{t.msg}</span>
              <button
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss"
                className="bg-transparent border-0 cursor-pointer text-ink-faint text-[16px] leading-none ml-2 hover:text-canvas"
              >
                ×
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within a <ToastProvider>')
  return ctx
}
