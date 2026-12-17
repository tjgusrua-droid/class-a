// 논문용 그림 내보내기 페이지. 흰 바탕·mm 단위 크기·흑백 선택. SVG / PNG(300dpi) / CSV로 저장한다.
import { SongpaPlanArt, SP_TEXT, SP_SOURCE, SP_VIEW, spPalette } from './SongpaChange'
import { useMemo, useRef, useState, type ReactNode } from 'react'
import { DATA_DATE, ERAS, EVENTS, TYPES, TYPE_STYLE, type VenueType } from '../config'
import { isOpen, openYear, typeAt, type DataSet, type Venue } from '../data'
import { LOC_TARGETS, LocationMap, SeoulOverview, findTarget, locCaption, overviewCaption } from './LocationFigure'
import { HALL_KEYS, HALL_SOURCE, HallSectionArt } from './HallSection'
import { planSvg } from './PlanFigure'

const MM = 96 / 25.4 // 1mm = 3.78px(96dpi)
const PT = 96 / 72
const INK = '#222', AXIS = '#666', GRID = '#e6e6e6'
const GRAY: Record<VenueType, string> = { 멀티플렉스: '#2b2b2b', '독립·예술영화전용관': '#8a8a8a', 일반영화관: '#c9c9c9' }
const SANS = "'Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif"
const SERIF = "'Noto Serif KR','Nanum Myeongjo','AppleMyungjo','Batang',serif"
const SANS_EN = "'Helvetica Neue','Arial',sans-serif", SERIF_EN = "'Times New Roman','Times',serif"
const SRC_KO = `자료: 행정안전부 LOCALDATA 영화상영관 인허가(${DATA_DATE} 갱신), 영화진흥위원회 극장 현황을 바탕으로 연구자 구성. 유형은 폐관 당시 기준(인수·전환 반영).`
const SRC_EN = `Source: Compiled by the author based on Ministry of the Interior and Safety, LOCALDATA cinema licence records (updated ${DATA_DATE}), and Korean Film Council (KOFIC) cinema statistics. Cinema type as of the closing year (reflecting acquisitions and conversions).`
export type Lang = 'ko' | 'en'
const EN_TYPE: Record<VenueType, string> = { 멀티플렉스: 'Multiplex chain', '독립·예술영화전용관': 'Independent/art-house', 일반영화관: 'General (non-chain)' }
const EN_SHORT: Record<VenueType, string> = { 멀티플렉스: 'Multiplex', '독립·예술영화전용관': 'Indie/art', 일반영화관: 'General' }
const EN_GU: Record<string, string> = { 종로구: 'Jongno', 중구: 'Jung', 용산구: 'Yongsan', 성동구: 'Seongdong', 광진구: 'Gwangjin', 동대문구: 'Dongdaemun', 중랑구: 'Jungnang', 성북구: 'Seongbuk', 강북구: 'Gangbuk', 도봉구: 'Dobong', 노원구: 'Nowon', 은평구: 'Eunpyeong', 서대문구: 'Seodaemun', 마포구: 'Mapo', 양천구: 'Yangcheon', 강서구: 'Gangseo', 구로구: 'Guro', 금천구: 'Geumcheon', 영등포구: 'Yeongdeungpo', 동작구: 'Dongjak', 관악구: 'Gwanak', 서초구: 'Seocho', 강남구: 'Gangnam', 송파구: 'Songpa', 강동구: 'Gangdong', 미상: 'Unknown' }
const EN_EVENT: Record<string, string> = { 금융위기: 'Financial crisis', 코로나19: 'COVID-19' }
const tr = (o: Opt, ko: string, en: string) => (o.lang === 'en' ? en : ko)
const tName = (t: VenueType, o: Opt) => (o.lang === 'en' ? EN_TYPE[t] : t)
const tShort = (t: VenueType, o: Opt) => (o.lang === 'en' ? EN_SHORT[t] : TYPE_STYLE[t].short)
const src = (o: Opt) => tr(o, SRC_KO, SRC_EN)

type Opt = { lang: Lang; color: boolean; width: 84 | 174; title: boolean; serif: boolean; partial: boolean; events: boolean; fs: number }
type Closure = { v: Venue; y: number; t: VenueType; life: number | null }
type Built = { svg: ReactNode; csv: (string | number)[][]; caption: string }
type Fig = { id: string; label: string; en: string; group?: 'space' | 'loc'; fileKo?: string; fileEn?: string; ratio: number; ratio84?: number; build: (c: Closure[], o: Opt, W: number, H: number, x: { d: DataSet; all: Venue[] }) => Built; opts?: (keyof Opt)[] }

const col = (t: VenueType, o: Opt) => (o.color ? TYPE_STYLE[t].color : GRAY[t])
function niceStep(max: number, n = 5) {
  const raw = Math.max(max, 1) / n
  for (const s of [1, 2, 5, 10, 20, 25, 50, 100]) if (s >= raw) return s
  return 100
}
const ticks = (max: number) => { const s = niceStep(max); const top = Math.ceil(Math.max(max, 1) / s) * s; return { top, list: Array.from({ length: top / s + 1 }, (_, i) => i * s) } }
const sum = (r: Record<string, number>) => TYPES.reduce((a, t) => a + (r[t] ?? 0), 0)
const zero = () => Object.fromEntries(TYPES.map((t) => [t, 0])) as Record<VenueType, number>

