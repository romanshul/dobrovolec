// Text fields may contain [[...]] to highlight a phrase (rendered as <mark>)

export interface Publishable {
  // Unset means published; set false to hold content back until the family consents
  published?: boolean
}

export interface Photo {
  src: string
  alt: string
  width: number
  height: number
}

export type Block =
  | { type: 'cards'; items: { title?: string; text: string }[] }
  | { type: 'notes'; items: { tab: string; tone: 'olive' | 'slate'; text: string }[] }
  | { type: 'flow'; items: { head: string; body: string }[] }
  | { type: 'quote'; text: string; highlight?: boolean }
  | { type: 'letter'; text: string }
  | { type: 'route'; stops: { name: string; home?: boolean }[]; label: string }
  | { type: 'aside'; text: string }
  | { type: 'steps'; items: { title: string; text: string; lit?: boolean }[] }
  | { type: 'ledger'; columns: [string, string]; rows: { label: string; cells: [string, string] }[]; verdict: { label: string; text: string } }
  | { type: 'hardships'; intro: string; items: { name: string; text: string }[]; outro: string }
  | { type: 'timeline'; items: { when: string; text: string }[]; promise: string }

export interface Chapter {
  id: string
  num: number
  label: string
  title: string
  accent?: string
  blocks: Block[]
  photo?: Photo
  // Photo on the left instead of the right
  photoFirst?: boolean
}

export interface Voice extends Publishable {
  text: string
  author: string
}

export interface Pillar {
  title: string
  text: string
}

export type Frame = Publishable &
  (
    | { kind: 'photo'; src: string; alt: string; caption: string; width: number; height: number }
    | { kind: 'video'; src: string; poster: string; posterWidth: number; posterHeight: number; alt: string; caption: string; vertical: boolean }
  )

export interface Award {
  slug: string
  title: string
  kind: 'state' | 'civic' | 'cossack'
  text: string
  img: string
  width: number
  height: number
}
