import { useEffect, useRef, useState } from 'react'
import { TextLayer, type PDFDocumentProxy, type RenderTask } from 'pdfjs-dist'

interface ReaderPageProps {
  doc: PDFDocumentProxy
  pageNumber: number
  scrollRoot: HTMLElement | null
  onVisible: (pageNumber: number) => void
}

// One page: renders canvas + selectable text when near the viewport, frees memory when far away
export default function ReaderPage({ doc, pageNumber, scrollRoot, onVisible }: ReaderPageProps) {
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const box = boxRef.current
    if (!box || !scrollRoot) return
    const nearIO = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root: scrollRoot, rootMargin: '1200px 0px' })
    const seenIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) onVisible(pageNumber) }, { root: scrollRoot, threshold: 0.5 })
    nearIO.observe(box)
    seenIO.observe(box)
    return () => { nearIO.disconnect(); seenIO.disconnect() }
  }, [scrollRoot, pageNumber, onVisible])

  useEffect(() => {
    if (!near) return
    let cancelled = false
    let renderTask: RenderTask | null = null
    let textLayer: TextLayer | null = null
    const canvas = canvasRef.current
    const textBox = textRef.current
    const box = boxRef.current
    ;(async () => {
      if (!canvas || !textBox || !box) return
      const page = await doc.getPage(pageNumber)
      if (cancelled) return
      const base = page.getViewport({ scale: 1 })
      const cssScale = box.clientWidth / base.width
      const viewport = page.getViewport({ scale: cssScale })
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(viewport.width * dpr)
      canvas.height = Math.floor(viewport.height * dpr)
      renderTask = page.render({
        canvas,
        viewport: page.getViewport({ scale: cssScale * dpr }),
      })
      await renderTask.promise.catch(() => undefined)
      if (cancelled) return
      textBox.replaceChildren()
      textBox.style.setProperty('--scale-factor', String(cssScale))
      textLayer = new TextLayer({ textContentSource: page.streamTextContent(), container: textBox, viewport })
      await textLayer.render().catch(() => undefined)
    })()
    return () => {
      cancelled = true
      renderTask?.cancel()
      textLayer?.cancel()
      // Release the bitmap when the page scrolls far away
      if (canvas) { canvas.width = 0; canvas.height = 0 }
      textBox?.replaceChildren()
    }
  }, [near, doc, pageNumber])

  return (
    <div className="reader-page" ref={boxRef} aria-label={`Сторінка ${pageNumber}`} role="group">
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="textLayer" ref={textRef} />
    </div>
  )
}