// 공통 틀: 제목·범례·축 제목
function Frame({ W, H, o, title, children, legend = true }: { W: number; H: number; o: Opt; title: string; children: ReactNode; legend?: boolean }) {
  const fs = o.fs * PT
  let x = 0
  const lab = (t: VenueType) => (o.lang === 'en' && o.width === 84 ? EN_SHORT[t] : tName(t, o))
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={o.lang === 'en' ? (o.serif ? SERIF_EN : SANS_EN) : o.serif ? SERIF : SANS} fontSize={fs} fill={INK}>
      <rect width={W} height={H} fill="#fff" />
      {o.title && <text x={0} y={fs * 1.1} fontWeight={700} fontSize={fs * 1.15}>{title}</text>}
      {legend && <g transform={`translate(0 ${(o.title ? fs * 2.3 : 0) + fs * 0.9})`}>
        {TYPES.map((t) => { const g = <g key={t} transform={`translate(${x} 0)`}><rect y={-fs * 0.75} width={fs * 0.9} height={fs * 0.9} rx={1.5} fill={col(t, o)} /><text x={fs * 1.25} y={0}>{lab(t)}</text></g>; x += fs * (1.9 + (o.lang === 'en' ? lab(t).length * 0.56 : t.length * 0.98)); return g })}
      </g>}
      {children}
    </svg>
  )
}
const topPad = (o: Opt) => o.fs * PT * ((o.title ? 2.3 : 0) + 2.4)

// 세로 누적 막대
function VStack({ W, H, o, cats, rows, xlab, ylab, every = 1, marks }: { W: number; H: number; o: Opt; cats: (string | number)[]; rows: Record<VenueType, number>[]; xlab: string; ylab: string; every?: number; marks?: ReactNode }) {
  const fs = o.fs * PT, L = fs * 3.4, B = fs * 3.2, T = topPad(o), R = fs * 1.4
  const pw = W - L - R, ph = H - T - B
  const { top, list } = ticks(Math.max(...rows.map(sum)) * (marks ? 1.15 : 1))
  const bw = pw / cats.length, gap = Math.min(bw * 0.22, 6)
  const y = (v: number) => T + ph - (v / top) * ph
  return <g>
    {list.map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={v ? GRID : AXIS} strokeWidth={v ? 0.6 : 0.9} /><text x={L - 4} y={y(v) + fs * 0.35} textAnchor="end" fill={AXIS}>{v}</text></g>)}
    {marks}
    {rows.map((r, i) => { let acc = 0; return <g key={i}>{TYPES.map((t) => { const n = r[t]; if (!n) return null; const y0 = y(acc), y1 = y(acc + n); acc += n; return <rect key={t} x={L + i * bw + gap / 2} width={bw - gap} y={y1} height={Math.max(y0 - y1 - 0.8, 0.6)} fill={col(t, o)}><title>{`${cats[i]} · ${tName(t, o)} ${n}`}</title></rect> })}</g> })}
    {cats.map((c, i) => (i % every === 0 ? <text key={i} x={L + i * bw + bw / 2} y={T + ph + fs * 1.2} textAnchor="middle" fill={AXIS}>{c}</text> : null))}
    <text x={L + pw / 2} y={H - fs * 0.4} textAnchor="middle">{xlab}</text>
    <text transform={`translate(${fs * 0.9} ${T + ph / 2}) rotate(-90)`} textAnchor="middle">{ylab}</text>
  </g>
}

const F_YEAR: Fig = {
  id: 'year', label: '연도별 폐관 수(유형별)', en: 'Closures per year, by type', ratio: 0.5, opts: ['partial', 'events'],
  build(c, o, W, H) {
    const last = o.partial ? 2026 : 2025, first = Math.min(...c.map((d) => d.y))
    const cats = Array.from({ length: last - first + 1 }, (_, i) => first + i)
    const rows = cats.map((y) => { const r = zero(); c.filter((d) => d.y === y).forEach((d) => r[d.t]++); return r })
    const fs = o.fs * PT, L = fs * 3.4, T = topPad(o), B = fs * 3.2, bw = (W - L - fs * 1.4) / cats.length
    const marks = o.events ? EVENTS.map((e) => { const i = e.from - first; if (i < 0 || i >= cats.length) return null; return <g key={e.label}><rect x={L + i * bw} width={(e.to - e.from + 1) * bw} y={T} height={H - T - B} fill="#f1f1f1" /><text x={L + (i + (e.to - e.from + 1) / 2) * bw} y={T + fs} textAnchor="middle" fontSize={fs * 0.85} fill={AXIS}>{tr(o, e.label, EN_EVENT[e.label] ?? e.label)}</text></g> }) : null
    const n = c.filter((d) => d.y <= last).length
    return {
      svg: <Frame W={W} H={H} o={o} title={tr(o, `서울시 영화관 연도별 폐관 수, ${first}–${last}년`, `Annual cinema closures in Seoul, ${first}–${last}`)}><VStack W={W} H={H} o={o} cats={cats.map((y) => (y % 5 === 0 ? String(y) : ''))} rows={rows} xlab={o.partial ? tr(o, '연도(2026년은 9월까지)', 'Year (2026: through September)') : tr(o, '연도', 'Year')} ylab={tr(o, '폐관 수(곳)', 'Number of closures')} marks={marks} /></Frame>,
      csv: [[tr(o, '연도', 'Year'), ...TYPES.map((t) => tName(t, o)), tr(o, '합계', 'Total')], ...cats.map((y, i) => [y, ...TYPES.map((t) => rows[i][t]), sum(rows[i])])],
      caption: tr(o, `서울시 영화관 연도별 폐관 수(유형별), ${first}–${last}년(n=${n}). ${SRC_KO} LOCALDATA에는 1990년 이전에 문을 닫은 극장 기록이 거의 남아 있지 않아 ${first}년부터 표시함.`, `Annual number of cinema closures in Seoul by type, ${first}–${last} (n = ${n}). ${SRC_EN} LOCALDATA retains almost no records of cinemas that closed before 1990; the series therefore starts in ${first}.`),
    }
  },
}

