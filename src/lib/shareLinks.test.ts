import { shareLinks } from './shareLinks'

const target = { url: 'https://fatherson.com.ua/', title: 'Доброволець' }
const href = (id: string) => shareLinks(target).find(l => l.id === id)?.href

describe('shareLinks', () => {
  it('builds a Telegram share link with the encoded site URL and title', () => {
    expect(href('telegram')).toBe(`https://t.me/share/url?url=${encodeURIComponent(target.url)}&text=${encodeURIComponent(target.title)}`)
  })

  it('puts the title and URL into the message text for Viber and WhatsApp', () => {
    const text = encodeURIComponent(`${target.title} ${target.url}`)
    expect(href('viber')).toBe(`viber://forward?text=${text}`)
    expect(href('whatsapp')).toBe(`https://wa.me/?text=${text}`)
  })

  it('shares the URL on Facebook and by email', () => {
    expect(href('facebook')).toBe(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(target.url)}`)
    expect(href('email')).toContain('mailto:?subject=')
    expect(href('email')).toContain(encodeURIComponent(target.url))
  })
})
