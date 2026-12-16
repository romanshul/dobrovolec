import { render, screen } from '@testing-library/react'
import Voices from './Voices'

describe('Voices', () => {
  it('does not render a testimony that is not yet published', () => {
    render(<Voices items={[
      { text: 'Публічні слова', author: 'Побратим А' },
      { text: 'Слова без згоди', author: 'Побратим Б', published: false },
    ]} />)
    expect(screen.getByText('Побратим А')).toBeInTheDocument()
    expect(screen.queryByText('Побратим Б')).not.toBeInTheDocument()
  })
})

describe('Voices paragraphs', () => {
  it('splits a long testimony into separate paragraphs on blank lines', () => {
    const { container } = render(<Voices items={[{ text: 'Перший абзац.\n\nДругий абзац.', author: 'Побратим В' }]} />)
    const paragraphs = container.querySelectorAll('blockquote p')
    expect([...paragraphs].map(p => p.textContent)).toEqual(['Перший абзац.', 'Другий абзац.'])
  })
})