const F_CUM: Fig = {
  id: 'cum', label: '누적 폐관 수(유형별 선)', en: 'Cumulative closures, by type', ratio: 0.5, opts: ['partial'],
  build(c, o, W, H) {
    const last = o.partial ? 2026 : 2025, first = Math.min(...c.map((d) => d.y))
    const yrs = Array.from({ length: last - first + 1 }, (_, i) => first + i)
    const ser = TYPES.map((t) => { let a = 0; return { t, v: yrs.map((y) => (a += c.filter((d) => d.y === y && d.t === t).length)) } })
    const tot = yrs.map((_, i) => sum(Object.fromEntries(ser.map((s) => [s.t, s.v[i]]))))
    const fs = o.fs * PT, L = fs * 3.4, B = fs * 3.2, T = topPad(o), R = fs * 8
    const pw = W - L - R, ph = H - T - B, { top, list } = ticks(Math.max(...tot))
    const x = (y: number) => L + ((y - first) / (last - first)) * pw, yy = (v: number) => T + ph - (v / top) * ph
    const path = (v: number[]) => v.map((n, i) => `${i ? 'L' : 'M'}${x(yrs[i]).toFixed(1)},${yy(n).toFixed(1)}`).join('')
    const ends = [...ser.map((s) => ({ label: tShort(s.t, o), v: s.v[s.v.length - 1], color: col(s.t, o) })), { label: tr(o, '전체', 'All'), v: tot[tot.length - 1], color: INK }].sort((a, b) => b.v - a.v)
    let prev = -1e9
    const ly = ends.map((e) => (prev = Math.max(yy(e.v), prev + fs * 1.1)))
    return {
      svg: <Frame W={W} H={H} o={o} title={tr(o, `서울시 영화관 누적 폐관 수, ${first}–${last}년`, `Cumulative cinema closures in Seoul, ${first}–${last}`)} legend={false}>
        {list.map((v) => <g key={v}><line x1={L} x2={L + pw} y1={yy(v)} y2={yy(v)} stroke={v ? GRID : AXIS} strokeWidth={v ? 0.6 : 0.9} /><text x={L - 4} y={yy(v) + fs * 0.35} textAnchor="end" fill={AXIS}>{v}</text></g>)}
        {yrs.filter((y) => y % 5 === 0).map((y) => <text key={y} x={x(y)} y={T + ph + fs * 1.2} textAnchor="middle" fill={AXIS}>{y}</text>)}
        <path d={path(tot)} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="4 2.5" />
        {ser.map((s) => <path key={s.t} d={path(s.v)} fill="none" stroke={col(s.t, o)} strokeWidth={2} strokeLinejoin="round" />)}
        {ends.map((e, i) => <text key={e.label} x={L + pw + 5} y={ly[i] + fs * 0.35}><tspan fill={e.color} fontWeight={700}>━ </tspan>{e.label} {e.v}</text>)}
        <text x={L + pw / 2} y={H - fs * 0.4} textAnchor="middle">{tr(o, '연도', 'Year')}</text>
        <text transform={`translate(${fs * 0.9} ${T + ph / 2}) rotate(-90)`} textAnchor="middle">{tr(o, '누적 폐관 수(곳)', 'Cumulative closures')}</text>
      </Frame>,
      csv: [[tr(o, '연도', 'Year'), ...TYPES.map((t) => tName(t, o)), tr(o, '전체', 'All')], ...yrs.map((y, i) => [y, ...ser.map((s) => s.v[i]), tot[i]])],
      caption: tr(o, `서울시 영화관 누적 폐관 수(유형별), ${first}–${last}년. 점선은 전체. ${SRC_KO}`, `Cumulative number of cinema closures in Seoul by type, ${first}–${last}. The dashed line shows all types. ${SRC_EN}`),
    }
  },
}

