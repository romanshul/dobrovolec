import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import QrShare from './QrShare'
import type { ShareDeps } from '../../lib/shareQr'

const baseDeps = (overrides: Partial<ShareDeps>): ShareDeps => ({
  preferShareSheet: true,
  fetchQr: async () => new Blob(['png'], { type: 'image/png' }),
  download: vi.fn(),
  ...overrides,
})

describe('QrShare', () => {
  it('offers the QR image as a download', () => {
    render(<QrShare />)
    const link = screen.getByRole('link', { name: 'Завантажити QR-код' })
    expect(link).toHaveAttribute('href', '/qr/fatherson-qr.png')
    expect(link).toHaveAttribute('download')
  })

  it('announces that the link was copied when sharing falls back to the clipboard', async () => {
    const writeText = vi.fn(async () => {})
    render(<QrShare deps={baseDeps({ writeText })} />)
    await userEvent.click(screen.getByRole('button', { name: 'Поділитися QR-кодом' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Посилання скопійовано')
    expect(writeText).toHaveBeenCalledWith('https://fatherson.com.ua/')
  })
})
