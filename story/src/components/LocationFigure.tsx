// 논문용 영화관 위치도. 홈페이지 지도와 같은 회색 배경지도(녹지·물·도로·행정동 이름)·지하철 노선·역·유형 색 점을 SVG로 그린다.
import type { ReactNode } from 'react'
import { DATA_DATE, TYPES, TYPE_STYLE, type VenueType } from '../config'
import { isOpen, type DataSet, type Venue } from '../data'

export type LocTarget = { id: string; ko: string; en: string; find?: string; lon?: number; lat?: number; type?: VenueType; closed?: boolean; noteKo: string; noteEn: string; srcKo?: string; srcEn?: string }

// 경동극장은 LOCALDATA에 없는 옛 극장이라 위치를 따로 넣었다(현 스타벅스 경동1960, 경동시장 신관. 좌표: Overture Maps 장소 자료)
export const LOC_TARGETS: LocTarget[] = [
  { id: 'kd', ko: '경동극장', en: 'Gyeongdong Theater', lon: 127.038635, lat: 37.579128, type: '일반영화관', closed: true,
    noteKo: '동대문구 제기동, 경동시장 신관(현 스타벅스 경동1960)', noteEn: 'Jegi-dong, Dongdaemun-gu; Gyeongdong Market annex (now Starbucks Gyeongdong 1960)',
    srcKo: '경동극장 위치는 Overture Maps 장소 자료(스타벅스 경동1960, 고산자로36길 3)로 표시', srcEn: 'Location of Gyeongdong Theater from Overture Maps places (Starbucks Gyeongdong 1960, 3 Gosanja-ro 36-gil)' },
  { id: 'songpa', ko: 'CGV송파', en: 'CGV Songpa', find: 'CGV송파', noteKo: '송파구 문정동, 가든파이브 라이프 10층', noteEn: 'Munjeong-dong, Songpa-gu; Garden Five Life, 10F' },
  { id: 'picca', ko: 'CGV피카디리1958', en: 'CGV Piccadilly 1958', find: 'CGV피카디리1958', noteKo: '종로구 돈의동, 종로3가', noteEn: 'Donui-dong, Jongno-gu (Jongno 3-ga)' },
]

// 영문 그림용 이름(국어의 로마자 표기법·역 공식 영문명). 이 위치도 범위에 드는 역·행정동만
const EN_NAME: Record<string, string> = {
  광화문: 'Gwanghwamun', 명동: 'Myeong-dong', 문정: 'Munjeong', 복정: 'Bokjeong', 신답: 'Sindap', 신설동: 'Sinseol-dong', 안국: 'Anguk', 안암: 'Anam', 용두: 'Yongdu',
  을지로3가: 'Euljiro 3-ga', 을지로4가: 'Euljiro 4-ga', 을지로입구: 'Euljiro 1-ga', 장지: 'Jangji', 제기동: 'Jegi-dong', 종각: 'Jonggak', 종로3가: 'Jongno 3-ga', 종로5가: 'Jongno 5-ga', 청량리: 'Cheongnyangni', 충무로: 'Chungmuro',
  답십리1동: 'Dapsimni 1-dong', 문정1동: 'Munjeong 1-dong', 문정2동: 'Munjeong 2-dong', 안암동: 'Anam-dong', 용신동: 'Yongsin-dong', 을지로동: 'Euljiro-dong', 이화동: 'Ihwa-dong', 장지동: 'Jangji-dong',
  전농1동: 'Jeonnong 1-dong', '종로1·2·3·4가동': 'Jongno 1-4-ga-dong', '종로5·6가동': 'Jongno 5-6-ga-dong', 청량리동: 'Cheongnyangni-dong',
}
const P = { land: '#f3f3f3', green: '#e2e2e2', water: '#d0d3d6', road: '#ffffff', case: '#d6d6d6', minor: '#e9e9e9' }
const R_M = 1000 // 그림 가로 반폭(m)
const RING = 500 // 반경 원(m)