const F_ERA: Fig = {
  id: 'era', label: '시기별 폐관 수', en: 'Closures by period', ratio: 0.55,
  build(c, o, W, H) {
    const eras = ERAS.map((e) => ({ ...e, label: o.lang === 'en' ? (e.id === 'pre' ? 'Before 2000' : e.id === '2020s' ? '2020s¹' : e.id) : e.id === 'pre' ? '2000년 전' : e.id === '2020s' ? '2020년대¹' : e.label }))
    const rows = eras.map((e) => { const r = zero(); c.filter((d) => d.y >= e.from && d.y <= e.to).forEach((d) => r[d.t]++); return r })
    const fs = o.fs * PT, L = fs * 3.4, B = fs * 3.2, T = topPad(o), R = 6, pw = W - L - R, ph = H - T - B
    const { top, list } = ticks(Math.max(...rows.flatMap((r) => TYPES.map((t) => r[t]))) * 1.08)
    const gw = pw / eras.length, bw = Math.min((gw * 0.78) / 3, 34), yy = (v: number) => T + ph - (v / top) * ph
    return {
      svg: <Frame W={W} H={H} o={o} title={tr(o, '서울시 영화관 시기별·유형별 폐관 수', 'Cinema closures in Seoul by period and type')}>
        {list.map((v) => <g key={v}><line x1={L} x2={L + pw} y1={yy(v)} y2={yy(v)} stroke={v ? GRID : AXIS} strokeWidth={v ? 0.6 : 0.9} /><text x={L - 4} y={yy(v) + fs * 0.35} textAnchor="end" fill={AXIS}>{v}</text></g>)}
        {rows.map((r, i) => <g key={i}>{TYPES.map((t, j) => { const x0 = L + i * gw + gw / 2 - 1.5 * bw + j * bw; return <g key={t}><rect x={x0 + 1} width={bw - 2} y={yy(r[t])} height={Math.max(yy(0) - yy(r[t]), 0)} fill={col(t, o)}><title>{`${eras[i].label} · ${tName(t, o)} ${r[t]}`}</title></rect><text x={x0 + bw / 2} y={yy(r[t]) - 3} textAnchor="middle" fontSize={fs * 0.9}>{r[t]}</text></g> })}
          <text x={L + i * gw + gw / 2} y={T + ph + fs * 1.3} textAnchor="middle">{eras[i].label}</text></g>)}
        <text x={L + pw / 2} y={H - fs * 0.4} textAnchor="middle">{tr(o, '폐관 시기', 'Period of closure')}</text>
        <text transform={`translate(${fs * 0.9} ${T + ph / 2}) rotate(-90)`} textAnchor="middle">{tr(o, '폐관 수(곳)', 'Number of closures')}</text>
      </Frame>,
      csv: [[tr(o, '시기', 'Period'), ...TYPES.map((t) => tName(t, o)), tr(o, '합계', 'Total')], ...rows.map((r, i) => [eras[i].label, ...TYPES.map((t) => r[t]), sum(r)])],
      caption: tr(o, `서울시 영화관 시기별·유형별 폐관 수(n=${c.length}). ¹2020년대는 2026년 9월까지. ${SRC_KO}`, `Number of cinema closures in Seoul by period and type (n = ${c.length}). ¹2020s: through September 2026. ${SRC_EN}`),
    }
  },
}

const F_GU: Fig = {
  id: 'gu', label: '자치구별 폐관 수', en: 'Closures by district (gu)', ratio: 0.62,
  build(c, o, W, H) {
    const gn = (g: string) => (o.lang === 'en' ? EN_GU[g] ?? g : g)
    const gus = [...new Set(c.map((d) => d.v.gu || '미상'))]
    const rows = gus.map((g) => { const r = zero(); c.filter((d) => (d.v.gu || '미상') === g).forEach((d) => r[d.t]++); return { g, r } }).sort((a, b) => sum(b.r) - sum(a.r) || a.g.localeCompare(b.g))
    const fs = o.fs * PT, L = fs * (o.lang === 'en' ? Math.max(...rows.map(({ g }) => gn(g).length)) * 0.58 + 1 : 5), T = topPad(o), B = fs * 2.8, R = fs * 2, pw = W - L - R, ph = H - T - B
    const { top, list } = ticks(Math.max(...rows.map((r) => sum(r.r))))
    const bh = ph / rows.length, x = (v: number) => L + (v / top) * pw
    return {
      svg: <Frame W={W} H={H} o={o} title={tr(o, '서울시 자치구별 영화관 폐관 수', 'Cinema closures in Seoul by district')}>
        {list.map((v) => <g key={v}><line x1={x(v)} x2={x(v)} y1={T} y2={T + ph} stroke={v ? GRID : AXIS} strokeWidth={v ? 0.6 : 0.9} /><text x={x(v)} y={T + ph + fs * 1.2} textAnchor="middle" fill={AXIS}>{v}</text></g>)}
        {rows.map(({ g, r }, i) => { let acc = 0; const yb = T + i * bh + bh * 0.14; return <g key={g}>
          <text x={L - 4} y={yb + bh * 0.36 + fs * 0.35} textAnchor="end">{gn(g)}</text>
          {TYPES.map((t) => { const n = r[t]; if (!n) return null; const x0 = x(acc); acc += n; return <rect key={t} x={x0} width={Math.max(x(acc) - x0 - 0.8, 0.6)} y={yb} height={bh * 0.72} fill={col(t, o)}><title>{`${gn(g)} · ${tName(t, o)} ${n}`}</title></rect> })}
          <text x={x(sum(r)) + 3} y={yb + bh * 0.36 + fs * 0.35} fontSize={fs * 0.9}>{sum(r)}</text></g> })}
        <text x={L + pw / 2} y={H - fs * 0.3} textAnchor="middle">{tr(o, '폐관 수(곳)', 'Number of closures')}</text>
      </Frame>,
      csv: [[tr(o, '자치구', 'District'), ...TYPES.map((t) => tName(t, o)), tr(o, '합계', 'Total')], ...rows.map(({ g, r }) => [gn(g), ...TYPES.map((t) => r[t]), sum(r)])],
      caption: tr(o, `서울시 자치구별 영화관 폐관 수(유형별, n=${c.length}; ${Math.min(...c.map((d) => d.y))}년–2026년 9월). ${SRC_KO}`, `Number of cinema closures by district (gu) and type, Seoul (n = ${c.length}; ${Math.min(...c.map((d) => d.y))}–September 2026). ${SRC_EN}`),
    }
  },
}

