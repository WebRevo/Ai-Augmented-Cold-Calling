import { useEffect, useRef, useState } from 'react'

/** True when the user has requested reduced motion. Live-updates on change. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window !== 'undefined' && !!window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )
  useEffect(() => {
    if (!window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

interface CountUpOptions {
  /** Start the count only once `active` is true (e.g. once on-screen). */
  active?: boolean
  durationMs?: number
  prefix?: string
  suffix?: string
  /** Decimal places to show (default 0). */
  decimals?: number
}

/**
 * Ease-out-cubic count-up, matching the design files (1.2–1.4s, thousands
 * separators, optional prefix/suffix). Under reduced-motion it jumps straight
 * to the final value.
 */
export function useCountUp(to: number, opts: CountUpOptions = {}): string {
  const { active = true, durationMs = 1400, prefix = '', suffix = '', decimals = 0 } = opts
  const reduced = usePrefersReducedMotion()
  const [value, setValue] = useState(reduced || !active ? to : 0)
  const raf = useRef<number>()

  useEffect(() => {
    if (!active) {
      setValue(0)
      return
    }
    if (reduced) {
      setValue(to)
      return
    }
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs)
      const e = 1 - Math.pow(1 - p, 3)
      setValue(to * e)
      if (p < 1) raf.current = requestAnimationFrame(tick)
      else setValue(to)
    }
    raf.current = requestAnimationFrame(tick)
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, active, reduced, durationMs, decimals])

  const shown =
    decimals > 0
      ? value.toLocaleString('en-US', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : Math.round(value).toLocaleString('en-US')
  return `${prefix}${shown}${suffix}`
}

/**
 * IntersectionObserver "reveal when on-screen" hook. Returns a ref to attach
 * and an `on` boolean that flips true (once) when the element intersects.
 * Under reduced-motion it starts true so nothing is hidden.
 */
export function useInView<T extends HTMLElement = HTMLDivElement>(
  options?: IntersectionObserverInit,
): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null)
  const reduced = usePrefersReducedMotion()
  const [on, setOn] = useState(reduced)

  useEffect(() => {
    if (reduced) {
      setOn(true)
      return
    }
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setOn(true)
            io.unobserve(e.target)
          }
        })
      },
      options ?? { threshold: 0.14, rootMargin: '0px 0px -7% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced])

  return [ref, on]
}