type Ctx = { x: (lon: number) => number; y: (lat: number) => number; box: [number, number, number, number] }
const inBox = (c: number[], b: Ctx['box']) => c[0] >= b[0] && c[0] <= b[2] && c[1] >= b[1] && c[1] <= b[3]
const path = (ring: number[][], t: Ctx, close: boolean) => ring.map((c, i) => `${i ? 'L' : 'M'}${t.x(c[0]).toFixed(1)},${t.y(c[1]).toFixed(1)}`).join('') + (close ? 'Z' : '')
function polys(fc: any, t: Ctx) {
  const out: string[] = []
  for (const f of fc?.features ?? []) {
    const g = f.geometry; if (!g) continue
    const ps: number[][][][] = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
    for (const p of ps) if (p[0].some((c) => inBox(c, t.box))) out.push(p.map((r) => path(r, t, true)).join(''))
  }
  return out.join('')
}
function lines(fc: any, t: Ctx, filter: (f: any) => boolean = () => true) {
  const out: string[] = []
  for (const f of fc?.features ?? []) {
    if (!filter(f)) continue
    const g = f.geometry; if (!g) continue
    const ls: number[][][] = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : []
    for (const l of ls) if (l.some((c) => inBox(c, t.box))) out.push(path(l, t, false))
  }
  return out.join('')
}

export function findTarget(tg: LocTarget, all: Venue[]) {
  const v = tg.find ? all.find((x) => x.name === tg.find && x.lon != null) : undefined
  return { lon: v?.lon ?? tg.lon!, lat: v?.lat ?? tg.lat!, type: (v?.type ?? tg.type)!, closed: v ? !isOpen(v) : !!tg.closed, v }
}

