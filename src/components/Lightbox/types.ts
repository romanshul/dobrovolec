export interface LightboxItem {
  type: 'image' | 'video'
  src: string
  poster?: string
  alt: string
  caption: string
}

export type OpenLightbox = (items: LightboxItem[], index: number) => void
