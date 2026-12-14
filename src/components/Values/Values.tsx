import Reveal from '../ui/Reveal'
import { pillars } from '../../content/chapters'

export default function Values() {
  return (
    <section className="chapter" id="values">
      <div className="wrap">
        <Reveal as="h2">Стрижень українського воїна</Reveal>
        <Reveal group className="pillars">
          {pillars.map(p => <div className="pillar" key={p.title}><h3>{p.title}</h3>{p.text}</div>)}
        </Reveal>
      </div>
    </section>
  )
}
