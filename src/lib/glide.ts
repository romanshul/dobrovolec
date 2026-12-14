export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

// Longer jumps take longer, within comfortable bounds
export function glideDuration(distance: number): number {
  return Math.min(1400, Math.max(650, Math.abs(distance) * 0.35))
}

// With reduced motion the scroll still glides, but short and quick
export function reducedGlideDuration(distance: number): number {
  return Math.min(800, Math.max(400, Math.abs(distance) * 0.1))
}

export interface GlideEndInput {
  targetTop: number
  scrollY: number
  headerHeight: number
}

const GAP = 12

export function glideEnd({ targetTop, scrollY, headerHeight }: GlideEndInput): number {
  return Math.max(0, targetTop + scrollY - headerHeight - GAP)
}

let frame: number | null = null

export function cancelGlide(): void {
  if (frame !== null) {
    cancelAnimationFrame(frame)
    frame = null
  }
}

// Animate window scroll to `end`; shorter when the system asks for reduced motion
export function glideTo(end: number, reduceMotion: boolean): void {
  const start = window.scrollY
  const distance = end - start
  cancelGlide()
  if (Math.abs(distance) < 2) {
    window.scrollTo(0, end)
    return
  }
  const duration = reduceMotion ? reducedGlideDuration(distance) : glideDuration(distance)
  const t0 = performance.now()
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / duration)
    window.scrollTo(0, start + distance * easeInOutCubic(t))
    frame = t < 1 ? requestAnimationFrame(step) : null
  }
  frame = requestAnimationFrame(step)
}
