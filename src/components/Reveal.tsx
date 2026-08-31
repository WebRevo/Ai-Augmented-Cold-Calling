import type { CSSProperties, ElementType, ReactNode } from 'react'
import { useInView } from '@/lib/motion'

type From = 'up' | 'left' | 'right' | 'scale'

const initialTransform: Record<From, string> = {
  up: 'translateY(18px)',
  left: 'translateX(-30px)',
  right: 'translateX(30px)',
  scale: 'scale(.94)',
}

/**
 * Scroll-reveal wrapper — mirrors the landing design's IntersectionObserver:
 * starts hidden + offset, transitions to visible on intersect, with an optional
 * per-item delay. Under reduced-motion it renders visible immediately.
 */
export function Reveal({
  as,
  from = 'up',
  delay = 0,
  className = '',
  style,
  children,
}: {
  as?: ElementType
  from?: From
  delay?: number
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  const Tag = (as ?? 'div') as ElementType
  const [ref, on] = useInView<HTMLDivElement>()
  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        opacity: on ? 1 : 0,
        transform: on ? 'none' : initialTransform[from],
        transition:
          'opacity .7s cubic-bezier(.2,.8,.2,1), transform .7s cubic-bezier(.2,.8,.2,1)',
        transitionDelay: `${delay}s`,
        ...style,
      }}
    >
      {children}
    </Tag>
  )
}
