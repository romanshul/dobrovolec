import { useState } from 'react'
import Anchor from '../ui/Anchor'
import { site } from '../../content/site'
import { NAV_LINKS } from '../../content/nav'

interface TopNavProps {
  scrolled: boolean
  active: string | null
}

export default function TopNav({ scrolled, active }: TopNavProps) {
  const [open, setOpen] = useState(false)
  const cls = ['topnav', scrolled && 'is-scrolled', open && 'is-open'].filter(Boolean).join(' ')
  return (
    <header className={cls}>
      <div className="wrap nav-inner">
        <Anchor href="#top" className="brand">{site.name}</Anchor>
        <button className="menu-btn" type="button" aria-expanded={open} aria-controls="nav-main" onClick={() => setOpen(o => !o)}>
          <span className="sr-only">Меню</span>
          <span className="burger" aria-hidden="true" />
        </button>
        <nav id="nav-main" aria-label="Розділи">
          {NAV_LINKS.map(link => (
            <Anchor
              key={link.href}
              href={link.href}
              className={'cta' in link ? 'nav-cta' : undefined}
              current={active === link.href.slice(1)}
              onNavigate={() => setOpen(false)}
            >
              {link.label}
            </Anchor>
          ))}
        </nav>
      </div>
    </header>
  )
}
