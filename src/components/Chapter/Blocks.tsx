import Marked from '../ui/Marked'
import Reveal from '../ui/Reveal'
import type { Block } from '../../content/types'

// One renderer per content block type; markup and class names match the approved prototype
export default function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'cards':
      return (
        <Reveal group className="cards">
          {block.items.map((c, i) => (
            <div className="card" key={i}>
              {c.title && <h3>{c.title}</h3>}
              <p><Marked text={c.text} /></p>
            </div>
          ))}
        </Reveal>
      )
    case 'notes':
      return (
        <Reveal group className="notes">
          {block.items.map((n, i) => (
            <div className="note" key={i}>
              <span className={n.tone === 'slate' ? 'tab slate' : 'tab'}>{n.tab}</span>
              <p><Marked text={n.text} yellow /></p>
            </div>
          ))}
        </Reveal>
      )
    case 'flow':
      return (
        <Reveal as="ol" group className="flow">
          {block.items.map((s, i) => (
            <li key={i}><div className="head">{s.head}</div><div className="body">{s.body}</div></li>
          ))}
        </Reveal>
      )
    case 'quote':
      return (
        <Reveal as="p" className="bigquote">
          {block.highlight ? <mark className="yellow">{block.text}</mark> : block.text}
        </Reveal>
      )
    case 'letter':
      return <Reveal as="p" className="letter">{block.text}</Reveal>
    case 'route':
      return (
        <Reveal as="ol" group className="route" aria-label={block.label}>
          {block.stops.map(s => <li key={s.name} className={s.home ? 'home' : undefined}>{s.name}</li>)}
        </Reveal>
      )
    case 'aside':
      return <Reveal as="p" className="aside"><Marked text={block.text} /></Reveal>
    case 'steps':
      return (
        <Reveal as="ol" group className="steps">
          {block.items.map(s => (
            <li key={s.title} className={s.lit ? 'lit' : undefined}><h3>{s.title}</h3><Marked text={s.text} yellow /></li>
          ))}
        </Reveal>
      )
    case 'ledger':
      return (
        <Reveal className="table-wrap">
          <table>
            <thead>
              <tr><th scope="col"><span className="sr-only">Характеристика</span></th><th scope="col">{block.columns[0]}</th><th scope="col">{block.columns[1]}</th></tr>
            </thead>
            <Reveal as="tbody" group>
              {block.rows.map(r => (
                <tr key={r.label}><td>{r.label}</td><td>{r.cells[0]}</td><td>{r.cells[1]}</td></tr>
              ))}
            </Reveal>
            <tfoot>
              <tr><td>{block.verdict.label}</td><td colSpan={2}><Marked text={block.verdict.text} yellow /></td></tr>
            </tfoot>
          </table>
        </Reveal>
      )
    case 'hardships':
      return (
        <>
          <Reveal as="p"><b>{block.intro}</b></Reveal>
          <Reveal as="ul" group className="hard">
            {block.items.map(h => <li key={h.name}><b>{h.name}</b> {h.text}</li>)}
          </Reveal>
          <Reveal as="p"><Marked text={block.outro} /></Reveal>
        </>
      )
    case 'timeline':
      return (
        <>
          <Reveal as="ol" group className="timeline">
            {block.items.map(t => (
              <li key={t.when}><span className="when">{t.when}</span><span className="dot" /><p><Marked text={t.text} yellow /></p></li>
            ))}
          </Reveal>
          <Reveal as="p" className="promise">{block.promise}</Reveal>
        </>
      )
  }
}
