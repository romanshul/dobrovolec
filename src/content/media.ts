import type { Award, Frame } from './types'

const P = '/media/photos'
const V = '/media/video'
const A = '/media/awards'

export const frames: Frame[] = [
  { kind: 'photo', src: `${P}/portrait.jpg`, width: 1400, height: 2087, alt: 'Володимир у сосновому лісі, у кепці з тризубом і з автоматом', caption: 'Володимир у сосновому лісі, у кепці з тризубом і з автоматом' },
  { kind: 'photo', src: `${P}/m005.jpg`, width: 480, height: 652, alt: 'Володимир у камуфляжній куртці усміхається, позаду туманна вулиця', caption: 'Володимир у камуфляжній куртці усміхається, позаду туманна вулиця' },
  { kind: 'photo', src: `${P}/m041.jpg`, width: 480, height: 652, alt: 'Володимир у бронежилеті та окулярах з автоматом на сільській вулиці', caption: 'Володимир у бронежилеті та окулярах з автоматом на сільській вулиці' },
  { kind: 'photo', src: `${P}/m059.jpg`, width: 480, height: 654, alt: 'Володимир у балаклаві з автоматом, обмотаним зеленою стрічкою', caption: 'Володимир у балаклаві з автоматом, обмотаним зеленою стрічкою' },
  { kind: 'photo', src: `${P}/m095.jpg`, width: 480, height: 656, alt: 'Володимир у сонцезахисних окулярах за кермом автомобіля', caption: 'Володимир у сонцезахисних окулярах за кермом автомобіля' },
  { kind: 'photo', src: `${P}/m113.jpg`, width: 368, height: 656, alt: 'Володимир у чорній футболці та окулярах, селфі', caption: 'Володимир у чорній футболці та окулярах, селфі' },
  { kind: 'photo', src: `${P}/m131.jpg`, width: 480, height: 654, alt: 'Володимир у каскі цілиться з автомата на полігоні', caption: 'Володимир у каскі цілиться з автомата на полігоні' },
  { kind: 'photo', src: `${P}/m149.jpg`, width: 480, height: 656, alt: 'Володимир у кепці та камуфляжі в лісі', caption: 'Володимир у кепці та камуфляжі в лісі' },
  { kind: 'photo', src: `${P}/cemetery.jpg`, width: 1400, height: 2087, alt: 'Дитина з букетом жовтих і синіх квітів іде дорогою військового кладовища', caption: 'Дитина з букетом жовтих і синіх квітів іде дорогою військового кладовища' },
  { kind: 'video', src: `${V}/short-bakhmut.mp4`, poster: `${V}/short-bakhmut.jpg`, posterWidth: 480, posterHeight: 864, vertical: true, alt: 'Відео з окопу під Бахмутом', caption: 'Бахмут, 128 бригада' },
  { kind: 'video', src: `${V}/short-selfie.mp4`, poster: `${V}/short-selfie.jpg`, posterWidth: 480, posterHeight: 864, vertical: true, alt: 'Відео-селфі Володимира', caption: 'Володимир' },
  { kind: 'video', src: `${V}/short-field.mp4`, poster: `${V}/short-field.jpg`, posterWidth: 390, posterHeight: 720, vertical: true, alt: 'Відео лісосмуги', caption: 'Лісосмуга' },
  { kind: 'video', src: `${V}/short-armour.mp4`, poster: `${V}/short-armour.jpg`, posterWidth: 390, posterHeight: 720, vertical: true, alt: 'Відео поля і військової техніки', caption: 'Поле і техніка' },
  { kind: 'video', src: `${V}/short-butterfly.mp4`, poster: `${V}/short-butterfly.jpg`, posterWidth: 480, posterHeight: 864, vertical: true, alt: 'Метелик сідає на палець руки в тактичній рукавиці посеред поля', caption: 'Метелик' },
  { kind: 'video', src: `${V}/short-depot.mp4`, poster: `${V}/short-depot.jpg`, posterWidth: 480, posterHeight: 864, vertical: true, alt: 'Школа в селі Любимівка, де під час першого бою був штаб кадирівців: штабелі ящиків із боєприпасами в коридорах', caption: 'Любимівка, школа. Перший бій: тут був штаб кадирівців' },
  { kind: 'video', src: `${V}/film-memory.mp4`, poster: `${V}/film-memory.jpg`, posterWidth: 720, posterHeight: 556, vertical: false, alt: 'Фільм пам’яті', caption: 'Фільм пам’яті. Фотографії Володимира від юності до фронту' },
  { kind: 'video', src: `${V}/film-comrades.mp4`, poster: `${V}/film-comrades.jpg`, posterWidth: 520, posterHeight: 720, vertical: false, alt: 'Фільм «Його війна»', caption: 'Його війна. Фото і відео з фронту та слова побратимів' },
]

export const awards: Award[] = [
  { slug: 'zamuzhnist', kind: 'state', title: 'Орден «За мужність» III ступеня', text: 'Посмертно. Указ Президента України від 8 грудня 2023 року № 818.', img: `${A}/zamuzhnist.jpg`, width: 825, height: 1100 },
  { slug: 'narodnyi-geroi', kind: 'civic', title: 'Орден «Народний Герой України»', text: 'Громадська нагорода. Посмертно, 2025 рік.', img: `${A}/narodnyi-geroi.jpg`, width: 619, height: 1100 },
  { slug: 'khrest-geroia', kind: 'civic', title: 'Орден «Хрест Героя»', text: 'Громадська нагорода ВО «Ми українці». Посмертно, 2023 рік.', img: `${A}/khrest-geroia.jpg`, width: 825, height: 1100 },
  { slug: 'geroi-kozatstva', kind: 'cossack', title: 'Медаль «Герой козацтва»', text: 'Козацька нагорода. Посмертно, 2023 рік.', img: `${A}/geroi-kozatstva.jpg`, width: 1100, height: 825 },
  { slug: 'dobrovolets', kind: 'cossack', title: 'Медаль «Доброволець»', text: 'Козацька нагорода. 14 жовтня 2022 року.', img: `${A}/dobrovolets.jpg`, width: 825, height: 1100 },
  { slug: 'virnist-tradytsiiam', kind: 'cossack', title: '«За вірність традиціям» I ступеня', text: 'Козацька відзнака.', img: `${A}/virnist-tradytsiiam.jpg`, width: 825, height: 1100 },
]
