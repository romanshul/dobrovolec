import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = workerUrl

export interface LoadedBook {
  promise: Promise<PDFDocumentProxy>
  destroy: () => void
}

// Range requests let the first pages appear before the whole file has downloaded
export function loadDocument(url: string): LoadedBook {
  const task = getDocument({ url, disableAutoFetch: true })
  return { promise: task.promise, destroy: () => { void task.destroy() } }
}
