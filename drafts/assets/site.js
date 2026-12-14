// Shared behaviour for landing variants: scroll reveal, scrollspy, nav state,
// reading progress, mobile menu, tabs and a gallery lightbox.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  // Start the hero sequence only after web fonts are in, so text does not jump mid-animation
  const ready = () => root.classList.add('ready');
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]).then(ready);
  } else ready();

  // Block-level reveal targets; themes decide how (or whether) .rv elements animate
  const BLOCKS = '.chapter .num, .chapter h2, .text > p, .bigquote, .letter, .aside, .promise, .callout, .meta, ' +
    '.chapter .actions, .qr, .chapter figure.polaroid, .table-wrap, .hint, .frames h2, .awards-band h2';
  const GROUPS = '.cards, .notes, .flow, .steps, .timeline, .pillars, .voices, .awards, .hard, .route, .strip, tbody';
  document.querySelectorAll(BLOCKS).forEach(el => el.classList.add('rv'));
  document.querySelectorAll(GROUPS).forEach(group => {
    group.classList.add('rv', 'rv-group');
    [...group.children].forEach((child, i) => child.style.setProperty('--i', i));
  });

  // Reveal elements once they enter the viewport
  const reveal = document.querySelectorAll('[data-reveal], .rv');
  // Reduced motion still gets the reveals; themes swap movement for plain fades
  if (!('IntersectionObserver' in window)) {
    reveal.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveal.forEach(el => io.observe(el));
  }

  // Smooth, eased scrolling for in-page links, stopping below the fixed header
  const header = document.querySelector('.topnav');
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let anim = null;
  const cancel = () => { if (anim) { cancelAnimationFrame(anim); anim = null; } };
  ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, cancel, { passive: true }));
  const glide = target => {
    const offset = (header ? header.offsetHeight : 0) + 12;
    const start = scrollY;
    const end = Math.max(0, target.getBoundingClientRect().top + scrollY - offset);
    const dist = end - start;
    if (reduce || Math.abs(dist) < 2) { scrollTo(0, end); return; }
    const dur = Math.min(1400, Math.max(650, Math.abs(dist) * 0.35));
    const t0 = performance.now();
    cancel();
    const step = now => {
      const t = Math.min(1, (now - t0) / dur);
      scrollTo(0, start + dist * ease(t));
      anim = t < 1 ? requestAnimationFrame(step) : null;
    };
    anim = requestAnimationFrame(step);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    const target = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    if (!target) return;
    e.preventDefault();
    glide(target);
    history.pushState(null, '', a.getAttribute('href'));
    // Move focus for keyboard and screen-reader users without a second jump
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  // Scrollspy: the active link is the last linked section whose top has passed 35% of the viewport
  const links = [...document.querySelectorAll('[data-spy] a[href^="#"]')];
  const targets = [...new Set(links.map(a => a.getAttribute('href').slice(1)))]
    .map(id => document.getElementById(id)).filter(Boolean)
    .sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  const spy = () => {
    const line = innerHeight * 0.35;
    let active = null;
    for (const t of targets) if (t.getBoundingClientRect().top <= line) active = t.id;
    links.forEach(a => {
      if (a.getAttribute('href') === '#' + active) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };

  // Nav state and reading progress
  const onScroll = () => {
    root.classList.toggle('scrolled', scrollY > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty('--progress', max > 0 ? (scrollY / max).toFixed(4) : 0);
    if (!reduce && scrollY < innerHeight * 1.5) root.style.setProperty('--sy', scrollY.toFixed(0));
    spy();
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // Mobile menu
  document.querySelectorAll('[data-menu-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const open = root.classList.toggle('menu-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  document.querySelectorAll('[data-spy] a').forEach(a => a.addEventListener('click', () => {
    root.classList.remove('menu-open');
    document.querySelectorAll('[data-menu-toggle]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  }));

  // Tabs
  document.querySelectorAll('[role="tablist"]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = tab => tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); }
      });
    });
  });

  // Lightbox for [data-lb] items, grouped by data-lb value
  const items = [...document.querySelectorAll('[data-lb]')];
  if (!items.length) return;
  const dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.innerHTML = '<div class="stage"></div><div class="bar"><p></p>' +
    '<button type="button" data-prev>Попереднє</button><button type="button" data-next>Наступне</button>' +
    '<button type="button" data-close>Закрити</button></div>';
  document.body.append(dlg);
  const stage = dlg.querySelector('.stage');
  const cap = dlg.querySelector('p');
  let group = [], idx = 0;
  const show = i => {
    idx = (i + group.length) % group.length;
    const el = group[idx];
    stage.replaceChildren();
    if (el.dataset.type === 'video') {
      const v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.autoplay = true;
      v.poster = el.dataset.poster || ''; v.src = el.dataset.src;
      stage.append(v);
    } else {
      const img = document.createElement('img');
      img.src = el.dataset.src; img.alt = el.dataset.alt || '';
      stage.append(img);
    }
    cap.textContent = el.dataset.caption || '';
  };
  items.forEach(el => el.addEventListener('click', e => {
    e.preventDefault();
    group = items.filter(x => x.dataset.lb === el.dataset.lb);
    show(group.indexOf(el));
    dlg.showModal();
  }));
  dlg.querySelector('[data-prev]').onclick = () => show(idx - 1);
  dlg.querySelector('[data-next]').onclick = () => show(idx + 1);
  dlg.querySelector('[data-close]').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'ArrowLeft') show(idx - 1);
  });
  dlg.addEventListener('close', () => stage.replaceChildren());
})();
