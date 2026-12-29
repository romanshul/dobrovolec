import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Reader from './Reader'

// pdf.js needs a real canvas; pages are replaced by labelled placeholders
vi.mock('./pdf', () => ({ loadDocument: () => ({ promise: Promise.resolve({ numPages: 174 }), destroy: () => {} }) }))
vi.mock('./ReaderPage', () => ({
  default: ({ pageNumber }: { pageNumber: number }) => <div role="group" aria-label={`Сторінка ${pageNumber}`} />,
}))

const scrolledTo: string[] = []

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.removeAttribute('open') }
  Element.prototype.scrollIntoView = function (this: Element) { scrolledTo.push(this.getAttribute('aria-label') ?? '') }
})

beforeEach(() => { scrolledTo.length = 0 })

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

describe('Reader page navigation', () => {
  const lastJump = () => scrolledTo.at(-1)

  it('goes to the page typed into the page field', async () => {
    render(<Reader onClose={() => {}} />)
    const field = await screen.findByRole('spinbutton', { name: 'Номер сторінки' })
    await userEvent.clear(field)
    await userEvent.type(field, '87{Enter}')
    expect(lastJump()).toBe('Сторінка 87')
  })

  it('keeps a typed page within the book', async () => {
    render(<Reader onClose={() => {}} />)
    const field = await screen.findByRole('spinbutton', { name: 'Номер сторінки' })
    await userEvent.clear(field)
    await userEvent.type(field, '999{Enter}')
    expect(lastJump()).toBe('Сторінка 174')
  })

  it('moves to the next and previous page with the arrow buttons', async () => {
    render(<Reader onClose={() => {}} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Наступна сторінка' }))
    expect(lastJump()).toBe('Сторінка 2')
    await userEvent.click(screen.getByRole('button', { name: 'Попередня сторінка' }))
    expect(lastJump()).toBe('Сторінка 1')
  })

  it('jumps through the book with the page slider', async () => {
    render(<Reader onClose={() => {}} />)
    const slider = await screen.findByRole('slider', { name: 'Перейти до сторінки' })
    expect(slider).toHaveAttribute('max', '174')
    fireEvent.change(slider, { target: { value: '120' } })
    expect(lastJump()).toBe('Сторінка 120')
  })
})
