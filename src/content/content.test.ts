import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { awards, frames } from './media'
import { chapters, voices, pillars } from './chapters'
import { onlyPublished } from './publish'
import { site } from './site'

const publicFile = (src: string) => existsSync(resolve(__dirname, '../../public', src.replace(/^\//, '')))

describe('chapters', () => {
  it('tells the story in ten chapters, c1 to c10, in order', () => {
    expect(chapters.map(c => c.id)).toEqual(['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10'])
  })

  it('uses 15 December 2022 as the date of death, not the presentation’s 14th', () => {
    const lastDays = chapters.find(c => c.id === 'c10')
    const timeline = lastDays?.blocks.find(b => b.type === 'timeline')
    expect(timeline && timeline.type === 'timeline' && timeline.items.at(-1)?.when).toBe('15 грудня')
    expect(site.deathDate).toBe('2022-12-15')
  })

  it('points every chapter photo at a real file', () => {
    for (const c of chapters) if (c.photo) expect(publicFile(c.photo.src), c.photo.src).toBe(true)
  })

  it('has fellow soldiers’ voices and four values', () => {
    expect(voices.length).toBeGreaterThanOrEqual(1)
    expect(pillars).toHaveLength(4)
  })
})

describe('media', () => {
  it('points every frame and poster at a real file', () => {
    for (const f of frames) {
      expect(publicFile(f.src), f.src).toBe(true)
      if (f.kind === 'video') expect(publicFile(f.poster), f.poster).toBe(true)
    }
  })

  it('gives every photo and video alt text or a caption', () => {
    for (const f of frames) expect((f.alt || f.caption).length).toBeGreaterThan(3)
  })

  it('lists exactly one state award, the order «За мужність»', () => {
    const state = awards.filter(a => a.kind === 'state')
    expect(state).toHaveLength(1)
    expect(state[0].title).toContain('За мужність')
  })

  it('points every award image at a real file', () => {
    for (const a of awards) expect(publicFile(a.img), a.img).toBe(true)
  })
})

describe('onlyPublished', () => {
  it('drops items explicitly marked unpublished and keeps the rest', () => {
    const items = [{ id: 1 }, { id: 2, published: false }, { id: 3, published: true }]
    expect(onlyPublished(items).map(i => i.id)).toEqual([1, 3])
  })
})
