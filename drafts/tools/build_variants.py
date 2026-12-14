"""Build landing variants E, F, G from the chapter content of d.html.

d.html stays the single source of the story text; each variant adds its own
hero, navigation, gallery placement and theme CSS. Run from landing/:
    python tools/build_variants.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
THEMES = ROOT / "tools" / "themes"

src = (ROOT / "d.html").read_text(encoding="utf-8")
main = re.search(r"<main>(.*)</main>", src, re.S).group(1)

# Split into top-level chapter sections
sections = re.findall(r'(<section class="chapter[^"]*"[^>]*>.*?</section>)', main, re.S)

def keep(sec):
    # Gallery content (shorts, films, awards) moves into each variant's own gallery
    return 'id="shorts"' not in sec and "<h2>Нагороди</h2>" not in sec

sections = [s for s in sections if keep(s)]

ids = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "voices", "values", "book"]
assert len(sections) == len(ids), f"expected {len(ids)} sections, got {len(sections)}"

def tag(sec, sid):
    sec = re.sub(r'<section class="chapter([^"]*)"( id="[^"]*")?>',
                 lambda m: f'<section class="chapter{m.group(1)}" id="{sid}" data-reveal>', sec, count=1)
    # Polaroid tilt is a D-only device; variants style figures themselves
    return re.sub(r' style="--tilt:[^"]*"', "", sec)

chapters = {sid: tag(sec, sid) for sec, sid in zip(sections, ids)}

TITLES = {
    "c1": "Мирне життя", "c2": "Рішення", "c3": "Навчання", "c4": "Дорога на схід",
    "c5": "Любимівка", "c6": "Херсонщина", "c7": "Відпустка", "c8": "Дві війни",
    "c9": "Бахмут", "c10": "Грудень 2022",
}

# Gallery material
PHOTOS = [
    ("assets/portrait.jpg", "Володимир у сосновому лісі, у кепці з тризубом і з автоматом"),
    ("assets/photos/m005.jpg", "Володимир у камуфляжній куртці усміхається, позаду туманна вулиця"),
    ("assets/photos/m041.jpg", "Володимир у бронежилеті та окулярах з автоматом на сільській вулиці"),
    ("assets/photos/m059.jpg", "Володимир у балаклаві з автоматом, обмотаним зеленою стрічкою"),
    ("assets/photos/m095.jpg", "Володимир у сонцезахисних окулярах за кермом автомобіля"),
    ("assets/photos/m113.jpg", "Володимир у чорній футболці та окулярах, селфі"),
    ("assets/photos/m131.jpg", "Володимир у каскі цілиться з автомата на полігоні"),
    ("assets/photos/m149.jpg", "Володимир у кепці та камуфляжі в лісі"),
    ("assets/cemetery.jpg", "Дитина з букетом жовтих і синіх квітів іде дорогою військового кладовища"),
]
VIDEOS = [
    ("assets/media/short-bakhmut.mp4", "assets/media/short-bakhmut.jpg", "Бахмут, 128 бригада", True),
    ("assets/media/short-selfie.mp4", "assets/media/short-selfie.jpg", "Володимир", True),
    ("assets/media/short-field.mp4", "assets/media/short-field.jpg", "Лісосмуга", True),
    ("assets/media/short-armour.mp4", "assets/media/short-armour.jpg", "Поле і техніка", True),
    ("assets/media/film-memory.mp4", "assets/media/film-memory.jpg", "Фільм пам’яті. Фотографії Володимира від юності до фронту", False),
    ("assets/media/film-comrades.mp4", "assets/media/film-comrades.jpg", "Його війна. Фото і відео з фронту та слова побратимів", False),
]
AWARDS = [
    ("zamuzhnist", "Орден «За мужність» III ступеня", "Посмертно. Указ Президента України від 8 грудня 2023 року № 818.", True),
    ("narodnyi-geroi", "Орден «Народний Герой України»", "Громадська нагорода. Посмертно, 2025 рік.", False),
    ("khrest-geroia", "Орден «Хрест Героя»", "Громадська нагорода ВО «Ми українці». Посмертно, 2023 рік.", False),
    ("geroi-kozatstva", "Медаль «Герой козацтва»", "Козацька нагорода. Посмертно, 2023 рік.", False),
    ("dobrovolets", "Медаль «Доброволець»", "Козацька нагорода. 14 жовтня 2022 року.", False),
    ("virnist-tradytsiiam", "«За вірність традиціям» I ступеня", "Козацька відзнака.", False),
]

def photo_tile(path, alt, group="media"):
    return (f'<button class="tile" type="button" data-lb="{group}" data-type="image" data-src="{path}" '
            f'data-alt="{alt}" data-caption="{alt}"><img src="{path}" alt="{alt}" loading="lazy"></button>')

def video_tile(path, poster, caption, vertical, group="media"):
    cls = "tile video vertical" if vertical else "tile video"
    return (f'<button class="{cls}" type="button" data-lb="{group}" data-type="video" data-src="{path}" '
            f'data-poster="{poster}" data-caption="{caption}"><img src="{poster}" alt="" loading="lazy">'
            f'<span class="play" aria-hidden="true"></span><span class="cap">{caption}</span></button>')

def award_tile(slug, title, text, state):
    img = f"assets/awards/{slug}.jpg"
    badge = '<span class="state">Державна нагорода</span>' if state else ""
    return (f'<figure class="award"><button class="tile" type="button" data-lb="awards" data-type="image" '
            f'data-src="{img}" data-alt="{title}" data-caption="{title}. {text}"><img src="{img}" alt="{title}" loading="lazy"></button>'
            f'<figcaption><b>{title}</b>{badge}<span>{text}</span></figcaption></figure>')

def gallery_parts():
    photos = "".join(photo_tile(p, a) for p, a in PHOTOS)
    videos = "".join(video_tile(*v) for v in VIDEOS)
    awards = "".join(award_tile(*a) for a in AWARDS)
    return photos, videos, awards

COMMON_HEAD = """<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Доброволець: шлях воїна Володимира Дев’яна</title>
<meta name="description" content="Історія добровольця Володимира Дев’яна із Голубиного на Свалявщині, розказана його батьком. Книга «Доброволець. Спогади про сина»: читати онлайн і завантажити.">
<script>document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="{fonts}" rel="stylesheet">
<link rel="stylesheet" href="assets/base.css">
<style>
{css}
</style>
</head>
"""

FOOTER = """<footer class="foot"><div class="wrap">Володимир Дев’ян. Доброволець. Спогади про сина. Ужгород: ФОП Ребрик А. І., 2024. ISBN 978-617-8390-39-6. Передмова Наталії Петерварі.</div></footer>
<script src="assets/site.js" defer></script>
</body>
</html>
"""

def chapter_html(order):
    return "\n".join(chapters[k] for k in order)

def build(name, fonts, body):
    css = (THEMES / f"{name}.css").read_text(encoding="utf-8")
    html = COMMON_HEAD.replace("{fonts}", fonts).replace("{css}", css) + body + FOOTER
    (ROOT / f"{name}.html").write_text(html, encoding="utf-8")
    print("built", name)

photos, videos, awards = gallery_parts()
story = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10"]

# --- E: field journal ---------------------------------------------------------
nav_e = """<a class="skip" href="#main">Перейти до змісту</a>
<header class="topnav">
  <div class="wrap nav-inner">
    <a class="brand" href="#top">Доброволець</a>
    <button class="menu-btn" type="button" data-menu-toggle aria-expanded="false" aria-controls="nav-e">Меню</button>
    <nav id="nav-e" aria-label="Розділи" data-spy>
      <a href="#c1">Історія</a><a href="#c5">Херсонщина</a><a href="#c9">Бахмут</a><a href="#voices">Побратими</a><a href="#gallery">Галерея</a><a href="#book">Книга</a>
    </nav>
  </div>
  <div class="progress" aria-hidden="true"></div>
