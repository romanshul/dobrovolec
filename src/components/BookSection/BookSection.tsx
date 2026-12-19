import Reveal from '../ui/Reveal'
import QrShare from '../QrShare/QrShare'
import { site } from '../../content/site'

export default function BookSection({ onRead }: { onRead: () => void }) {
  const { book, portrait } = site
  return (
    <section className="chapter memory" id="book">
      <div className="wrap book">
        <Reveal as="figure" className="polaroid">
          <img src={book.cover} alt="Обкладинка книги «Доброволець. Спогади про сина»" width={900} height={1273} loading="lazy" />
        </Reveal>
        <div>
          <Reveal as="h2">Пам’ять, що живе у слові</Reveal>
          <Reveal as="p">Ця історія стала книгою завдяки батькові, Володимиру Олексійовичу Дев’яну, який перетворив свій неосяжний біль на вічний пам’ятник сину. Володимир-молодший віддав найцінніше, щоб майбутні покоління могли жити, творити і будувати вільну Україну.</Reveal>
          <Reveal as="p" className="callout"><b>Герої не вмирають, поки ми їх пам’ятаємо.</b> Знайте ціну вашої свободи. Шануйте пам’ять захисників. Будьте гідними їхнього подвигу.</Reveal>
          <Reveal as="p" className="meta">{book.meta}</Reveal>
          <Reveal className="actions">
            <button type="button" className="btn btn-solid" onClick={onRead}>Читати онлайн</button>
            <a className="btn btn-line" href={book.pdf} download>Завантажити PDF</a>
          </Reveal>
          <Reveal className="qr">
            <div className="pair">
              <img className="face" src={portrait.src} alt="" width={80} height={100} loading="lazy" />
              <img className="code" src={site.qr} alt="QR-код сторінки fatherson.com.ua" width={100} height={100} loading="lazy" />
            </div>
            <p>Наведіть камеру телефона на код, щоб відкрити цю сторінку. Його можна роздрукувати й вкласти в книгу.</p>
            <QrShare />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
