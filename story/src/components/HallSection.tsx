// 복층형 상영관 단면 다이어그램. 조자영(서울시립대학교 학위논문) <그림3-2-29> 복층형A 상영관의 단면도를 참고해 다시 그림.
// 좌표는 원 도면(564×339px)의 픽셀 위치를 그대로 옮겼다. 선은 굵게, 잘린 구조체는 진하게 칠하고 공간은 옅은 색으로 구분했다.
import type { ReactNode } from 'react'

export type HallLang = 'ko' | 'en'
// 출처 문구. 논문 제목·연도가 확인되면 여기만 고친다.
export const HALL_SOURCE = {
  ko: '출처: 조자영, 서울시립대학교 학위논문, <그림 3-2-29> 복층형A 상영관의 단면도를 참고하여 연구자 재구성.',
  en: 'Source: Redrawn by the author after Cho, Ja-young, degree thesis, University of Seoul, Fig. 3-2-29 "Section of a two-level auditorium (Type A)".',
}
export const HALL_KEYS: Record<HallLang, [string, string][]> = {
  ko: [
    ['영사실', '객석 뒤 높은 곳에서 스크린을 향해 영사'],
    ['스크린', '벽 앞에 세운 막과 그 뒤의 스피커'],
    ['계단식 객석', '한 줄마다 약 한 단씩 올라가 앞사람에 가리지 않음'],
    ['천장 반자·설비 공간', '구조 바닥 아래에 매단 천장과 그 위 설비 공간'],
    ['객석 아래 경사 공간', '계단식 바닥을 받치는 기둥 사이의 빈 공간'],
  ],
  en: [
    ['Projection room', 'Projects from high behind the seating'],
    ['Screen', 'Screen with loudspeakers behind it'],
    ['Stadium seating', 'Each row about one step higher for clear sightlines'],
    ['Ceiling plenum', 'Suspended ceiling with service space above'],
    ['Space under seating', 'Void between the columns supporting the stepped floor'],
  ],
}

const POCHE = '#2f2f2f'
// 계단식 객석: 맨 윗단(층 바닥 높이 y=170)에서 13단을 내려와 아래층 바닥(y=248)에 닿는다
const STEP_N = 13, TOP_Y = 170, RISE = 6, X0 = 86, X1 = 120, RUN = (345.6 - 120) / 12
const riserX = (k: number) => X1 + RUN * k
function stepsTop() {
  let d = `M${X0},${TOP_Y}`
  for (let k = 0; k < STEP_N; k++) d += ` L${riserX(k).toFixed(1)},${TOP_Y + RISE * k} L${riserX(k).toFixed(1)},${TOP_Y + RISE * (k + 1)}`
  return d
}

function Seat({ x, y, ink }: { x: number; y: number; ink: string }) {
  // 앉은 사람(오른쪽 스크린을 봄): 등받이·좌판·머리
  return <g fill={ink}>
    <path d={`M${x},${y} l0,-11 l2.6,0 l0,8 l7,0 l0,3 z`} />
    <circle cx={x + 5.2} cy={y - 14.5} r={2.6} />
    <path d={`M${x + 3},${y - 3.2} l1.2,-8 l3.2,0 l-0.6,8 z`} />
  </g>
}

function Mark({ n, x, y }: { n: number; x: number; y: number }) {
  return <g><circle cx={x} cy={y} r={6.4} fill="#111" /><text x={x} y={y + 2.6} textAnchor="middle" fontSize={7.6} fontWeight={700} fill="#fff">{n}</text></g>
}

