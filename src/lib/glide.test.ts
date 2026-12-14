import { easeInOutCubic, glideDuration, glideEnd, glideTo } from './glide'

describe('easeInOutCubic', () => {
  it('starts at 0, ends at 1 and passes the midpoint at 0.5', () => {
    expect(easeInOutCubic(0)).toBe(0)
    expect(easeInOutCubic(1)).toBe(1)
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5)
  })

  it('is slower than linear at the start (eases in)', () => {
    expect(easeInOutCubic(0.2)).toBeLessThan(0.2)
  })
})

describe('glideDuration', () => {
  it('never goes below 650 ms for short hops', () => {
    expect(glideDuration(100)).toBe(650)
  })

  it('caps long journeys at 1400 ms', () => {
    expect(glideDuration(20000)).toBe(1400)
  })

  it('scales with distance in between, in either direction', () => {
    expect(glideDuration(-3000)).toBe(1050)
  })
})

describe('glideEnd', () => {
  it('stops the section just below the fixed header with a 12 px gap', () => {
    // section top is 900 px below the viewport top, page already scrolled 300 px, header 64 px
    expect(glideEnd({ targetTop: 900, scrollY: 300, headerHeight: 64 })).toBe(1124)
  })

  it('never returns a negative scroll position', () => {
    expect(glideEnd({ targetTop: -500, scrollY: 100, headerHeight: 64 })).toBe(0)
  })
})

describe('glideTo', () => {
  let frames: FrameRequestCallback[]
  let now: number
  beforeEach(() => {
    frames = []
    now = 0
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { frames.push(cb); return frames.length })
    vi.spyOn(performance, 'now').mockImplementation(() => now)
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
  })
  afterEach(() => vi.restoreAllMocks())

  const runFrames = (until: number, step = 16) => {
    const positions: number[] = []
    const spy = vi.spyOn(window, 'scrollTo').mockImplementation(((_x: number, y: number) => { positions.push(y) }) as typeof window.scrollTo)
    while (frames.length && now <= until) {
      now += step
      frames.shift()!(now)
    }
    spy.mockRestore()
    return positions
  }

  it('glides through intermediate positions instead of jumping', () => {
    glideTo(2000, false)
    const positions = runFrames(2000)
    expect(positions.length).toBeGreaterThan(10)
    expect(positions[0]).toBeLessThan(100)
    expect(positions.at(-1)).toBe(2000)
  })

  it('still glides when the system asks for reduced motion, just faster', () => {
    glideTo(2000, true)
    const positions = runFrames(2000)
    expect(positions.length).toBeGreaterThan(5)
    expect(positions.at(-1)).toBe(2000)
    const reducedFrames = positions.length

    glideTo(4000, false)
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 2000 })
    const full = runFrames(now + 3000)
    expect(reducedFrames).toBeLessThan(full.length)
  })
})