</header>
"""
hero_e = """<section class="hero wrap" id="top">
  <div class="hero-text">
    <p class="kicker">Історія, розказана батьком</p>
    <h1>Доброволець: шлях воїна Володимира Дев’яна</h1>
    <p class="lead">Від мирного будівельника із Закарпаття до героя оборони Бахмута. Загинув 15 грудня 2022 року.</p>
    <div class="actions"><a class="btn btn-solid" href="#book">Читати книгу</a><a class="btn btn-line" href="#gallery">Фото і відео</a></div>
  </div>
  <figure class="hero-photo"><img src="assets/portrait.jpg" alt="Володимир Дев’ян у сосновому лісі, у кепці з тризубом і з автоматом" width="1400" height="2087"></figure>
</section>
"""
gallery_e = f"""<section class="chapter gallery" id="gallery" data-reveal>
  <div class="wrap">
    <h2>Фото і відео</h2>
    <p class="hint">Натисніть, щоб відкрити на весь екран.</p>
    <div class="masonry">{photos}{videos}</div>
    <h2 class="sub">Нагороди</h2>
    <div class="awards">{awards}</div>
  </div>
</section>
"""
body_e = ("<body>\n" + nav_e + '<main id="main">\n' + hero_e + '<div class="trail" aria-hidden="true"><span></span></div>\n'
          + chapter_html(story + ["voices"]) + gallery_e + chapter_html(["values", "book"]) + "</main>\n")
build("e", "https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap&subset=cyrillic", body_e)

# --- F: pine and gold ---------------------------------------------------------
nav_f = """<a class="skip" href="#main">Перейти до змісту</a>
<header class="topnav">
  <div class="wrap nav-inner">
    <a class="brand" href="#top">Володимир Дев’ян</a>
    <button class="menu-btn" type="button" data-menu-toggle aria-expanded="false" aria-controls="nav-f"><span class="sr-only">Меню</span><span class="burger" aria-hidden="true"></span></button>
    <nav id="nav-f" aria-label="Розділи" data-spy>
      <a href="#c1">Історія</a><a href="#frames">Кадри</a><a href="#c5">Херсонщина</a><a href="#c9">Бахмут</a><a href="#voices">Побратими</a><a href="#awards">Нагороди</a><a href="#book" class="nav-cta">Книга</a>
    </nav>
  </div>
