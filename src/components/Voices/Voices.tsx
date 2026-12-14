import Marked from '../ui/Marked'
import Reveal from '../ui/Reveal'
import { onlyPublished } from '../../content/publish'
import type { Voice } from '../../content/types'

export default function Voices({ items }: { items: Voice[] }) {
  const shown = onlyPublished(items)
  if (!shown.length) return null
  return (
    <section className="chapter" id="voices">
      <div className="wrap">
        <Reveal as="h2">Слово побратимів</Reveal>
        <Reveal group className="voices">
          {shown.map(v => (
            <div className="voice" key={v.author + v.text.slice(0, 12)}>
              <blockquote><Marked text={v.text} /></blockquote>
              <cite>{v.author}</cite>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