const F_LIFE: Fig = {
  id: 'life', label: '폐관까지 운영 기간', en: 'Years in operation before closure', ratio: 0.5,
  build(c, o, W, H) {
    const ok = c.filter((d) => d.life !== null)
    const BIN = 5, maxb = 8 // 40년 이상은 한 칸
    const cats = Array.from({ length: maxb + 1 }, (_, i) => (i < maxb ? `${i * BIN}–${i * BIN + BIN - 1}` : `${maxb * BIN}+`))
    const rows = cats.map(() => zero())
    ok.forEach((d) => rows[Math.min(Math.floor(d.life! / BIN), maxb)][d.t]++)
    const med = (t?: VenueType) => { const a = ok.filter((d) => !t || d.t === t).map((d) => d.life!).sort((x, y) => x - y); return a.length ? a[Math.floor((a.length - 1) / 2)] : null }
    return {
      svg: <Frame W={W} H={H} o={o} title={tr(o, '폐관한 서울시 영화관의 운영 기간', 'Years in operation of closed cinemas in Seoul')}><VStack W={W} H={H} o={o} cats={cats} rows={rows} every={o.width === 84 ? 2 : 1} xlab={tr(o, '개관부터 폐관까지 운영 기간(년)', 'Years from opening to closure')} ylab={tr(o, '영화관 수(곳)', 'Number of cinemas')} /></Frame>,
      csv: [[tr(o, '운영 기간(년)', 'Years in operation'), ...TYPES.map((t) => tName(t, o)), tr(o, '합계', 'Total')], ...cats.map((k, i) => [k, ...TYPES.map((t) => rows[i][t]), sum(rows[i])])],
      caption: tr(o, `폐관한 서울시 영화관의 운영 기간 분포(2026년 9월까지 폐관, 5년 구간, n=${ok.length}; 개관일을 알 수 없는 ${c.length - ok.length}곳 제외). 중앙값 전체 ${med()}년, ${TYPES.map((t) => `${TYPE_STYLE[t].short} ${med(t) ?? '–'}년`).join(', ')}. 개관은 실제 개관 연도(확인된 곳) 또는 LOCALDATA 인허가일. ${SRC_KO}`, `Distribution of years in operation among cinemas in Seoul that closed by September 2026 (5-year bins, n = ${ok.length}; ${c.length - ok.length} cinemas with unknown opening dates excluded). Median: all ${med()} years; ${TYPES.map((t) => `${EN_SHORT[t].toLowerCase()} ${med(t) ?? '–'}`).join(', ')} years. Opening year is the verified founding year where available, otherwise the LOCALDATA licence date. ${SRC_EN}`),
    }
  },
}

const F_PLAN: Fig = {
  id: 'plan', label: '영화관의 공간 구성', en: 'Spatial composition of a cinema', group: 'space', ratio: 0.82, fileKo: '영화관_공간구성', fileEn: 'cinema_spatial_composition',
  build(_c, o, W, H) {
    return {
      svg: <Frame W={W} H={H} o={o} title={tr(o, '영화관의 공간 구성', 'Spatial composition of a cinema')} legend={false}><g dangerouslySetInnerHTML={{ __html: planSvg(o, W, H) }} /></Frame>,
      csv: [[tr(o, '번호', 'No.'), tr(o, '공간', 'Space'), tr(o, '그림에 표시한 내용', 'Shown in the figure')], [1, tr(o, '홀', 'Hall'), tr(o, '매표·매점, 대기공간', 'Tickets/concession, waiting areas')], ['-', tr(o, '기타', 'Other'), tr(o, '화장실(번호 없이 무채색으로 표시)', 'Restrooms (shown in neutral grey, unnumbered)')], [2, tr(o, '통로', 'Corridor'), tr(o, '홀과 상영관을 잇는 공용 통로, 에스컬레이터 앞 통로', 'Shared corridor between hall and auditoriums; corridor to escalator')], [3, tr(o, '상영관', 'Auditorium'), tr(o, '상영관 8개(스크린, 객석 열, 출입구)', '8 auditoriums (screen, seat rows, entrances)')], [4, tr(o, '지원공간', 'Support space'), tr(o, '상영관 뒤편과 하부의 실', 'Back-of-house rooms')]],
      caption: tr(o, '영화관의 공간 구성(멀티플렉스 평면 예시). 홀·통로·상영관·지원공간의 배치와 관객 동선을 단순화하여 표시함. [원 도면 출처] 참고, 연구자 재구성.', 'Spatial composition of a cinema (plan of a multiplex). The layout of hall, corridor, auditoriums and support spaces and the audience route are simplified. Redrawn by the author after [source of the original plan].'),
    }
  },
}

