import { fireEvent, render, screen } from '@testing-library/react'
import Reader from './Reader'

// pdf.js needs a real canvas; these tests only cover keyboard handling
vi.mock('./pdf', () => ({ loadDocument: () => ({ promise: new Promise(() => {}), destroy: () => {} }) }))
vi.mock('./ReaderPage', () => ({ default: () => null }))

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.removeAttribute('open') }
})

function pages() {
  const el = screen.getByRole('region', { name: 'Сторінки книги' })
  Object.defineProperty(el, 'clientHeight', { configurable: true, value: 600 })
  Object.defineProperty(el, 'scrollHeight', { configurable: true, value: 10000 })
  return el
}

describe('Reader keyboard scrolling', () => {
  it('focuses the pages on open so the keyboard scrolls the book', () => {
    render(<Reader onClose={() => {}} />)
    expect(pages()).toHaveFocus()
  })

  it('scrolls the book with PageDown even when the toolbar has focus', () => {
    render(<Reader onClose={() => {}} />)
    const el = pages()
    const close = screen.getByRole('button', { name: 'Закрити' })
    close.focus()
    fireEvent.keyDown(close, { key: 'PageDown' })
    expect(el.scrollTop).toBeGreaterThan(0)
  })

  it('jumps to the end and back with End and Home from the toolbar', () => {
    render(<Reader onClose={() => {}} />)
    const el = pages()
    const close = screen.getByRole('button', { name: 'Закрити' })
    fireEvent.keyDown(close, { key: 'End' })
    expect(el.scrollTop).toBe(10000)
    fireEvent.keyDown(close, { key: 'Home' })
    expect(el.scrollTop).toBe(0)
  })

  it('leaves Space on a toolbar button alone so it still presses the button', () => {
    render(<Reader onClose={() => {}} />)
    const el = pages()
    const close = screen.getByRole('button', { name: 'Закрити' })
    fireEvent.keyDown(close, { key: ' ' })
    expect(el.scrollTop).toBe(0)
  })
})
