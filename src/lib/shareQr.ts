export type ShareOutcome = 'shared' | 'cancelled' | 'copied' | 'downloaded'

export interface ShareTarget {
  url: string
  title: string
  qr: string
}

// Browser capabilities are injected so the fallback chain can be tested
export interface ShareDeps {
  share?: (data: ShareData) => Promise<void>
  // Desktop share popovers are easy to miss, so only touch devices get the share sheet
  preferShareSheet: boolean
  canShare?: (data: ShareData) => boolean
  writeText?: (text: string) => Promise<void>
  // Takes a pending blob: Safari only allows clipboard writes started inside the click
  writeImage?: (png: Promise<Blob>) => Promise<void>
  fetchQr: (src: string) => Promise<Blob>
  download: () => void
}

const isAbort = (e: unknown) => e instanceof DOMException && e.name === 'AbortError'

async function qrFile(target: ShareTarget, deps: ShareDeps): Promise<File | null> {
  try {
    const blob = await deps.fetchQr(target.qr)
    return new File([blob], 'fatherson-qr.png', { type: 'image/png' })
  } catch {
    return null
  }
}

// Share sheet with the QR image, then link only, then clipboard, then download
export async function shareQr(target: ShareTarget, deps: ShareDeps): Promise<ShareOutcome> {
  if (deps.share && deps.preferShareSheet) {
    const file = await qrFile(target, deps)
    const withFile: ShareData | null = file ? { files: [file], title: target.title, text: `${target.title}\n${target.url}` } : null
    const data = withFile && deps.canShare?.(withFile) ? withFile : { title: target.title, url: target.url }
    try {
      await deps.share(data)
      return 'shared'
    } catch (e) {
      if (isAbort(e)) return 'cancelled'
    }
  }
  if (deps.writeText) {
    try {
      await deps.writeText(target.url)
      return 'copied'
    } catch {
      // Clipboard can be denied outside a secure context; fall through to download
    }
  }
  deps.download()
  return 'downloaded'
}

// Cached so the share sheet opens within the tap gesture instead of after a network wait
let qrBlob: Promise<Blob> | undefined

export function preloadQr(src: string): Promise<Blob> {
  qrBlob ??= fetch(src).then(res => {
    if (!res.ok) throw new Error(`QR fetch failed: ${res.status}`)
    return res.blob()
  })
  qrBlob.catch(() => { qrBlob = undefined })
  return qrBlob
}

export function browserShareDeps(download: () => void): ShareDeps {
  const nav = typeof navigator === 'undefined' ? undefined : navigator
  return {
    share: nav?.share ? data => nav.share(data) : undefined,
    preferShareSheet: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches,
    canShare: nav?.canShare ? data => nav.canShare(data) : undefined,
    writeText: nav?.clipboard?.writeText ? text => nav.clipboard.writeText(text) : undefined,
    writeImage: nav?.clipboard?.write && typeof ClipboardItem !== 'undefined'
      ? png => nav.clipboard.write([new ClipboardItem({ 'image/png': png })])
      : undefined,
    fetchQr: preloadQr,
    download,
  }
}
