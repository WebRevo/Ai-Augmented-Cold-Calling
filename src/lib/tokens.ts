/**
 * CallAug design tokens as TypeScript constants — for the places that build
 * inline styles (charts, the signature reveal, landing sections) where the
 * exact hex must be lifted verbatim from the design files. Mirrors
 * tailwind.config.ts; keep the two in sync.
 */
export const colors = {
  canvas: '#EBE6D8',
  surface: '#F7F4EC',
  ink: '#171410',
  inkMuted: '#6B6353',
  inkFaint: '#8A8372',
  inkDeep: '#2A251B',
  inkSoft: '#4A4436',
  hairline: '#D8D1C0',
  skeletonBase: '#E3DCCB',
  skeletonHi: '#F1ECDE',
  signal: '#F0400F',
  signalPress: '#C6320B',
  signalTint: '#FBE0D5',
  positive: '#1C7A52',
  positiveTint: '#E1EEE5',
  neutral: '#B8791A',
  neutralTint: '#F4E9D3',
  negative: '#C4123F',
  negativeTint: '#FBE6E6',
  onDarkText: '#EBE6D8',
  onDarkMuted: '#B4AD9C',
  onDarkHairline: '#35301F',
  onDarkSubtle: '#C9C2B1',
  disabledBg: '#DED8C8',
  disabledText: '#A69E8C',
  rowHover: '#EFE9DB',
} as const

/** The shimmer gradient used by every skeleton, exactly as in the designs. */
export const shimmerBg =
  'linear-gradient(90deg,#E3DCCB 25%,#F1ECDE 37%,#E3DCCB 63%)'

export const easing = 'cubic-bezier(.2,.8,.2,1)'

export type SentimentLabel = 'positive' | 'neutral' | 'negative'

/** Sentiment glyph + colour set — meaning, never decoration. */
export const sentiment: Record<
  SentimentLabel,
  { glyph: string; color: string; tint: string; text: string }
> = {
  positive: { glyph: '▲', color: colors.positive, tint: colors.positiveTint, text: 'POSITIVE' },
  neutral: { glyph: '■', color: colors.neutral, tint: colors.neutralTint, text: 'NEUTRAL' },
  negative: { glyph: '▼', color: colors.negative, tint: colors.negativeTint, text: 'NEGATIVE' },
}
