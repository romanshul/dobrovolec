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
