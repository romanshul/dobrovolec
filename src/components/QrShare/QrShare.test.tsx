import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import QrShare from './QrShare'
import type { ShareDeps } from '../../lib/shareQr'

const baseDeps = (overrides: Partial<ShareDeps>): ShareDeps => ({
  preferShareSheet: false,
  fetchQr: async () => new Blob(['png'], { type: 'image/png' }),
  download: vi.fn(),
  ...overrides,
})

const shareButton = () => screen.getByRole('button', { name: 'Поділитися QR-кодом' })

describe('QrShare', () => {
  it('offers the QR image as a download', () => {
    render(<QrShare />)
    const link = screen.getByRole('link', { name: 'Завантажити QR-код' })
    expect(link).toHaveAttribute('href', '/qr/fatherson-qr.png')
    expect(link).toHaveAttribute('download')
  })

  it('opens a share panel with messenger links on desktop', async () => {
    render(<QrShare deps={baseDeps({})} />)
    await userEvent.click(shareButton())
    expect(shareButton()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Telegram' })).toHaveAttribute('href', expect.stringContaining('t.me/share/url'))
    expect(screen.getByRole('link', { name: 'Viber' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'WhatsApp' })).toBeInTheDocument()
  })

  it('closes the share panel with Escape and returns focus to the button', async () => {
    render(<QrShare deps={baseDeps({})} />)
    await userEvent.click(shareButton())
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('link', { name: 'Telegram' })).not.toBeInTheDocument()
    expect(shareButton()).toHaveFocus()
  })

  it('copies the QR image so it can be pasted into a chat', async () => {
    const writeImage = vi.fn(async () => {})
    render(<QrShare deps={baseDeps({ writeImage })} />)
    await userEvent.click(shareButton())
    await userEvent.click(screen.getByRole('button', { name: 'Копіювати QR-код' }))
    expect(writeImage).toHaveBeenCalled()
    expect(await screen.findByRole('status')).toHaveTextContent('QR-код скопійовано')
  })

  it('copies the site link from the panel', async () => {
    const writeText = vi.fn(async () => {})
    render(<QrShare deps={baseDeps({ writeText })} />)
    await userEvent.click(shareButton())
    await userEvent.click(screen.getByRole('button', { name: 'Копіювати посилання' }))
    expect(writeText).toHaveBeenCalledWith('https://fatherson.com.ua/')
    expect(await screen.findByRole('status')).toHaveTextContent('Посилання скопійовано')
  })

  it('opens the system share sheet on touch devices instead of the panel', async () => {
    const share = vi.fn(async () => {})
    render(<QrShare deps={baseDeps({ preferShareSheet: true, share, canShare: () => true })} />)
    await userEvent.click(shareButton())
    expect(share).toHaveBeenCalled()
    expect(screen.queryByRole('link', { name: 'Telegram' })).not.toBeInTheDocument()
  })
})
