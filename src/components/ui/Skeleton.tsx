import type { CSSProperties } from 'react'

/** A single shimmer bar. Width/height configurable; uses the exact gradient. */
export function SkeletonLine({
  width = '100%',
  height = 12,
  className = '',
  style,
}: {
  width?: string | number
  height?: number
  className?: string
  style?: CSSProperties
}) {
  return (
    <div
      className={`shimmer ${className}`}
      style={{ width, height, ...style }}
      aria-hidden="true"
    />
  )
}

/** Card skeleton — avatar tile + two header lines + body lines. */
export function SkeletonCard() {
  return (
    <div className="bg-surface p-6" aria-hidden="true">
      <div className="flex gap-3 items-center mb-4">
        <div className="shimmer w-[40px] h-[40px] shrink-0" />
        <div className="flex-1">
          <SkeletonLine width="55%" height={11} className="mb-2" />
          <SkeletonLine width="34%" height={9} />
        </div>
      </div>
      <SkeletonLine width="100%" height={11} className="mb-[9px]" />
      <SkeletonLine width="82%" height={11} />
    </div>
  )
}

/** Table skeleton — stacked full-width bars. */
export function SkeletonTable({ rows = 4 }: { rows?: number }) {
  return (
    <div className="bg-surface p-6 flex flex-col gap-[11px]" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonLine key={i} width="100%" height={12} />
      ))}
    </div>
  )
}

/** Chart skeleton — shimmering bars of varying height. */
export function SkeletonChart() {
  const heights = ['50%', '74%', '38%', '62%', '88%']
  return (
    <div className="bg-surface p-6" aria-hidden="true">
      <div className="flex items-end gap-2 h-[96px]">
        {heights.map((h, i) => (
          <div key={i} className="shimmer flex-1" style={{ height: h }} />
        ))}
      </div>
    </div>
  )
}
