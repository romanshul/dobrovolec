import { useCallback, useEffect, useState } from 'react'

// Becomes true once the element enters the viewport, then stays true
export function useInView<T extends Element>(rootMargin = '0px 0px -8% 0px') {
  const [node, setNode] = useState<T | null>(null)
  // Without IntersectionObserver, everything counts as visible
  const [inView, setInView] = useState(() => !('IntersectionObserver' in window))
  const ref = useCallback((el: T | null) => setNode(el), [])

  useEffect(() => {
    if (!node || inView) return
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        setInView(true)
        io.disconnect()
      }
    }, { rootMargin, threshold: 0.08 })
    io.observe(node)
    return () => io.disconnect()
  }, [node, inView, rootMargin])

  return { ref, inView }
}