export function LocationMap({ d, all, tg, lang, color, fs, W, H, top }: { d: DataSet; all: Venue[]; tg: LocTarget; lang: 'ko' | 'en'; color: boolean; fs: number; W: number; H: number; top: number }) {
  const T = findTarget(tg, all)
  const legH = fs * (W < 400 ? 3.7 : 2.2), mapH = H - top - legH
  const k = W / (2 * R_M) // px per m
  const my = 111320, mx = 111320 * Math.cos((T.lat * Math.PI) / 180)
  const halfLon = R_M / mx, halfLat = mapH / 2 / k / my
  const t: Ctx = { x: (lon) => W / 2 + (lon - T.lon) * mx * k, y: (lat) => top + mapH / 2 - (lat - T.lat) * my * k, box: [T.lon - halfLon * 1.3, T.lat - halfLat * 1.3, T.lon + halfLon * 1.3, T.lat + halfLat * 1.3] }
  const col = (ty: VenueType) => (color ? TYPE_STYLE[ty].color : ({ 멀티플렉스: '#2b2b2b', '독립·예술영화전용관': '#7a7a7a', 일반영화관: '#b0b0b0' } as Record<VenueType, string>)[ty])
  const ok = (key: keyof DataSet) => d[key]?.status === 'ok'
  const w = (m: number) => Math.max(m * k, 0.6) // 도로 폭(m 단위 → px)
  const road = (r: number) => (f: any) => f.properties?.rank === r
  const clip = `loc-clip-${tg.id}`
  // 주변 영화관(같은 좌표는 한 번만, 대상 자리 제외)
  const seen = new Set<string>([`${T.lon.toFixed(4)},${T.lat.toFixed(4)}`])
  const others = all.filter((v) => v.lon != null && v.lat != null && inBox([v.lon, v.lat], t.box)).filter((v) => { const key = `${v.lon!.toFixed(4)},${v.lat!.toFixed(4)}`; if (seen.has(key)) return false; seen.add(key); return true })
    .sort((a, b) => Number(isOpen(a)) - Number(isOpen(b)))
  const stations = ok('stations') ? d.stations.data.features.filter((f: any) => inBox(f.geometry.coordinates, t.box)) : []
  const dongs = ok('bmDong') ? d.bmDong.data.features.filter((f: any) => inBox(f.geometry.coordinates, t.box)) : []
  const cx = W / 2, cy = top + mapH / 2, ringR = RING * k
  const name = lang === 'en' ? tg.en : tg.ko
  const lab: ReactNode[] = []
  const nameW = (name.length * (lang === 'en' ? 0.6 : 1.02) + 0.6) * fs * 1.05
  const box = [cx + 10, cy - 10 - fs * 1.1, cx + 13 + nameW, cy - 10 + fs * 0.5] // 대상 이름표 자리
  const hit = (a: number[]) => a[0] < box[2] && a[2] > box[0] && a[1] < box[3] && a[3] > box[1]
  // 역 이름(같은 이름은 한 번만). 대상 이름표와 겹치면 왼쪽 아래로 옮긴다
  const named = new Set<string>()
  stations.forEach((f: any, i: number) => {
    const [sx, sy] = [t.x(f.geometry.coordinates[0]), t.y(f.geometry.coordinates[1])]
    if (sx < 0 || sx > W || sy < top || sy > top + mapH || named.has(f.properties.name)) return
    named.add(f.properties.name)
    const txt = lang === 'en' ? `${EN_NAME[f.properties.name] ?? f.properties.name} Stn.` : `${f.properties.name}역`, tw = txt.length * fs * 0.82 * (lang === 'en' ? 0.55 : 0.98)
    const right = !hit([sx + fs * 0.55, sy - fs * 1.3, sx + fs * 0.55 + tw, sy - fs * 0.2])
    lab.push(<text key={'s' + i} x={right ? sx + fs * 0.55 : sx - fs * 0.55} y={right ? sy - fs * 0.45 : sy + fs * 1.1} textAnchor={right ? 'start' : 'end'} fontSize={fs * 0.82} fill="#444" stroke="#fff" strokeWidth={fs * 0.22} paintOrder="stroke">{txt}</text>)
  })
  const sb = lang === 'en' ? [0, 250, 500] : [0, 250, 500]
  return <g>
    <defs><clipPath id={clip}><rect x={0} y={top} width={W} height={mapH} /></clipPath></defs>
    <g clipPath={`url(#${clip})`}>
      <rect x={0} y={top} width={W} height={mapH} fill={P.land} />
      {ok('bmGreen') && <path d={polys(d.bmGreen.data, t)} fill={P.green} fillRule="evenodd" />}
      {ok('bmWater') && <path d={polys({ features: d.bmWater.data.features.filter((f: any) => f.properties.kind === 'area') }, t)} fill={P.water} fillRule="evenodd" />}
      {ok('bmWater') && <path d={lines({ features: d.bmWater.data.features.filter((f: any) => f.properties.kind === 'line') }, t)} fill="none" stroke={P.water} strokeWidth={w(4)} />}
      {ok('bmRoads') && <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={lines(d.bmRoads.data, t, road(3))} stroke={P.minor} strokeWidth={w(5)} />
        <path d={lines(d.bmRoads.data, t, road(2))} stroke={P.case} strokeWidth={w(14)} />
        <path d={lines(d.bmRoads.data, t, road(2))} stroke={P.road} strokeWidth={w(10)} />
        <path d={lines(d.bmRoads.data, t, road(1))} stroke={P.case} strokeWidth={w(24)} />
        <path d={lines(d.bmRoads.data, t, road(1))} stroke={P.road} strokeWidth={w(18)} />
      </g>}
      {ok('gu') && <path d={polys(d.gu.data, t)} fill="none" stroke="#bdbdbd" strokeWidth={0.8} />}
      {dongs.map((f: any, i: number) => <text key={'d' + i} x={t.x(f.geometry.coordinates[0])} y={t.y(f.geometry.coordinates[1])} textAnchor="middle" fontSize={fs * 0.8} fill="#9a9a9a">{lang === 'en' ? EN_NAME[f.properties.name] ?? f.properties.name : f.properties.name}</text>)}
      {ok('lines') && d.lines.data.features.map((f: any, i: number) => { const p = lines({ features: [f] }, t); return p ? <path key={'l' + i} d={p} fill="none" stroke={color ? f.properties.color : '#8a8a8a'} strokeOpacity={0.5} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" /> : null })}
      {stations.map((f: any, i: number) => <circle key={'st' + i} cx={t.x(f.geometry.coordinates[0])} cy={t.y(f.geometry.coordinates[1])} r={f.properties.transfer ? 4.2 : 3.2} fill="#fff" stroke="#8a8a8a" strokeWidth={f.properties.transfer ? 1.2 : 0.9} />)}
      <circle cx={cx} cy={cy} r={ringR} fill="none" stroke="#333" strokeWidth={1} strokeDasharray="4 3" />
      <text x={cx} y={cy - ringR - 3} textAnchor="middle" fontSize={fs * 0.8} fill="#333" stroke={P.land} strokeWidth={fs * 0.25} paintOrder="stroke">{lang === 'en' ? `${RING} m` : `반경 ${RING}m`}</text>
      {others.map((v) => { const c = col(v.type), o = isOpen(v); return <circle key={v.id} cx={t.x(v.lon!)} cy={t.y(v.lat!)} r={3.6} fill={o ? c : '#fff'} stroke={o ? '#fff' : c} strokeWidth={o ? 0.9 : 1.6}><title>{v.name}</title></circle> })}
      {lab}
      {/* 대상 영화관 */}
      <circle cx={cx} cy={cy} r={9.5} fill="none" stroke={col(T.type)} strokeOpacity={0.35} strokeWidth={4} />
      <circle cx={cx} cy={cy} r={6.2} fill={T.closed ? '#fff' : col(T.type)} stroke={T.closed ? col(T.type) : '#fff'} strokeWidth={T.closed ? 2.6 : 1.4} />
      <g transform={`translate(${cx + 13} ${cy - 10})`}>
        <rect x={-3} y={-fs * 1.05} width={nameW} height={fs * 1.5} rx={2} fill="#fff" stroke="#333" strokeWidth={0.8} />
        <text x={fs * 0.15} y={fs * 0.12} fontWeight={700} fontSize={fs * 1.05}>{name}</text>
      </g>
    </g>
    <rect x={0.5} y={top + 0.5} width={W - 1} height={mapH - 1} fill="none" stroke="#555" strokeWidth={1} />
    {/* 방위·축척 */}
    <g transform={`translate(${W - fs * 1.8} ${top + fs * 1.4})`}>
      <path d={`M0,${-fs * 0.9} L${fs * 0.5},${fs * 0.6} L0,${fs * 0.25} L${-fs * 0.5},${fs * 0.6} Z`} fill="#222" />
      <text y={fs * 1.7} textAnchor="middle" fontSize={fs * 0.85} fontWeight={700}>N</text>
    </g>
    <g transform={`translate(${fs * 0.9} ${top + mapH - fs * 1.2})`}>
      <rect x={-fs * 0.4} y={-fs * 1.35} width={sb[2] * k + fs * 2.6} height={fs * 2} fill="#fff" fillOpacity={0.85} />
      <rect x={0} y={-3} width={sb[1] * k} height={3} fill="#222" /><rect x={sb[1] * k} y={-3} width={(sb[2] - sb[1]) * k} height={3} fill="#fff" stroke="#222" strokeWidth={0.6} />
      {sb.map((m) => <text key={m} x={m * k} y={-fs * 0.5} textAnchor="middle" fontSize={fs * 0.75}>{m}</text>)}
      <text x={sb[2] * k + fs * 0.4} y={0} fontSize={fs * 0.75}>m</text>
    </g>
    {/* 범례 */}
    <g transform={`translate(0 ${top + mapH + fs * 1.4})`} fontSize={fs * 0.9}>
      {(() => {
        let x = fs * 0.5, y = 0
        const items: ReactNode[] = []
        const add = (sym: ReactNode, text: string) => { const w = fs * 2.6 + text.length * fs * 0.9 * (lang === 'en' ? 0.55 : 0.98); if (x + w > W + fs) { x = fs * 0.5; y += fs * 1.5 } items.push(<g key={text} transform={`translate(${x} ${y})`}>{sym}<text x={fs * 1.1} y={fs * 0.32}>{text}</text></g>); x += w }
        TYPES.forEach((ty) => add(<circle r={fs * 0.38} fill={col(ty)} />, lang === 'en' ? ({ 멀티플렉스: 'Multiplex', '독립·예술영화전용관': 'Indie/art', 일반영화관: 'General' } as Record<VenueType, string>)[ty] : TYPE_STYLE[ty].short))
        add(<circle r={fs * 0.32} fill="#fff" stroke="#666" strokeWidth={1.4} />, lang === 'en' ? 'Closed' : '폐업')
        add(<circle r={fs * 0.3} fill="#fff" stroke="#8a8a8a" strokeWidth={0.9} />, lang === 'en' ? 'Subway station' : '지하철역')
        add(<line x1={-fs * 0.45} x2={fs * 0.45} stroke="#333" strokeDasharray="3 2" />, lang === 'en' ? `${RING} m radius` : `반경 ${RING}m`)
        return items
      })()}
    </g>
  </g>
}

export function locCaption(tg: LocTarget, lang: 'ko' | 'en') {
  return lang === 'en'
    ? `Location of ${tg.en} (${tg.noteEn}). The dashed circle shows a ${RING} m radius; other cinemas are coloured by type (hollow = closed). Source: Compiled by the author based on LOCALDATA cinema licence records (Ministry of the Interior and Safety, updated ${DATA_DATE}); subway stations from Seoul Open Data Plaza; base map from Overture Maps Foundation (© OpenStreetMap contributors, ODbL).${tg.srcEn ? ' ' + tg.srcEn + '.' : ''}`
    : `${tg.ko} 위치도(${tg.noteKo}). 점선 원은 반경 ${RING}m, 주변 영화관은 유형별 색(속이 빈 점 = 폐업). 자료: 행정안전부 LOCALDATA 영화상영관 인허가(${DATA_DATE} 갱신), 서울열린데이터광장 지하철역 정보, Overture Maps Foundation 배경지도(© OpenStreetMap contributors, ODbL)를 바탕으로 연구자 작성.${tg.srcKo ? ' ' + tg.srcKo + '.' : ''}`
}

// 서울 전체 지도 위에 위치도 대상 영화관들을 함께 표시(번호 = 위치도 순서, 네모 = 각 위치도의 범위)
export function SeoulOverview({ d, all, lang, color, fs, W, H, top, guName }: { d: DataSet; all: Venue[]; lang: 'ko' | 'en'; color: boolean; fs: number; W: number; H: number; top: number; guName: (g: string) => string }) {
  const legH = fs * 2.2, mapH = H - top - legH, pad = fs * 1.2
  const lon0 = 126.764, lon1 = 127.184, lat0 = 37.413, lat1 = 37.702 // 서울 경계 범위
  const mx = 111320 * Math.cos((37.56 * Math.PI) / 180), my = 111320
  const k = Math.min((W - 2 * pad) / ((lon1 - lon0) * mx), (mapH - 2 * pad) / ((lat1 - lat0) * my))
  const ox = (W - (lon1 - lon0) * mx * k) / 2, oy = top + (mapH - (lat1 - lat0) * my * k) / 2
  const t: Ctx = { x: (lon) => ox + (lon - lon0) * mx * k, y: (lat) => oy + (lat1 - lat) * my * k, box: [lon0 - 0.05, lat0 - 0.05, lon1 + 0.05, lat1 + 0.05] }
  const ok = (key: keyof DataSet) => d[key]?.status === 'ok'
  const col = (ty: VenueType) => (color ? TYPE_STYLE[ty].color : ({ 멀티플렉스: '#2b2b2b', '독립·예술영화전용관': '#7a7a7a', 일반영화관: '#b0b0b0' } as Record<VenueType, string>)[ty])
  const clip = 'ov-clip'
  const pts = LOC_TARGETS.map((tg, i) => ({ tg, i, ...findTarget(tg, all) }))
  const boxW = 2 * R_M * k, boxH = 2 * R_M * 0.78 * k
  return <g>
    <defs><clipPath id={clip}><rect x={0} y={top} width={W} height={mapH} /></clipPath></defs>
    <g clipPath={`url(#${clip})`}>
      {ok('gu') && <path d={polys(d.gu.data, t)} fill={P.land} stroke="none" />}
      {ok('bmWater') && <path d={polys({ features: d.bmWater.data.features.filter((f: any) => f.properties.kind === 'area') }, t)} fill={P.water} fillRule="evenodd" />}
      {ok('bmRoads') && <path d={lines(d.bmRoads.data, t, (f: any) => f.properties?.rank === 1)} fill="none" stroke="#fff" strokeWidth={1.1} strokeLinejoin="round" />}
      {ok('lines') && d.lines.data.features.map((f: any, i: number) => <path key={i} d={lines({ features: [f] }, t)} fill="none" stroke={color ? f.properties.color : '#8a8a8a'} strokeOpacity={0.35} strokeWidth={1.1} />)}
      {ok('gu') && <path d={polys(d.gu.data, t)} fill="none" stroke="#bdbdbd" strokeWidth={0.7} />}
      {ok('boundary') && <path d={`M-10,${top - 10}H${W + 10}V${top + mapH + 10}H-10Z` + polys(d.boundary.data, t)} fill="#fff" fillOpacity={0.75} fillRule="evenodd" />}
      {ok('boundary') && <path d={polys(d.boundary.data, t)} fill="none" stroke="#444" strokeWidth={1.3} />}
      {ok('gu') && d.gu.data.features.map((f: any) => <text key={f.properties.name} x={t.x(f.properties.label_lon)} y={t.y(f.properties.label_lat)} textAnchor="middle" fontSize={fs * 0.72} fill="#9a9a9a">{guName(f.properties.name)}</text>)}
      {pts.map(({ tg, i, lon, lat, type, closed }) => {
        const x = t.x(lon), y = t.y(lat), name = `${i + 1} ${lang === 'en' ? tg.en : tg.ko}`
        const tw = name.length * fs * (lang === 'en' ? 0.58 : 0.98), bw = tw + fs * 0.8
        let side: 'r' | 'l' | 'u' = tg.id === 'kd' ? 'r' : 'l'
        if (side === 'r' && x + boxW / 2 + fs * 1.2 + bw > W) side = 'u'
        if (side === 'l' && x - boxW / 2 - fs * 1.2 - bw < 0) side = 'u'
        const lx = side === 'r' ? x + boxW / 2 + fs * 1.2 : side === 'l' ? x - boxW / 2 - fs * 1.2 - bw : Math.min(Math.max(x - bw / 2, 2), W - bw - 2)
        const ly = side === 'u' ? y - boxH / 2 - fs * 2.4 : y - fs * 0.85
        return <g key={tg.id}>
          <rect x={x - boxW / 2} y={y - boxH / 2} width={boxW} height={boxH} fill="none" stroke="#333" strokeWidth={0.8} strokeDasharray="2.5 1.5" />
          <circle cx={x} cy={y} r={5.2} fill={closed ? '#fff' : col(type)} stroke={closed ? col(type) : '#fff'} strokeWidth={closed ? 2.2 : 1.2} />
          {side === 'u' ? <line x1={x} y1={y - boxH / 2} x2={x} y2={ly + fs * 1.6} stroke="#333" strokeWidth={0.8} />
            : <line x1={x + (side === 'r' ? boxW / 2 : -boxW / 2)} y1={y} x2={side === 'r' ? lx : lx + bw} y2={y} stroke="#333" strokeWidth={0.8} />}
          <rect x={lx} y={ly} width={bw} height={fs * 1.6} rx={2} fill="#fff" stroke="#333" strokeWidth={0.8} />
          <text x={lx + fs * 0.4} y={ly + fs * 1.21} fontWeight={700}>{name}</text>
        </g>
      })}
    </g>
    <g transform={`translate(${W - fs * 1.8} ${top + fs * 1.4})`}>
      <path d={`M0,${-fs * 0.9} L${fs * 0.5},${fs * 0.6} L0,${fs * 0.25} L${-fs * 0.5},${fs * 0.6} Z`} fill="#222" />
      <text y={fs * 1.7} textAnchor="middle" fontSize={fs * 0.85} fontWeight={700}>N</text>
    </g>
    <g transform={`translate(${fs * 0.9} ${top + mapH - fs * 1.2})`}>
      <rect x={0} y={-3} width={2500 * k} height={3} fill="#222" /><rect x={2500 * k} y={-3} width={2500 * k} height={3} fill="#fff" stroke="#222" strokeWidth={0.6} />
      {[0, 2.5, 5].map((m) => <text key={m} x={m * 1000 * k} y={-fs * 0.5} textAnchor="middle" fontSize={fs * 0.75}>{m}</text>)}
      <text x={5000 * k + fs * 0.4} y={0} fontSize={fs * 0.75}>km</text>
    </g>
    <g transform={`translate(${fs * 0.5} ${top + mapH + fs * 1.4})`} fontSize={fs * 0.9}>
      {(() => {
        let x = 0
        const items: ReactNode[] = []
        const add = (sym: ReactNode, text: string) => { items.push(<g key={text} transform={`translate(${x} 0)`}>{sym}<text x={fs * 1.1} y={fs * 0.32}>{text}</text></g>); x += fs * 2.6 + text.length * fs * 0.9 * (lang === 'en' ? 0.55 : 0.98) }
        add(<circle r={fs * 0.38} fill={col('멀티플렉스')} />, lang === 'en' ? 'Multiplex' : '멀티플렉스')
        add(<circle r={fs * 0.32} fill="#fff" stroke={col('일반영화관')} strokeWidth={1.8} />, lang === 'en' ? 'General (closed)' : '일반영화관(폐업)')
        add(<rect x={-fs * 0.5} y={-fs * 0.4} width={fs} height={fs * 0.8} fill="none" stroke="#333" strokeDasharray="2.5 1.5" />, lang === 'en' ? 'Extent of location map' : '위치도 범위')
        return items
      })()}
    </g>
  </g>
}

export function overviewCaption(lang: 'ko' | 'en') {
  const names = LOC_TARGETS.map((tg, i) => `${i + 1} ${lang === 'en' ? tg.en : tg.ko}`).join(lang === 'en' ? '; ' : ', ')
  return lang === 'en'
    ? `Locations of the case cinemas in Seoul (${names}). Dashed boxes show the extent of each location map. Source: Compiled by the author based on LOCALDATA cinema licence records (Ministry of the Interior and Safety, updated ${DATA_DATE}); district boundaries from Statistics Korea; base map from Overture Maps Foundation (© OpenStreetMap contributors, ODbL). ${LOC_TARGETS[0].srcEn}.`
    : `사례 영화관의 서울 내 위치(${names}). 점선 네모는 각 위치도의 범위. 자료: 행정안전부 LOCALDATA 영화상영관 인허가(${DATA_DATE} 갱신), 통계청 행정구역 경계, Overture Maps Foundation 배경지도(© OpenStreetMap contributors, ODbL)를 바탕으로 연구자 작성. ${LOC_TARGETS[0].srcKo}.`
}
