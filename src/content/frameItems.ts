import { frames } from './media'
import { onlyPublished } from './publish'
import type { LightboxItem } from '../components/Lightbox/types'

export const visible = onlyPublished(frames)
export const frameItems: LightboxItem[] = visible.map(f =>
  f.kind === 'video'
    ? { type: 'video', src: f.src, poster: f.poster, alt: f.alt, caption: f.caption }
    : { type: 'image', src: f.src, alt: f.alt, caption: f.caption },
)
