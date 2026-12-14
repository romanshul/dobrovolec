import { lazy, Suspense, useCallback, useState } from 'react'
import TopNav from './components/TopNav/TopNav'
import { NAV_LINKS } from './content/nav'
import Hero from './components/Hero/Hero'
import Chapter from './components/Chapter/Chapter'
import Frames from './components/Frames/Frames'
import Voices from './components/Voices/Voices'
import Awards from './components/Awards/Awards'
import Values from './components/Values/Values'
import BookSection from './components/BookSection/BookSection'
import Footer from './components/Footer/Footer'
import Lightbox from './components/Lightbox/Lightbox'
import type { LightboxItem } from './components/Lightbox/types'
import { chapters, voices } from './content/chapters'
import { useScrollState } from './hooks/useScrollState'
import { useFontsReady } from './hooks/useFontsReady'

// PDF.js is heavy; it loads only when someone opens the book
const Reader = lazy(() => import('./components/Reader/Reader'))

const SPY_IDS = NAV_LINKS.map(l => l.href.slice(1))
const before = chapters.filter(c => c.num <= 4)
const after = chapters.filter(c => c.num > 4)

export default function App() {
  const { scrolled, active } = useScrollState(SPY_IDS)
  const [gallery, setGallery] = useState<{ items: LightboxItem[]; index: number | null }>({ items: [], index: null })
  const [reading, setReading] = useState(false)
  useFontsReady()

  const openGallery = useCallback((items: LightboxItem[], index: number) => setGallery({ items, index }), [])

  return (
    <>
      <a className="skip" href="#main">Перейти до змісту</a>
      <TopNav scrolled={scrolled} active={active} />
      <main id="main">
        <Hero />
        {before.map(c => <Chapter key={c.id} chapter={c} />)}
        <Frames onOpen={openGallery} />
        {after.map(c => <Chapter key={c.id} chapter={c} />)}
        <Voices items={voices} />
        <Awards onOpen={openGallery} />
        <Values />
        <BookSection onRead={() => setReading(true)} />
      </main>
      <Footer />
      <Lightbox
        items={gallery.items}
        index={gallery.index}
        onIndex={index => setGallery(g => ({ ...g, index }))}
        onClose={() => setGallery(g => ({ ...g, index: null }))}
      />
      {reading && (
        <Suspense fallback={null}>
          <Reader onClose={() => setReading(false)} />
        </Suspense>
      )}
    </>
  )
}
