import Anchor from '../ui/Anchor'
import { site } from '../../content/site'

export default function Hero() {
  const { portrait } = site
  return (
    <section className="hero" id="top">
      <div className="wrap hero-grid">
        <div className="hero-text">
          <h1>
            <span>Доброволець.</span> <span>Шлях</span> <span>воїна</span> <span>Володимира</span> <span>Дев’яна</span>
          </h1>
          <p className="lead">{site.lead}</p>
          <p className="date">{site.deathLabel}</p>
          <div className="actions">
            <Anchor href="#book" className="btn btn-gold">Читати книгу</Anchor>
            <Anchor href="#frames" className="btn btn-line">Кадри з фронту</Anchor>
          </div>
        </div>
        <figure className="hero-photo">
          <img src={portrait.src} alt={portrait.alt} width={portrait.width} height={portrait.height} fetchPriority="high" />
        </figure>
      </div>
    </section>
  )
}