const F_HALL: Fig = {
  id: 'hall', label: '상영관 단면(재구성)', en: 'Auditorium section (redrawn)', ratio: 0.57, group: 'space', fileKo: '상영관_단면', fileEn: 'auditorium_section',
  build(_c, o, W, H) {
    const fs = o.fs * PT, keys = HALL_KEYS[o.lang], cols = o.width === 84 ? 1 : 3
    const rows = Math.ceil(keys.length / cols), legH = rows * fs * 1.6 + fs * 0.8
    const top = o.title ? fs * 2 : 0, artH = H - legH - top, artW = Math.min(W, artH * 2)
    const sc = artW / 504
    return {
      svg: <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={o.lang === 'en' ? (o.serif ? SERIF_EN : SANS_EN) : o.serif ? SERIF : SANS} fontSize={fs} fill={INK}>
        <rect width={W} height={H} fill="#fff" />
        {o.title && <text x={0} y={fs * 1.1} fontWeight={700} fontSize={fs * 1.15}>{tr(o, '복층형 상영관 단면', 'Section of a two-level auditorium')}</text>}
        <g transform={`translate(${(W - artW) / 2} ${top}) scale(${sc}) translate(-30 -22)`}><HallSectionArt bw={!o.color} /></g>
        {keys.map(([k], i) => { const cx = (W / cols) * (i % cols), cy = top + artH + fs * 1.3 + Math.floor(i / cols) * fs * 1.6; return <g key={k} transform={`translate(${cx + fs * 0.7} ${cy})`}><circle r={fs * 0.62} fill="#111" /><text y={fs * 0.32} textAnchor="middle" fontSize={fs * 0.8} fontWeight={700} fill="#fff">{i + 1}</text><text x={fs * 1.1} y={fs * 0.35}>{k}</text></g> })}
      </svg>,
      csv: [[tr(o, '번호', 'No.'), tr(o, '공간', 'Space'), tr(o, '설명', 'Description')], ...keys.map(([a, b], i) => [i + 1, a, b])],
      caption: tr(o, `복층형 상영관 단면. ${keys.map(([a], i) => `${i + 1} ${a}`).join(', ')}. ${HALL_SOURCE.ko}`, `Section of a two-level cinema auditorium. ${keys.map(([a], i) => `${i + 1} ${a}`).join('; ')}. ${HALL_SOURCE.en}`),
    }
  },
}

const F_SONGPA: Fig = {
  id: 'songpa-change', label: 'CGV송파 전용 전후 평면', en: 'CGV Songpa before/after conversion', ratio: 0.37, ratio84: 1.42, group: 'space', fileKo: 'CGV송파_전용전후_평면', fileEn: 'cgv_songpa_conversion_plan',
  build(_c, o, W, H) {
    const fs = o.fs * PT, t = SP_TEXT[o.lang], p = spPalette(o.color), narrow = o.width === 84
    const top = o.title ? fs * 2 : 0, headH = fs * 1.9
    const legRows = narrow ? 2 : 1, legH = legRows * fs * 1.5 + fs * 1.8
    const gap = fs * 1.6, pw = narrow ? W : (W - gap) / 2
    const artH = narrow ? Math.min((H - top - legH) / 2 - headH - fs * 0.6, pw * SP_VIEW.h / SP_VIEW.w) : Math.min(H - top - headH - legH, pw * SP_VIEW.h / SP_VIEW.w)
    const sc = artH / SP_VIEW.h, artW = SP_VIEW.w * sc
    const fsArt = (fs * 0.85) / sc
    const panel = (phase: 'before' | 'after', x0: number, y0: number) => <g key={phase}>
      <text x={x0} y={y0 + fs * 1.1} fontWeight={700} fontSize={fs * 1.05} fill={phase === 'before' ? (o.color ? '#2d4677' : INK) : (o.color ? '#1f7a6f' : INK)}>{phase === 'before' ? t.before : t.after}</text>
      <line x1={x0} x2={x0 + pw} y1={y0 + fs * 1.55} y2={y0 + fs * 1.55} stroke="#bbb" strokeWidth={0.6} />
      <g transform={`translate(${x0 + (pw - artW) / 2} ${y0 + headH}) scale(${sc}) translate(${-SP_VIEW.x} ${-SP_VIEW.y})`}><SongpaPlanArt phase={phase} color={o.color} lang={o.lang} fs={fsArt} /></g>
    </g>
    const y2 = narrow ? top + headH + artH + fs * 1.2 : top
    const ly = y2 + headH + artH + fs * 1.3
    const items: [ReactNode, string][] = [
      [<rect width={fs * 1.2} height={fs * 0.8} y={-fs * 0.55} fill={p.cin} stroke={p.cinLine} strokeWidth={1} />, t.cin],
      [<rect width={fs * 1.2} height={fs * 0.8} y={-fs * 0.55} fill={p.ch} />, t.ch],
      [<rect width={fs * 1.2} height={fs * 0.8} y={-fs * 0.55} fill={p.mass} />, t.mass],
      [<rect width={fs * 1.2} height={fs * 0.8} y={-fs * 0.55} fill={p.floor} stroke="#bbb" strokeWidth={0.5} />, t.floor],
    ]
    let lx = 0, row = 0
    const leg = items.map(([sym, txt]) => {
      const w = fs * 2.6 + txt.length * fs * (o.lang === 'en' ? 0.56 : 0.95)
      if (narrow && lx + w > W) { lx = 0; row++ }
      const g = <g key={txt} transform={`translate(${lx} ${ly + row * fs * 1.5})`}>{sym}<text x={fs * 1.6} y={fs * 0.2}>{txt}</text></g>
      lx += w
      return g
    })
    return {
      svg: <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={o.lang === 'en' ? (o.serif ? SERIF_EN : SANS_EN) : o.serif ? SERIF : SANS} fontSize={fs} fill={INK}>
        <rect width={W} height={H} fill="#fff" />
        {panel('before', 0, top)}
        {!narrow && <line x1={W / 2} x2={W / 2} y1={top + headH} y2={top + headH + artH} stroke="#bbb" strokeWidth={0.6} />}
        {panel('after', narrow ? 0 : pw + gap, y2)}
        {leg}
        <text x={W} y={ly + (legRows - 1) * fs * 1.5 + (narrow ? fs * 1.5 : 0)} textAnchor="end" fontSize={fs * 0.82} fill="#666">{t.nts}</text>
      </svg>,
      csv: [[tr(o, '구분', 'Phase'), tr(o, '주요 공간', 'Main spaces')], [t.before, tr(o, '상영관 6, 푸드코트', '6 auditoriums, food court')], [t.after, tr(o, '대예배실, 교육실, 커뮤니티', 'Main sanctuary, education rooms, community space')]],
      caption: tr(o, `CGV송파(가든파이브 라이프 10층)의 전용 전후 평면 개념도. 왼쪽은 영화관 운영 당시, 오른쪽은 교회 전용 계획안. ${SP_SOURCE.ko}`, `Conceptual floor plans of CGV Songpa (10th floor, Garden Five Life) before and after conversion. Left: as a cinema; right: proposed church use. ${SP_SOURCE.en}`),
    }
  },
}

