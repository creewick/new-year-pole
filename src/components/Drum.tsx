import { SECTORS, sectorMark } from '../game'

const STEP = 360 / SECTORS.length
const WEDGES = 12
const INNER = 68 // радиус клиньев; всё снаружи — кольцо с очками
const BLUE = '#2a2d8a'

const point = (deg: number, r: number) => {
  const rad = ((deg - 90) * Math.PI) / 180
  return `${r * Math.cos(rad)} ${r * Math.sin(rad)}`
}

const wedge = (from: number, to: number, r: number) =>
  `M0 0 L${point(from, r)} A${r} ${r} 0 0 1 ${point(to, r)}Z`

interface Props {
  visible: boolean
  angle: number
  duration: number
  result: string | null
}

export function Drum({ visible, angle, duration, result }: Props) {
  return (
    <div className={`drum ${visible ? 'drum--visible' : ''}`} aria-hidden={!visible}>
      <div className="drum__body">
        <svg viewBox="-105 -105 210 210">
          <g className="drum__wheel" style={{ transform: `rotate(${angle}deg)`, transitionDuration: `${duration}ms` }}>
            <circle r="102" fill={BLUE} />
            <circle r="100.8" fill="#fff" />
            {/* внешнее кольцо с очками */}
            {SECTORS.map((sector, i) => {
              const dark = i % 2 === 0
              const mark = sectorMark(sector)
              return (
                <g key={i}>
                  <path d={wedge((i - 0.5) * STEP, (i + 0.5) * STEP, 100)} fill={dark ? BLUE : '#fff'} />
                  <text
                    transform={`rotate(${i * STEP}) translate(0 -85)`}
                    fill={dark ? '#fff' : BLUE}
                    fontSize={typeof sector === 'number' ? 12 : 19}
                  >
                    {mark}
                  </text>
                </g>
              )
            })}
            {/* крупные клинья внутри */}
            <circle r={INNER} fill="#fff" />
            {Array.from({ length: WEDGES }, (_, i) => i).filter((i) => i % 2 === 0).map((i) => (
              <path key={i} d={wedge((i * 360) / WEDGES, ((i + 1) * 360) / WEDGES, INNER)} fill={BLUE} />
            ))}
            <circle r={INNER} fill="none" stroke={BLUE} strokeWidth="0.8" />
          </g>
        </svg>
        <div className="drum__pointer" />
      </div>
      <div className={`drum__result ${result ? 'drum__result--shown' : ''}`}>{result}</div>
    </div>
  )
}
