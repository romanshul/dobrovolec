import { renderHook, act } from '@testing-library/react'
import { useSmoothScroll } from './useSmoothScroll'

describe('useSmoothScroll', () => {
  afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = '' })

  it('glides to the section below the header, updates the address and moves focus', () => {
    const section = document.createElement('section')
    section.id = 'c9'
    document.body.append(section)
    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({ top: 1500 } as DOMRect)
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1)
    const jump = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    const { result } = renderHook(() => useSmoothScroll())
    let handled = false
    act(() => { handled = result.current('#c9') })

    expect(handled).toBe(true)
    expect(raf).toHaveBeenCalled()        // animated, frame by frame
    expect(jump).not.toHaveBeenCalled()   // no instant jump
    expect(window.location.hash).toBe('#c9')
    expect(document.activeElement).toBe(section)
  })

  it('reports false for a link to a section that does not exist', () => {
    const { result } = renderHook(() => useSmoothScroll())
    expect(result.current('#missing')).toBe(false)
  })
})
