import Reveal from '../ui/Reveal'
import { awards } from '../../content/media'
import type { LightboxItem, OpenLightbox } from '../Lightbox/types'

const items: LightboxItem[] = awards.map(a => ({ type: 'image', src: a.img, alt: a.title, caption: `${a.title}. ${a.text}` }))

export default function Awards({ onOpen }: { onOpen: OpenLightbox }) {
  return (
    <section className="awards-band" id="awards" aria-labelledby="awards-title">
      <div className="wrap">
        <Reveal as="h2" id="awards-title">Нагороди</Reveal>
        <Reveal group className="awards">
          {awards.map((a, i) => (
            <figure className="award" key={a.slug}>
              <button type="button" className="tile" onClick={() => onOpen(items, i)}>
                <img src={a.img} alt={a.title} width={a.width} height={a.height} loading="lazy" />
              </button>
              <figcaption>
                <b>{a.title}</b>
                {a.kind === 'state' && <span className="state">Державна нагорода</span>}
                <span>{a.text}</span>
              </figcaption>
            </figure>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
