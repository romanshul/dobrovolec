// The web PDF starts with the cover, so printed page N is PDF page N + 1
export function pdfPageForBookPage(bookPage: number): number {
  return bookPage + 1
}
