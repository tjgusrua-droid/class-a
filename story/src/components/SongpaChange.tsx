// CGV송파(가든파이브 라이프 10층) 전용 전후 배치 개념도.
// 리모델링 제안서 19쪽의 전후 배치 개념도를 참고하여 연구자 재구성(비축척).
// 좌표는 원 개념도를 따라 그린 도면 좌표(대략 985 × 550)입니다.

export const SP_VIEW = { x: 55, y: 40, w: 995, h: 590 }

const FLOOR_L = 'M165,50 H395 Q505,55 505,150 L488,232 L560,298 L545,330 L545,440 L440,382 L440,535 H70 L75,420 L90,290 Q110,160 165,50 Z'
const FLOOR_E = 'M545,325 L578,240 L632,262 Q697,282 762,262 L778,252 L880,312 Q1000,410 1035,585 H530 V440 H545 Z'
const MASS = [
  'M165,50 L165,290 L90,290 Q110,160 165,50 Z',
  'M165,50 H360 V90 H165 Z',
  'M395,55 Q460,60 490,100 L470,115 Q440,85 395,80 Z',
  'M488,150 H505 V205 H488 Z',
  'M632,265 Q697,282 762,265 L758,298 H632 Z',
  'M865,322 Q1000,420 1035,585 H530 V440 H565 V540 H940 V490 H955 V390 H905 V377 H870 L855,348 Z',
]
const MASS_BEFORE = ['M240,440 H445 V490 H240 Z', 'M712,437 H792 V459 H712 Z']
const MASS_AFTER = ['M240,440 H442 V490 H240 Z', 'M710,432 H790 V460 H710 Z']

const FAN_L = 'M578,240 L635,262 L627,298 L657,298 L657,310 L688,310 L688,362 Q610,352 545,327 Z'
const FAN_R = 'M778,252 L875,312 Q790,355 705,362 L705,310 L735,310 L735,298 L765,298 L758,262 Z'

type Room = { d: string; ko?: string; en?: string; lx?: number; ly?: number; big?: boolean }
const r = (x0: number, y0: number, x1: number, y1: number) => `M${x0},${y0} H${x1} V${y1} H${x0} Z`

const BEFORE: Room[] = [
  { d: r(180, 103, 258, 258), ko: '상영관', en: 'Aud.', lx: 219, ly: 185 },
  { d: r(258, 103, 395, 258), ko: '상영관', en: 'Aud.', lx: 326, ly: 185, big: true },
  { d: 'M88,295 H148 V425 H75 Q78,360 88,295 Z', ko: '상영관', en: 'Aud.', lx: 114, ly: 365 },
  { d: r(165, 295, 240, 425), ko: '상영관', en: 'Aud.', lx: 202, ly: 365 },
  { d: r(258, 295, 352, 425), ko: '상영관', en: 'Aud.', lx: 305, ly: 365 },
  { d: r(352, 295, 428, 410), ko: '상영관', en: 'Aud.', lx: 390, ly: 360 },
  { d: 'M70,438 H148 V490 H165 V535 H70 Z' },
  { d: 'M165,458 H205 V438 H240 V490 H292 V535 H165 Z' },
  { d: r(292, 490, 445, 535) },
  { d: FAN_L },
  { d: FAN_R },
  { d: 'M545,380 L572,373 L573,385 L662,385 Q670,430 690,465 Q720,500 810,498 Q835,470 822,430 Q815,405 783,376 L852,348 L862,378 H905 V390 H955 V490 H940 V540 H565 V440 H545 Z', ko: '푸드코트', en: 'Food court', lx: 750, ly: 524 },
]
const AFTER: Room[] = [
  { d: r(183, 105, 395, 320), ko: '대예배실', en: 'Sanctuary', lx: 289, ly: 218, big: true },
  { d: r(183, 322, 395, 390), ko: '교육실', en: 'Education', lx: 289, ly: 362 },
  { d: 'M85,295 H140 V415 H73 Q75,350 85,295 Z' },
  { d: 'M70,440 H143 V490 H165 V460 H200 V440 H237 V490 H442 V535 H70 Z' },
  { d: FAN_L },
  { d: FAN_R },
  { d: 'M533,393 H583 V380 L637,392 V487 H805 V535 H567 V437 H533 Z', ko: '커뮤니티', en: 'Community', lx: 690, ly: 518 },
  { d: r(808, 437, 947, 535) },
  { d: 'M813,408 V380 Q835,357 857,380 V408 Z' },
]

export const SP_TEXT = {
  ko: { before: '전용 전 · CGV송파', after: '전용 후 · 새로운교회 계획안', young: '영관', fashion: '패션관', cin: '영화관 시설', ch: '교회 시설(계획)', mass: '코어·구조·설비', floor: '공용 공간', nts: '비축척 · 세부 실명 일부 생략' },
  en: { before: 'Before: CGV Songpa', after: 'After: Saeroun Church (proposed)', young: 'Young-gwan', fashion: 'Fashion-gwan', cin: 'Cinema use', ch: 'Church use (proposed)', mass: 'Core, structure, services', floor: 'Common space', nts: 'Not to scale; some room names omitted' },
}
export const SP_SOURCE = {
  ko: '출처: 리모델링 제안서 19쪽의 전후 배치 개념도를 참고하여 연구자 재구성.',
  en: 'Source: Redrawn by the author after the before-and-after layout diagram on p. 19 of the remodelling proposal.',
}

export function spPalette(color: boolean) {
  return color
    ? { floor: '#ececec', mass: '#c4c4c4', cin: '#d8deea', cinLine: '#3d5a98', cinText: '#2d4677', ch: '#2a9d8f', chLine: '#fff', chText: '#fff' }
    : { floor: '#efefef', mass: '#c4c4c4', cin: '#ffffff', cinLine: '#2b2b2b', cinText: '#2b2b2b', ch: '#5a5a5a', chLine: '#fff', chText: '#fff' }
}

/** 한 단계(전/후)의 평면. fs는 도면 좌표 기준 글자 크기입니다. */
export function SongpaPlanArt({ phase, color, lang, fs }: { phase: 'before' | 'after'; color: boolean; lang: 'ko' | 'en'; fs: number }) {
  const p = spPalette(color), before = phase === 'before'
  const rooms = before ? BEFORE : AFTER
  const fill = before ? p.cin : p.ch, line = before ? p.cinLine : p.chLine, tc = before ? p.cinText : p.chText
  const t = SP_TEXT[lang]
  return <g>
    <path d={FLOOR_L} fill={p.floor} />
    <path d={FLOOR_E} fill={p.floor} />
    {[...MASS, ...(before ? MASS_BEFORE : MASS_AFTER)].map((d, i) => <path key={i} d={d} fill={p.mass} />)}
    {rooms.map((rm, i) => <path key={i} d={rm.d} fill={fill} stroke={line} strokeWidth={before ? 3 : 2.5} strokeLinejoin="round" />)}
    {rooms.filter((rm) => rm.ko).map((rm, i) => {
      const s = rm.big ? 1.15 : 0.8
      const txt = lang === 'en' ? rm.en! : rm.ko!
      return <text key={i} x={rm.lx} y={rm.ly! + fs * s * 0.35} textAnchor="middle" fontSize={fs * s} fontWeight={700} fill={tc}>{txt}</text>
    })}
    <text x={255} y={585 + fs} textAnchor="middle" fontSize={fs} fontWeight={700} fill="#333">{t.young}</text>
    <text x={785} y={585 + fs} textAnchor="middle" fontSize={fs} fontWeight={700} fill="#333">{t.fashion}</text>
  </g>
}
