import type { MouseEvent, ReactNode } from 'react'
import { useSmoothScroll } from '../../hooks/useSmoothScroll'

interface AnchorProps {
  href: `#${string}`
  className?: string
  children: ReactNode
  current?: boolean
  onNavigate?: () => void
}

// In-page link that glides smoothly to its section instead of jumping
export default function Anchor({ href, className, children, current, onNavigate }: AnchorProps) {
  const scrollTo = useSmoothScroll()
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    if (scrollTo(href)) {
      e.preventDefault()
      onNavigate?.()
    }
  }
  return (
    <a href={href} className={className} aria-current={current ? 'true' : undefined} onClick={onClick}>
      {children}
    </a>
  )
}
