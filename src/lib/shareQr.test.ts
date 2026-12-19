import { shareQr, type ShareDeps } from './shareQr'

const png = new Blob(['png'], { type: 'image/png' })
const target = { url: 'https://fatherson.com.ua/', title: 'Доброволець', qr: '/qr/fatherson-qr.png' }

function deps(overrides: Partial<ShareDeps> = {}): ShareDeps {
  return {
    share: undefined,
    preferShareSheet: true,
    canShare: undefined,
    writeText: undefined,
    fetchQr: async () => png,
    download: vi.fn(),
    ...overrides,
  }
}

describe('shareQr', () => {
  it('shares the QR image as a file when the device supports sharing files', async () => {
    const share = vi.fn(async (_data: ShareData) => {})
    const result = await shareQr(target, deps({ share, canShare: () => true }))
    expect(result).toBe('shared')
    const data = share.mock.calls[0][0]
    expect(data.files?.[0].name).toBe('fatherson-qr.png')
    expect(data.files?.[0].type).toBe('image/png')
    expect(data.text).toContain(target.url)
  })

  it('shares only the link when files cannot be shared', async () => {
    const share = vi.fn(async () => {})
    const result = await shareQr(target, deps({ share, canShare: () => false }))
    expect(result).toBe('shared')
    expect(share).toHaveBeenCalledWith({ title: target.title, url: target.url })
  })

  it('reports a cancelled share sheet without falling back', async () => {
    const writeText = vi.fn(async () => {})
    const share = vi.fn(async () => { throw new DOMException('cancel', 'AbortError') })
    const result = await shareQr(target, deps({ share, canShare: () => true, writeText }))
    expect(result).toBe('cancelled')
    expect(writeText).not.toHaveBeenCalled()
  })

  it('copies the link when the share sheet is not available', async () => {
    const writeText = vi.fn(async () => {})
    const result = await shareQr(target, deps({ writeText }))
    expect(result).toBe('copied')
    expect(writeText).toHaveBeenCalledWith(target.url)
  })

  it('downloads the QR image when neither sharing nor copying works', async () => {
    const download = vi.fn()
    const writeText = vi.fn(async () => { throw new Error('denied') })
    const result = await shareQr(target, deps({ writeText, download }))
    expect(result).toBe('downloaded')
    expect(download).toHaveBeenCalled()
  })

  it('copies the link on desktop even when a share sheet exists', async () => {
    const share = vi.fn(async () => {})
    const writeText = vi.fn(async () => {})
    const result = await shareQr(target, deps({ share, canShare: () => true, writeText, preferShareSheet: false }))
    expect(result).toBe('copied')
    expect(share).not.toHaveBeenCalled()
  })
})
