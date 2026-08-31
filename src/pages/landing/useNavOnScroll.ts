import { useEffect, useState } from 'react'

/**
 * Landing nav behaviour: transparent over the hero, fading to a blurred bone
 * bar + hairline once the page is scrolled past 36px.
 */
export function useNavScrolled(threshold = 36): boolean {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])
  return scrolled
}
