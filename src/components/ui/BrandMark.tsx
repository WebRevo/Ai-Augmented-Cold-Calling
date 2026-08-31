/**
 * The CallAug brand mark — a vermilion square with an inset bone square, plus
 * the "CallAug" wordmark in Archivo Expanded. No image asset (see README).
 */
export function BrandMark({
  size = 26,
  inset,
  showWord = true,
  wordSize = 19,
  wordColor,
  insetColor = '#EBE6D8',
}: {
  size?: number
  inset?: number
  showWord?: boolean
  wordSize?: number
  wordColor?: string
  /** Colour of the inset square — set to the surface behind the mark. */
  insetColor?: string
}) {
  const insetSize = inset ?? Math.round(size * 0.35)
  return (
    <span className="inline-flex items-center gap-[10px]">
      <span
        className="inline-flex items-center justify-center bg-signal shrink-0"
        style={{ width: size, height: size }}
      >
        <span style={{ width: insetSize, height: insetSize, background: insetColor }} />
      </span>
      {showWord && (
        <span
          className="xw font-display font-extrabold uppercase tracking-[-0.01em]"
          style={{ fontSize: wordSize, color: wordColor }}
        >
          CallAug
        </span>
      )}
    </span>
  )
}
