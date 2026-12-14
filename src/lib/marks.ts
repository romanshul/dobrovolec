export interface MarkSegment {
  text: string
  mark: boolean
}

// Content marks highlighted phrases as [[...]]; turn them into renderable segments
export function parseMarks(input: string): MarkSegment[] {
  const segments: MarkSegment[] = []
  const pattern = /\[\[(.+?)\]\]/g
  let last = 0
  for (const match of input.matchAll(pattern)) {
    const start = match.index ?? 0
    if (start > last) segments.push({ text: input.slice(last, start), mark: false })
    segments.push({ text: match[1], mark: true })
    last = start + match[0].length
  }
  if (last < input.length) segments.push({ text: input.slice(last), mark: false })
  return segments
}
