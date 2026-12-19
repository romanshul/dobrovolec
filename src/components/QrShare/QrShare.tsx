import { useEffect, useRef, useState } from 'react'
import { browserShareDeps, preloadQr, shareQr, type ShareDeps, type ShareOutcome } from '../../lib/shareQr'
import { site } from '../../content/site'

const MESSAGES: Record<ShareOutcome, string> = {
  shared: '',
  cancelled: '',
  copied: 'Посилання скопійовано. Вставте його в повідомлення або завантажте QR-код.',
  downloaded: 'QR-код завантажено.',
}

export default function QrShare({ deps }: { deps?: ShareDeps }) {
  const downloadRef = useRef<HTMLAnchorElement>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!deps) preloadQr(site.qrPng).catch(() => {})
  }, [deps])

  async function onShare() {
    setBusy(true)
    setMessage('')
    const shareDeps = deps ?? browserShareDeps(() => downloadRef.current?.click())
    const outcome = await shareQr({ url: site.url, title: site.shareTitle, qr: site.qrPng }, shareDeps)
    setMessage(MESSAGES[outcome])
    setBusy(false)
  }

  return (
    <div className="qr-share">
      <button type="button" className="btn btn-line" onClick={onShare} disabled={busy}>Поділитися QR-кодом</button>
      <a ref={downloadRef} className="qr-download" href={site.qrPng} download="fatherson-qr.png">Завантажити QR-код</a>
      <p role="status" className="qr-status">{message}</p>
    </div>
  )
}
