import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

vi.mock('./components/Reader/pdf', () => ({
  loadDocument: vi.fn(() => ({ promise: new Promise(() => {}), destroy: vi.fn() })),
}))

describe('App', () => {
  it('shows the title and the death date in the opening', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Доброволець. Шлях воїна Володимира Дев’яна')
    expect(screen.getByText('15 грудня 2022, Бахмут')).toBeInTheDocument()
  })

  it('renders every chapter heading in story order', () => {
    render(<App />)
    const headings = screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)
    expect(headings[0]).toContain('Руки, що створювали майбутнє')
    expect(headings.some(h => h?.includes('Брат за брата'))).toBe(true)
    expect(headings.at(-1)).toContain('Пам’ять, що живе у слові')
  })

  it('links every menu item to a section that exists on the page', () => {
    const { container } = render(<App />)
    const nav = screen.getByRole('navigation', { name: 'Розділи' })
    const links = within(nav).getAllByRole('link')
    expect(links.map(a => a.textContent)).toEqual(['Історія', 'Кадри', 'Херсонщина', 'Бахмут', 'Побратими', 'Нагороди', 'Книга'])
    for (const a of links) {
      const id = a.getAttribute('href')!.slice(1)
      expect(container.querySelector(`#${id}`), id).not.toBeNull()
    }
  })

  it('renders [[...]] phrases as highlighted marks', () => {
    const { container } = render(<App />)
    const marks = [...container.querySelectorAll('mark')].map(m => m.textContent)
    expect(marks).toContain('любив своїх дітей')
  })

  it('lists the state award with its own badge', () => {
    render(<App />)
    expect(screen.getByText('Державна нагорода')).toBeInTheDocument()
  })
})

describe('mobile menu', () => {
  it('opens and closes from the menu button', async () => {
    const user = userEvent.setup()
    render(<App />)
    const button = screen.getByRole('button', { name: 'Меню' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('gallery viewer', () => {
  it('opens a frame full-screen with its caption and steps to the next one', async () => {
    const user = userEvent.setup()
    render(<App />)
    const frames = screen.getByRole('region', { name: 'Кадри' })
    await user.click(within(frames).getAllByRole('button')[0])
    const dialog = screen.getByRole('dialog', { name: 'Перегляд' })
    expect(dialog).toHaveAttribute('open')
    expect(within(dialog).getByText('Володимир у сосновому лісі, у кепці з тризубом і з автоматом')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Наступне' }))
    expect(within(dialog).getByText('Володимир у камуфляжній куртці усміхається, позаду туманна вулиця')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Закрити' }))
    expect(dialog).not.toHaveAttribute('open')
  })
})

describe('book reader', () => {
  it('opens the reader with a download link when «Читати онлайн» is pressed', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getAllByRole('button', { name: 'Читати онлайн' })[0])
    const reader = await screen.findByRole('dialog', { name: 'Читати книгу «Доброволець»' })
    expect(reader).toHaveAttribute('open')
    expect(within(reader).getByRole('link', { name: 'Завантажити PDF' })).toHaveAttribute('href', '/book/dobrovolets.pdf')
  })
})