const F_LOC: Fig[] = LOC_TARGETS.map((tg) => ({
  id: 'loc-' + tg.id, label: `${tg.ko} 위치도`, en: `${tg.en} location map`, group: 'loc' as const, ratio: 0.8, fileKo: `위치도_${tg.ko}`, fileEn: `location_${tg.id}`,
  build(_c: Closure[], o: Opt, W: number, H: number, x: { d: DataSet; all: Venue[] }) {
    const fs = o.fs * PT, top = o.title ? fs * 2 : 0, T = findTarget(tg, x.all)
    return {
      svg: <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={o.lang === 'en' ? (o.serif ? SERIF_EN : SANS_EN) : o.serif ? SERIF : SANS} fontSize={fs} fill={INK}>
        <rect width={W} height={H} fill="#fff" />
        {o.title && <text x={0} y={fs * 1.1} fontWeight={700} fontSize={fs * 1.15}>{tr(o, `${tg.ko} 위치도`, `Location of ${tg.en}`)}</text>}
        <LocationMap d={x.d} all={x.all} tg={tg} lang={o.lang} color={o.color} fs={fs} W={W} H={H} top={top} />
      </svg>,
      csv: [[tr(o, '이름', 'Name'), tr(o, '경도', 'Longitude'), tr(o, '위도', 'Latitude'), tr(o, '위치', 'Location')], [tr(o, tg.ko, tg.en), T.lon, T.lat, tr(o, tg.noteKo, tg.noteEn)]],
      caption: locCaption(tg, o.lang),
    }
  },
}))

const F_OVERVIEW: Fig = {
  id: 'loc-all', label: '세 영화관 위치(서울 전체)', en: 'Case cinemas in Seoul', group: 'loc', ratio: 0.62, fileKo: '위치도_서울전체', fileEn: 'location_overview',
  build(_c, o, W, H, x) {
    const fs = o.fs * PT, top = o.title ? fs * 2 : 0
    return {
      svg: <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={o.lang === 'en' ? (o.serif ? SERIF_EN : SANS_EN) : o.serif ? SERIF : SANS} fontSize={fs} fill={INK}>
        <rect width={W} height={H} fill="#fff" />
        {o.title && <text x={0} y={fs * 1.1} fontWeight={700} fontSize={fs * 1.15}>{tr(o, '사례 영화관의 위치', 'Locations of the case cinemas')}</text>}
        <SeoulOverview d={x.d} all={x.all} lang={o.lang} color={o.color} fs={fs} W={W} H={H} top={top} guName={(g) => (o.lang === 'en' ? EN_GU[g] ?? g : g)} />
      </svg>,
      csv: [[tr(o, '번호', 'No.'), tr(o, '이름', 'Name'), tr(o, '경도', 'Longitude'), tr(o, '위도', 'Latitude')], ...LOC_TARGETS.map((tg, i) => { const T = findTarget(tg, x.all); return [i + 1, tr(o, tg.ko, tg.en), T.lon, T.lat] })],
      caption: overviewCaption(o.lang),
    }
  },
}

const FIGS: Fig[] = [F_YEAR, F_CUM, F_ERA, F_GU, F_LIFE, F_PLAN, F_HALL, F_SONGPA, F_OVERVIEW, ...F_LOC]

async function saveFile(filename: string, data: Blob) {
  const c = (window as any).claude
  if (c?.use) {
    const d = await c.use('downloads').catch(() => null)
    if (d) { await d.save({ filename, data }); return }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(data); a.download = filename; a.click()
}
function svgText(el: SVGSVGElement) { return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(el) }
async function svgToPng(el: SVGSVGElement, dpi: number) {
  const W = +el.getAttribute('width')!, H = +el.getAttribute('height')!, k = dpi / 96
  const img = new Image()
  img.src = URL.createObjectURL(new Blob([svgText(el)], { type: 'image/svg+xml' }))
  await img.decode()
  const cv = document.createElement('canvas'); cv.width = Math.round(W * k); cv.height = Math.round(H * k)
  const g = cv.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height)
  return new Promise<Blob>((ok) => cv.toBlob((b) => ok(b!), 'image/png'))
}

