import Reveal from '../ui/Reveal'
import { visible, frameItems } from '../../content/frameItems'
import type { OpenLightbox } from '../Lightbox/types'


export default function Frames({ onOpen }: { onOpen: OpenLightbox }) {
  return (
    <section className="frames" id="frames" aria-labelledby="frames-title">
      <div className="wrap">
        <Reveal as="h2" id="frames-title">Кадри</Reveal>
        <Reveal as="p" className="hint">Фото і відео, які зберегли рідні та побратими. Гортайте вбік, натисніть, щоб відкрити.</Reveal>
      </div>
      <Reveal group className="strip">
        {visible.map((f, i) =>
          f.kind === 'video' ? (
            <button key={f.src} type="button" className={f.vertical ? 'tile video vertical' : 'tile video'} onClick={() => onOpen(frameItems, i)}>
              <img src={f.poster} alt="" width={f.posterWidth} height={f.posterHeight} loading="lazy" />
              <span className="play" aria-hidden="true" />
              <span className="cap">{f.caption}</span>
            </button>
          ) : (
            <button key={f.src} type="button" className="tile" onClick={() => onOpen(frameItems, i)}>
              <img src={f.src} alt={f.alt} width={f.width} height={f.height} loading="lazy" />
            </button>
          ),
        )}
      </Reveal>
    </section>
  )
}