</header>
"""
hero_f = """<section class="hero" id="top">
  <div class="wrap hero-grid">
    <div class="hero-text">
      <h1><span>Доброволець.</span> <span>Шлях</span> <span>воїна</span> <span>Володимира</span> <span>Дев’яна</span></h1>
      <p class="lead">Від мирного будівельника із Закарпаття до героя оборони Бахмута. Історія, розказана батьком.</p>
      <p class="date">15 грудня 2022, Бахмут</p>
      <div class="actions"><a class="btn btn-gold" href="#book">Читати книгу</a><a class="btn btn-line" href="#frames">Кадри з фронту</a></div>
    </div>
    <figure class="hero-photo"><img src="assets/portrait.jpg" alt="Володимир Дев’ян у сосновому лісі, у кепці з тризубом і з автоматом" width="1400" height="2087"></figure>
  </div>
</section>
"""
frames_f = f"""<section class="frames" id="frames" data-reveal>
  <div class="wrap"><h2>Кадри</h2><p class="hint">Фото і відео, які зберегли рідні та побратими. Гортайте вбік, натисніть, щоб відкрити.</p></div>
  <div class="strip">{photos}{videos}</div>
</section>
"""
awards_f = f"""<section class="awards-band" id="awards" data-reveal>
  <div class="wrap"><h2>Нагороди</h2><div class="awards">{awards}</div></div>
</section>
"""
body_f = ("<body>\n" + nav_f + '<main id="main">\n' + hero_f + chapter_html(["c1", "c2", "c3", "c4"]) + frames_f
          + chapter_html(["c5", "c6", "c7", "c8", "c9", "c10", "voices"]) + awards_f + chapter_html(["values", "book"]) + "</main>\n")
build("f", "https://fonts.googleapis.com/css2?family=Oswald:wght@500;600&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&display=swap&subset=cyrillic", body_f)

# --- G: archive file ----------------------------------------------------------
index_links = "".join(f'<a href="#{k}"><span>{i}</span>{TITLES[k]}</a>' for i, k in enumerate(story, 1))
nav_g = f"""<a class="skip" href="#main">Перейти до змісту</a>
<header class="topnav">
  <div class="wrap nav-inner">
    <a class="brand" href="#top">Доброволець</a>
    <button class="menu-btn" type="button" data-menu-toggle aria-expanded="false" aria-controls="nav-g">Меню</button>
    <nav id="nav-g" aria-label="Головне меню" data-spy>
      <a href="#c1">Історія</a><a href="#voices">Побратими</a><a href="#archive">Архів</a><a href="#book">Книга</a>
    </nav>
  </div>
</header>
<nav class="index" aria-label="Розділи історії" data-spy>{index_links}</nav>
"""
hero_g = """<section class="hero wrap" id="top">
  <div class="sheet">
    <figure class="clip"><img src="assets/portrait.jpg" alt="Володимир Дев’ян у сосновому лісі, у кепці з тризубом і з автоматом" width="1400" height="2087"></figure>
    <div class="hero-text">
      <p class="stamp">Пам’ятаємо</p>
      <h1>Доброволець: шлях воїна Володимира Дев’яна</h1>
      <dl class="facts">
        <div><dt>Звідки</dt><dd>Голубине, Свалявщина, Закарпаття</dd></div>
        <div><dt>Підрозділ</dt><dd>128 бригада</dd></div>
        <div><dt>Загинув</dt><dd>15 грудня 2022, Бахмут</dd></div>
      </dl>
      <p class="lead">Від мирного будівельника до героя оборони Бахмута. Історія, розказана батьком.</p>
      <div class="actions"><a class="btn btn-solid" href="#book">Читати книгу</a><a class="btn btn-line" href="#archive">Архів</a></div>
    </div>
  </div>
</section>
"""
archive_g = f"""<section class="chapter archive" id="archive" data-reveal>
  <div class="wrap">
    <h2>Архів</h2>
    <div class="tabs" role="tablist" aria-label="Архів">
      <button type="button" role="tab" id="t-photo" aria-controls="p-photo" aria-selected="true">Фото</button>
      <button type="button" role="tab" id="t-video" aria-controls="p-video" aria-selected="false" tabindex="-1">Відео</button>
      <button type="button" role="tab" id="t-awards" aria-controls="p-awards" aria-selected="false" tabindex="-1">Нагороди</button>
    </div>
    <div role="tabpanel" id="p-photo" aria-labelledby="t-photo" class="grid photos">{photos}</div>
    <div role="tabpanel" id="p-video" aria-labelledby="t-video" class="grid videos" hidden>{videos}</div>
    <div role="tabpanel" id="p-awards" aria-labelledby="t-awards" class="awards" hidden>{awards}</div>
  </div>
</section>
"""
body_g = ("<body>\n" + nav_g + '<main id="main">\n' + hero_g + chapter_html(story + ["voices", "values"]) + archive_g
          + chapter_html(["book"]) + "</main>\n")
build("g", "https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,600;0,700;1,500&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=Courier+Prime&display=swap&subset=cyrillic", body_g)
