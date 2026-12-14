import { useCallback, useEffect } from 'react'
import { cancelGlide, glideEnd, glideTo } from '../lib/glide'
import { prefersReducedMotion } from './useReducedMotion'

// Returns scrollTo('#id'): glides to the section just below the fixed header,
// updates the address and moves focus there. A user scroll or key press stops the glide.
export function useSmoothScroll() {
  useEffect(() => {
    const events = ['wheel', 'touchstart', 'keydown'] as const
    events.forEach(ev => window.addEventListener(ev, cancelGlide, { passive: true }))
    return () => events.forEach(ev => window.removeEventListener(ev, cancelGlide))
  }, [])

  return useCallback((hash: string): boolean => {
    const target = document.getElementById(hash.replace(/^#/, ''))
    if (!target) return false
    const header = document.querySelector<HTMLElement>('.topnav')
    glideTo(
      glideEnd({ targetTop: target.getBoundingClientRect().top, scrollY: window.scrollY, headerHeight: header?.offsetHeight ?? 0 }),
      prefersReducedMotion(),
    )
    window.history.pushState(null, '', hash)
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
    return true
  }, [])
}
