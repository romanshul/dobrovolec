import { useEffect, useState } from 'react'

interface ScrollState {
  scrolled: boolean
  active: string | null
}

// Header state + scrollspy: the active id is the last tracked section whose top passed 35% of the viewport.
// Also exposes the scroll offset to CSS (--sy) for the hero parallax.
export function useScrollState(ids: string[]): ScrollState {
  const [state, setState] = useState<ScrollState>({ scrolled: false, active: null })
  const key = ids.join(',')

  useEffect(() => {
    const tracked = key.split(',')
    const root = document.documentElement
    let raf = 0
    const update = () => {
      raf = 0
      const line = window.innerHeight * 0.35
      let active: string | null = null
      for (const id of tracked) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) active = id
      }
      if (window.scrollY < window.innerHeight * 1.5) root.style.setProperty('--sy', String(Math.round(window.scrollY)))
      setState(prev => {
        const scrolled = window.scrollY > 40
        return prev.scrolled === scrolled && prev.active === active ? prev : { scrolled, active }
      })
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [key])

  return state
}
