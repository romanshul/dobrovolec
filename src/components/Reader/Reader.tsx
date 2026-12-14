import { useCallback, useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import 'pdfjs-dist/web/pdf_viewer.css'
import './reader.css'
import { loadDocument } from './pdf'
import ReaderPage from './ReaderPage'
import { site } from '../../content/site'

interface ReaderProps {
  onClose: () => void
  startPage?: number
}

export default function Reader({ onClose, startPage = 1 }: ReaderProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [failed, setFailed] = useState(false)
  const [current, setCurrent] = useState(startPage)

  useEffect(() => {
    const dlg = dialogRef.current
    if (dlg && !dlg.open) dlg.showModal()
    // showModal focuses the first control; start on «Закрити» so Enter or Space never triggers a download
    closeRef.current?.focus()
  }, [])

  useEffect(() => {
    let alive = true
    const book = loadDocument(site.book.pdf)
    book.promise
      .then(d => { if (alive) setDoc(d) })
      .catch(() => { if (alive) setFailed(true) })
    return () => { alive = false; book.destroy() }
  }, [])

  // Jump to the requested page once the pages exist
  useEffect(() => {
    if (!doc || !scrollRoot || startPage <= 1) return
    scrollRoot.querySelector<HTMLElement>(`[aria-label="Сторінка ${startPage}"]`)?.scrollIntoView()
  }, [doc, scrollRoot, startPage])

  const onVisible = useCallback((n: number) => setCurrent(n), [])

  return (
    <dialog ref={dialogRef} className="reader" aria-label="Читати книгу «Доброволець»" onClose={onClose}>
      <div className="reader-bar">
        <p className="reader-title">{site.book.title}</p>
        <p className="reader-count" aria-live="polite">
          {doc ? `Сторінка ${current} з ${doc.numPages}` : failed ? 'Не вдалося відкрити книгу' : 'Відкриваємо книгу…'}
        </p>
        <a className="reader-btn" href={site.book.pdf} download>Завантажити PDF</a>
        <button type="button" ref={closeRef} className="reader-btn" onClick={() => dialogRef.current?.close()}>Закрити</button>
      </div>
      <div className="reader-scroll" ref={setScrollRoot}>
        {failed && (
          <p className="reader-error">Не вдалося відкрити книгу в браузері. <a href={site.book.pdf}>Відкрити PDF напряму</a>.</p>
        )}
        {doc && Array.from({ length: doc.numPages }, (_, i) => (
          <ReaderPage key={i + 1} doc={doc} pageNumber={i + 1} scrollRoot={scrollRoot} onVisible={onVisible} />
        ))}
      </div>
    </dialog>
  )
}