// viewBox는 원 도면에서 제목을 뺀 범위(x 30–534, y 24–272)
export function HallSectionArt({ bw = false, marks = true, extra }: { bw?: boolean; marks?: boolean; extra?: ReactNode }) {
  const beam = bw ? '#9a9a9a' : '#f2b33d'
  const room = bw ? '#f7f7f7' : '#fbf6ec'
  const side = '#ececec', plenum = '#f2f2f2', line = '#3a3a3a'
  const soffit = `L${290},${248} L${X0},${176} Z`
  return <g strokeLinejoin="round">
    {/* 공간 바탕 */}
    <rect x={37} y={35} width={489} height={213} fill={side} />
    <rect x={86} y={35} width={394} height={213} fill={room} />
    <path d="M86,35 L480,35 L480,93 L330,93 L320,89 L232,89 L222,83 L129,83 L129,73 L86,73 Z" fill={plenum} />
    <rect x={86} y={73} width={43} height={40} fill={bw ? '#e2e2e2' : '#ece3d2'} />
    {/* 천장 매달기 선 */}
    <g stroke="#cfcfcf" strokeWidth={0.8}>{Array.from({ length: 24 }, (_, i) => 140 + i * 14.2).map((x) => <line key={x} x1={x} x2={x} y1={35} y2={x < 222 ? 83 : x < 320 ? 89 : 93} />)}</g>
    {/* 영사 빛 */}
    <defs><linearGradient id="hall-beam" x1="0" x2="1"><stop offset="0" stopColor={beam} stopOpacity={0.75} /><stop offset="1" stopColor={beam} stopOpacity={0.12} /></linearGradient></defs>
    <path d="M124,93 L462,104 L462,232 Z" fill="url(#hall-beam)" />
    {/* 옆 공간 층 바닥(얇은 선) */}
    <g stroke={line} strokeWidth={1.6}>
      {[127, 170].map((y) => <line key={y} x1={37} x2={73} y1={y} y2={y} />)}
      {[105, 127, 170, 203].map((y) => <line key={y} x1={488} x2={526} y1={y} y2={y} />)}
    </g>
    {/* 계단식 객석 구조체와 받침 기둥 */}
    <path d={`${stepsTop()} L${riserX(STEP_N - 1) + 4},${248} ${soffit}`} fill={POCHE} />
    <path d={`${stepsTop()} L${riserX(STEP_N - 1) + 4},${248} L290,248 L${X0},176 Z`} fill="none" stroke="#000" strokeWidth={1.2} />
    <g fill={POCHE}>{[168, 257].map((x) => <rect key={x} x={x} y={x < 200 ? 205 : 236} width={3.2} height={x < 200 ? 43 : 12} />)}</g>
    {Array.from({ length: STEP_N }, (_, k) => <Seat key={k} x={(k ? riserX(k - 1) : X0 + 14) + 5} y={TOP_Y + RISE * k} ink="#444" />)}
    {/* 천장 반자 */}
    <path d="M129,83 L222,83 L232,89 L320,89 L330,93 L480,93" fill="none" stroke={line} strokeWidth={2} />
    {/* 영사실 */}
    <rect x={86} y={73} width={43} height={2.4} fill={POCHE} />
    <rect x={126} y={73} width={3} height={14} fill={POCHE} /><rect x={126} y={99} width={3} height={14} fill={POCHE} />
    <g fill="#555"><rect x={100} y={86} width={16} height={11} rx={1.5} /><rect x={116} y={89.5} width={8} height={4} /><rect x={104} y={97} width={3} height={16} /></g>
    {/* 스크린·스피커 */}
    <rect x={461} y={102} width={3} height={132} fill="#111" />
    <rect x={467} y={160} width={10} height={32} fill="#777" />
    {/* 구조체(잘린 면): 지붕·바닥 슬래브, 벽, 기초 */}
    <g fill={POCHE}>
      <rect x={37} y={30} width={489} height={5} />
      <rect x={37} y={248} width={489} height={4.5} />
      <rect x={73} y={35} width={13} height={213} />
      <rect x={480} y={35} width={8} height={213} />
      <rect x={86} y={113} width={44} height={14} />
      {[73, 252, 430].map((x) => <rect key={x} x={x} y={252} width={13} height={16} />)}
    </g>
    {marks && <>
      <Mark n={1} x={107} y={64} />
      <Mark n={2} x={448} y={118} />
      <Mark n={3} x={262} y={196} />
      <Mark n={4} x={300} y={60} />
      <Mark n={5} x={212} y={238} />
    </>}
    {extra}
  </g>
}

// 홈페이지용: 그림 + 번호 설명 + 출처
export default function HallSection({ lang = 'ko' }: { lang?: HallLang }) {
  return (
    <figure className="hall">
      <svg viewBox="30 22 504 252" role="img" aria-label={lang === 'ko' ? '복층형 상영관 단면도' : 'Section of a two-level auditorium'}>
        <HallSectionArt />
      </svg>
      <figcaption>
        <ol>{HALL_KEYS[lang].map(([a, b]) => <li key={a}><b>{a}</b> {b}</li>)}</ol>
        <p className="src">{HALL_SOURCE[lang]}</p>
      </figcaption>
    </figure>
  )
}