export default function Figures({ all, data, onBack }: { all: Venue[]; data: DataSet; onBack: () => void }) {
  const [id, setId] = useState(FIGS[0].id)
  const [o, setO] = useState<Opt>({ lang: 'ko', color: true, width: 174, title: false, serif: false, partial: false, events: true, fs: 8 })
  const [msg, setMsg] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const closures = useMemo<Closure[]>(() => all.filter((v) => !isOpen(v) && v.closeD).map((v) => {
    const y = v.closeD!.getFullYear(), oy = openYear(v)
    return { v, y, t: typeAt(v, y), life: oy !== null && oy <= y ? y - oy : null }
  }), [all])
  const fig = FIGS.find((f) => f.id === id)!
  const W = Math.round(o.width * MM), H = Math.round(W * (o.width === 84 ? fig.ratio84 ?? fig.ratio * 1.35 : fig.ratio))
  const built = fig.build(closures, o, W, H, { d: data, all })
  const name = o.lang === 'en' ? `${fig.fileEn ?? 'seoul_cinema_closures_' + fig.id}_${o.width}mm${o.color ? '' : '_bw'}_en` : `${fig.fileKo ?? '서울영화관_폐관_' + fig.id}_${o.width}mm${o.color ? '' : '_흑백'}`
  const set = <K extends keyof Opt>(k: K, v: Opt[K]) => setO({ ...o, [k]: v })
  const svgEl = () => ref.current?.querySelector('svg') as SVGSVGElement
  const run = async (f: () => Promise<void>, done: string) => { try { await f(); setMsg(done) } catch (e: any) { setMsg(e?.code === 'declined' ? '저장을 취소했습니다.' : '저장하지 못했습니다.') } }

  return (
    <div className="figs">
      <header className="figs-head">
        <button onClick={onBack}>← 이야기로 돌아가기</button>
        <h1>논문용 그림</h1>
        <p>흰 바탕에 mm 단위로 크기를 맞춘 그림입니다. 고른 뒤 SVG·PNG(300dpi)·CSV로 저장할 수 있습니다.</p>
      </header>
      <div className="figs-body">
        <nav className="figs-list" aria-label="그림 목록">
          <div className="figs-lang" role="group" aria-label="그림 언어">{(['ko', 'en'] as const).map((l) => <button key={l} aria-pressed={o.lang === l} onClick={() => set('lang', l)}>{l === 'ko' ? '한국어' : 'English'}</button>)}</div>
          {(['closure', 'space', 'loc'] as const).map((g) => <div key={g} className="figs-group">
            <h3>{g === 'closure' ? tr(o, '서울시 영화관 폐관', 'Cinema closures in Seoul') : g === 'space' ? tr(o, '영화관의 공간', 'Cinema space') : tr(o, '영화관 위치도', 'Location maps')}</h3>
            {FIGS.map((f, i) => ((f.group ?? 'closure') === g ? <button key={f.id} aria-pressed={f.id === id} onClick={() => setId(f.id)}><b>{i + 1}</b> {o.lang === 'en' ? f.en : f.label}</button> : null))}
          </div>)}
        </nav>
        <main className="figs-main">
          <div className="figs-paper" ref={ref} style={{ width: Math.round(W * (o.width === 84 ? 1.7 : 1.2)) }}>{built.svg}</div>
          <p className="figs-size">실제 크기 {o.width}×{Math.round(H / MM)}mm · 글자 {o.fs}pt (화면에서는 크게 보여 줍니다)</p>
          <div className="figs-cap"><b>{o.lang === 'en' ? 'Caption (copy as is)' : '그림 설명(복사해서 쓰세요)'}</b><p>{built.caption}</p></div>
        </main>
        <aside className="figs-opts">
          <fieldset><legend>크기</legend>
            {([[84, '1단 84mm'], [174, '2단 174mm']] as const).map(([w, l]) => <label key={w}><input type="radio" checked={o.width === w} onChange={() => set('width', w)} /> {l}</label>)}
          </fieldset>
          <fieldset><legend>색</legend>
            <label><input type="radio" checked={o.color} onChange={() => set('color', true)} /> 컬러</label>
            <label><input type="radio" checked={!o.color} onChange={() => set('color', false)} /> 흑백 인쇄용</label>
          </fieldset>
          <fieldset><legend>글자</legend>
            <label><input type="radio" checked={!o.serif} onChange={() => set('serif', false)} /> 고딕</label>
            <label><input type="radio" checked={o.serif} onChange={() => set('serif', true)} /> 명조</label>
            <label>크기 <select value={o.fs} onChange={(e) => set('fs', +e.target.value)}>{[7, 8, 9, 10].map((n) => <option key={n} value={n}>{n}pt</option>)}</select></label>
          </fieldset>
          <fieldset><legend>표시</legend>
            <label><input type="checkbox" checked={o.title} onChange={(e) => set('title', e.target.checked)} /> 그림 안에 제목 넣기</label>
            {fig.opts?.includes('partial') && <label><input type="checkbox" checked={o.partial} onChange={(e) => set('partial', e.target.checked)} /> 2026년(9월까지) 포함</label>}
            {fig.opts?.includes('events') && <label><input type="checkbox" checked={o.events} onChange={(e) => set('events', e.target.checked)} /> 금융위기·코로나19 음영</label>}
          </fieldset>
          <div className="figs-save">
            <button onClick={() => run(async () => saveFile(`${name}.png`, await svgToPng(svgEl(), 300)), 'PNG를 저장했습니다.')}>PNG 저장 (300dpi)</button>
            <button onClick={() => run(async () => saveFile(`${name}.svg`, new Blob([svgText(svgEl())], { type: 'image/svg+xml' })), 'SVG를 저장했습니다.')}>SVG 저장 (편집용)</button>
            <button onClick={() => run(async () => saveFile(`${name}.csv`, new Blob(['﻿' + built.csv.map((r) => r.join(',')).join('\n')], { type: 'text/csv' })), 'CSV를 저장했습니다.')}>CSV 저장 (그림 숫자)</button>
            <p role="status">{msg}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
