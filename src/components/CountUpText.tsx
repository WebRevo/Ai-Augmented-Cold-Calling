import type { CSSProperties } from 'react'
import { useCountUp, useInView } from '@/lib/motion'

/**
 * A count-up number that eases from zero to `to` when it scrolls into view
 * (or immediately if `active` is forced). Formats with thousands separators
 * and an optional prefix/suffix. Jumps to final value under reduced-motion.
 */
export function CountUpText({
  to,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
  style,
}: {
  to: number
  prefix?: string
  suffix?: string
  decimals?: number
  className?: string
  style?: CSSProperties
}) {
  const [ref, on] = useInView<HTMLSpanElement>()
  const text = useCountUp(to, { active: on, prefix, suffix, decimals })
  return (
    <span
      ref={ref}
      className={className}
      style={{ fontVariantNumeric: 'tabular-nums', ...style }}
    >
      {text}
    </span>
  )
}
