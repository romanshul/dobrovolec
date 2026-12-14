import { parseMarks } from './marks'

describe('parseMarks', () => {
  it('returns plain text as a single text segment', () => {
    expect(parseMarks('Мирне життя')).toEqual([{ text: 'Мирне життя', mark: false }])
  })

  it('splits [[highlighted]] phrases into marked segments', () => {
    expect(parseMarks('Він [[любив своїх дітей]] і море')).toEqual([
      { text: 'Він ', mark: false },
      { text: 'любив своїх дітей', mark: true },
      { text: ' і море', mark: false },
    ])
  })

  it('handles several marks and marks at the edges', () => {
    expect(parseMarks('[[a]] b [[c]]')).toEqual([
      { text: 'a', mark: true },
      { text: ' b ', mark: false },
      { text: 'c', mark: true },
    ])
  })

  it('leaves an unclosed bracket as plain text', () => {
    expect(parseMarks('ціна [[свободи')).toEqual([{ text: 'ціна [[свободи', mark: false }])
  })
})
