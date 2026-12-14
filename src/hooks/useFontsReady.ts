import { useEffect } from 'react'

// Adds .ready to <html> once web fonts load (or after 1.2 s), so the hero sequence never animates fallback text
export function useFontsReady(): void {
  useEffect(() => {
    const root = document.documentElement
    let done = false
    const ready = () => { if (!done) { done = true; root.classList.add('ready') } }
    const timer = window.setTimeout(ready, 1200)
    if (document.fonts?.ready) document.fonts.ready.then(ready)
    else ready()
    return () => window.clearTimeout(timer)
  }, [])
}
