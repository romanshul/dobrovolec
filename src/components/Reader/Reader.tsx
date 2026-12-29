import { useCallback, useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import 'pdfjs-dist/web/pdf_viewer.css'
import './reader.css'
import { loadDocument } from './pdf'
import ReaderPage from './ReaderPage'
import { site } from '../../content/site'

// Keys that should scroll the book even while focus sits on a toolbar control.
// Space is left out: on a button it must still press the button.
const SCROLL_KEYS: Record<string, (el: HTMLElement) => number> = {
  ArrowDown: el => el.scrollTop + 60,
  ArrowUp: el => el.scrollTop - 60,
  PageDown: el => el.scrollTop + el.clientHeight * 0.9,
  PageUp: el => el.scrollTop - el.clientHeight * 0.9,
  Home: () => 0,
  End: el => el.scrollHeight,
}

interface ReaderProps {
  onClose: () => void
  startPage?: number
}

export default function Reader({ onClose, startPage = 1 }: ReaderProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null)
  // Same element as scrollRoot; the ref is what key handlers scroll
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const attachScroll = useCallback((el: HTMLDivElement | null) => {
    scrollRef.current = el
    setScrollRoot(el)
  }, [])
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [failed, setFailed] = useState(false)
  const [current, setCurrent] = useState(startPage)

  useEffect(() => {
    const dlg = dialogRef.current
    if (dlg && !dlg.open) dlg.showModal()
    // Lock the site behind the reader: no second scrollbar, no scrolling the page underneath
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => { root.style.overflow = before }
  }, [])

  // showModal focuses the first control; move focus to the pages so arrows, PageDown and Space scroll the book
  // (and Enter or Space can never trigger the download link)
  useEffect(() => {
    scrollRoot?.focus({ preventScroll: true })
  }, [scrollRoot])

  function onKeyDown(e: React.KeyboardEvent) {
    const scroll = SCROLL_KEYS[e.key]
    const el = scrollRef.current
    // The page field and slider use arrows, Home and End themselves
    if (!scroll || !el || e.target === el || e.target instanceof HTMLInputElement || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    el.scrollTop = Math.max(0, Math.min(scroll(el), el.scrollHeight))
  }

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

  // Typed page number while the field is being edited; null shows the current page
  const [draft, setDraft] = useState<string | null>(null)

  function goTo(n: number) {
    if (!doc || Number.isNaN(n)) return
    const page = Math.min(Math.max(1, Math.round(n)), doc.numPages)
    scrollRef.current?.querySelector<HTMLElement>(`[aria-label="Сторінка ${page}"]`)?.scrollIntoView({ block: 'start' })
    setCurrent(page)
  }

  function commitDraft() {
    if (draft !== null && draft.trim() !== '') goTo(Number(draft))
    setDraft(null)
  }

  return (
    <dialog ref={dialogRef} className="reader" aria-label="Читати книгу «Доброволець»" onClose={onClose} onKeyDown={onKeyDown}>
      <div className="reader-bar">
        <p className="reader-title">{site.book.title}</p>
        {!doc && <p className="reader-count" aria-live="polite">{failed ? 'Не вдалося відкрити книгу' : 'Відкриваємо книгу…'}</p>}
        <a className="reader-btn" href={site.book.pdf} download>Завантажити PDF</a>
        <button type="button" className="reader-btn" onClick={() => dialogRef.current?.close()}>Закрити</button>
      </div>
      <div className="reader-scroll" ref={attachScroll} tabIndex={0} role="region" aria-label="Сторінки книги">
        {failed && (
          <p className="reader-error">Не вдалося відкрити книгу в браузері. <a href={site.book.pdf}>Відкрити PDF напряму</a>.</p>
        )}
        {doc && Array.from({ length: doc.numPages }, (_, i) => (
          <ReaderPage key={i + 1} doc={doc} pageNumber={i + 1} scrollRoot={scrollRoot} onVisible={onVisible} />
        ))}
      </div>
      {doc && (
        <nav className="reader-nav" aria-label="Перехід по сторінках">
          <button type="button" className="reader-btn reader-step" aria-label="Попередня сторінка" onClick={() => goTo(current - 1)} disabled={current <= 1}>‹</button>
          <input
            type="range"
            className="reader-slider"
            min={1}
            max={doc.numPages}
            value={current}
            aria-label="Перейти до сторінки"
            aria-valuetext={`Сторінка ${current} з ${doc.numPages}`}
            onChange={e => goTo(Number(e.target.value))}
          />
          <label className="reader-page-field">
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={doc.numPages}
              value={draft ?? String(current)}
              aria-label="Номер сторінки"
              onFocus={e => e.target.select()}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') commitDraft() }}
              onBlur={commitDraft}
            />
            <span aria-hidden="true">з {doc.numPages}</span>
          </label>
          <button type="button" className="reader-btn reader-step" aria-label="Наступна сторінка" onClick={() => goTo(current + 1)} disabled={current >= doc.numPages}>›</button>
        </nav>
      )}
    </dialog>
  )
}
