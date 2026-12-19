import { useEffect, useId, useRef, useState } from 'react'
import { browserShareDeps, preloadQr, shareQr, type ShareDeps, type ShareOutcome } from '../../lib/shareQr'
import { shareLinks } from '../../lib/shareLinks'
import { site } from '../../content/site'

const MESSAGES: Record<ShareOutcome, string> = {
  shared: '',
  cancelled: '',
  copied: 'Посилання скопійовано. Вставте його в повідомлення або завантажте QR-код.',
  downloaded: 'QR-код завантажено.',
}

const LINKS = shareLinks({ url: site.url, title: site.shareTitle })

export default function QrShare({ deps }: { deps?: ShareDeps }) {
  const downloadRef = useRef<HTMLAnchorElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!deps) preloadQr(site.qrPng).catch(() => {})
  }, [deps])

  // Close the panel on Escape or a click outside it
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const currentDeps = () => deps ?? browserShareDeps(() => downloadRef.current?.click())

  async function onShare() {
    const shareDeps = currentDeps()
    // Phones and tablets get the native sheet; desktop gets the panel below
    if (!(shareDeps.preferShareSheet && shareDeps.share)) {
      setMessage('')
      setOpen(o => !o)
      return
    }
    setBusy(true)
    setMessage('')
    const outcome = await shareQr({ url: site.url, title: site.shareTitle, qr: site.qrPng }, shareDeps)
    setMessage(MESSAGES[outcome])
    setBusy(false)
  }

  async function copyImage() {
    const shareDeps = currentDeps()
    try {
      if (!shareDeps.writeImage) throw new Error('Image clipboard unsupported')
      await shareDeps.writeImage(shareDeps.fetchQr(site.qrPng))
      setMessage('QR-код скопійовано. Вставте його в чат: Ctrl+V або ⌘V.')
    } catch {
      setMessage('Не вдалося скопіювати зображення. Завантажте QR-код і надішліть файл.')
    }
  }

  async function copyLink() {
    try {
      await currentDeps().writeText?.(site.url)
      setMessage(MESSAGES.copied)
    } catch {
      setMessage(`Не вдалося скопіювати. Адреса сайту: ${site.url}`)
    }
  }

  return (
    <div className="qr-share" ref={rootRef}>
      <button ref={buttonRef} type="button" className="btn btn-line" onClick={onShare} disabled={busy} aria-expanded={open} aria-controls={panelId}>
        Поділитися QR-кодом
      </button>
      <a ref={downloadRef} className="qr-download" href={site.qrPng} download="fatherson-qr.png">Завантажити QR-код</a>
      {open && (
        <div className="share-panel" id={panelId}>
          <ul className="share-links">
            {LINKS.map(link => (
              <li key={link.id}>
                <a className={`share-link share-${link.id}`} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
              </li>
            ))}
          </ul>
          <div className="share-copy">
            <button type="button" className="share-link" onClick={copyImage}>Копіювати QR-код</button>
            <button type="button" className="share-link" onClick={copyLink}>Копіювати посилання</button>
          </div>
          <p className="share-hint">Месенджери надсилають посилання з обкладинкою сайту. Щоб надіслати саме QR-код, скопіюйте його й вставте в чат.</p>
        </div>
      )}
      <p role="status" className="qr-status">{message}</p>
    </div>
  )
}
