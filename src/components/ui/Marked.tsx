import { parseMarks } from '../../lib/marks'

interface MarkedProps {
  text: string
  yellow?: boolean
}

// Renders text with [[...]] phrases as highlighter marks
export default function Marked({ text, yellow }: MarkedProps) {
  return (
    <>
      {parseMarks(text).map((seg, i) =>
        seg.mark ? <mark key={i} className={yellow ? 'yellow' : undefined}>{seg.text}</mark> : <span key={i}>{seg.text}</span>,
      )}
    </>
  )
}
