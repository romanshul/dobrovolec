import { useEffect, useRef } from 'react'
import type { LightboxItem } from './types'

interface LightboxProps {
  items: LightboxItem[]
  index: number | null
  onIndex: (index: number) => void
  onClose: () => void
}

// Full-screen viewer for photos and videos built on the native <dialog>
export default function Lightbox({ items, index, onIndex, onClose }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const open = index !== null

  useEffect(() => {
    const dlg = ref.current
    if (!dlg) return
    if (open && !dlg.open) dlg.showModal()
    if (!open && dlg.open) dlg.close()
  }, [open])

  const step = (d: number) => {
    if (index === null || !items.length) return
    onIndex((index + d + items.length) % items.length)
  }
  const item = index !== null ? items[index] : null

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label="Перегляд"
      onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) ref.current?.close() }}
      onKeyDown={e => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
    >
      <div className="stage">
        {item?.type === 'video' && <video key={item.src} src={item.src} poster={item.poster} controls autoPlay playsInline />}
        {item?.type === 'image' && <img key={item.src} src={item.src} alt={item.alt} />}
      </div>
      <div className="bar">
        <p>{item?.caption}</p>
        <button type="button" onClick={() => step(-1)}>Попереднє</button>
        <button type="button" onClick={() => step(1)}>Наступне</button>
        <button type="button" onClick={() => ref.current?.close()}>Закрити</button>
      </div>
    </dialog>
  )
}
