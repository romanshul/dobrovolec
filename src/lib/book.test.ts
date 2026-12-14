import { pdfPageForBookPage } from './book'

describe('pdfPageForBookPage', () => {
  it('shifts by one because the cover is PDF page 1', () => {
    expect(pdfPageForBookPage(102)).toBe(103)
  })

  it('maps the title page (book page 1) to PDF page 2', () => {
    expect(pdfPageForBookPage(1)).toBe(2)
  })
})
