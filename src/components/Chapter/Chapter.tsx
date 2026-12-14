import BlockView from './Blocks'
import Reveal from '../ui/Reveal'
import type { Chapter as ChapterData } from '../../content/types'

function Header({ chapter }: { chapter: ChapterData }) {
  return (
    <>
      <Reveal className="num"><b>{chapter.num}</b>{chapter.label}</Reveal>
      <Reveal as="h2">
        {chapter.title}
        {chapter.accent && <> <span className="accent">{chapter.accent}</span></>}
      </Reveal>
    </>
  )
}

export default function Chapter({ chapter }: { chapter: ChapterData }) {
  const { photo } = chapter
  const blocks = chapter.blocks.map((b, i) => <BlockView key={i} block={b} />)

  if (!photo) {
    return (
      <section className="chapter" id={chapter.id}>
        <div className="wrap"><Header chapter={chapter} />{blocks}</div>
      </section>
    )
  }

  const figure = (
    <Reveal as="figure" className="polaroid">
      <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" />
    </Reveal>
  )
  // A route spans the full width above the text/photo split; everything else sits beside the photo
  const lead = chapter.blocks.filter(b => b.type === 'route').map((b, i) => <BlockView key={`r${i}`} block={b} />)
  const rest = chapter.blocks.filter(b => b.type !== 'route').map((b, i) => <BlockView key={i} block={b} />)

  if (lead.length) {
    return (
      <section className="chapter" id={chapter.id}>
        <div className="wrap">
          <Header chapter={chapter} />
          {lead}
          <div className="split"><div className="text">{rest}</div>{figure}</div>
        </div>
      </section>
    )
  }

  return (
    <section className="chapter" id={chapter.id}>
      <div className={chapter.photoFirst ? 'wrap split rev' : 'wrap split'}>
        {chapter.photoFirst && figure}
        <div className="text"><Header chapter={chapter} />{rest}</div>
        {!chapter.photoFirst && figure}
      </div>
    </section>
  )
}
