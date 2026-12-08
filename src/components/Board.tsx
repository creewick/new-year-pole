import type { CSSProperties, ReactNode } from 'react'
import { isLetter, normalize } from '../game'

const MIN_COLUMNS = 10
const MAX_LINES = 2

/** Раскладывает слова по строкам табло, не разрывая их. */
function toLines(words: string[], width: number) {
  const lines: string[] = []
  for (const word of words) {
    const last = lines[lines.length - 1]
    if (last !== undefined && last.length + 1 + word.length <= width) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines
}

/** Чем короче ответ, тем меньше плиток на табло и тем крупнее буквы. */
function layout(words: string[]) {
  let columns = Math.max(MIN_COLUMNS, ...words.map((w) => w.length + 2))
  let lines = toLines(words, columns - 2)
  while (lines.length > MAX_LINES) lines = toLines(words, ++columns - 2)
  // плитки чуть выше своей ширины на экране 16:9; над словом — шапка и минимум две строки под вопрос
  const rows = Math.max(Math.round(columns * 0.5), lines.length + 4)
  const firstRow = rows - Math.max(1, lines.length)
  return { columns, rows, lines, firstRow }
}

const area = (row: number, column: number, rows = 1, columns = 1): CSSProperties => ({
  gridArea: `${row} / ${column} / span ${rows} / span ${columns}`,
})

interface Props {
  answer: string
  opened: string[]
  numbered: boolean
  header: ReactNode
  children: ReactNode
}

/** Весь экран — табло из плиток: сверху шапка, посередине вопрос, внизу слово. */
export function Board({ answer, opened, numbered, header, children }: Props) {
  const { columns, rows, lines, firstRow } = layout(answer.split(/\s+/).filter(Boolean))

  let position = 0
  const revealed: Record<string, number> = {}

  return (
    <div className="board" style={{ '--columns': columns, '--rows': rows } as CSSProperties}>
      {Array.from({ length: rows * columns }, (_, i) => (
        <div className="tile" key={i} style={area(Math.floor(i / columns) + 1, (i % columns) + 1)} />
      ))}

      <header className="board__header" style={area(1, 1, 1, columns)}>{header}</header>
      <div className="board__panel" style={area(2, 2, answer ? firstRow - 2 : rows - 2, columns - 2)}>
        {children}
      </div>

      {lines.flatMap((line, l) => {
        const start = Math.floor((columns - line.length) / 2) + 1
        return [...line].map((char, i) => {
          if (char === ' ') return null
          const style = area(firstRow + l, start + i)
          const key = `${l}-${i}`
          if (!isLetter(char)) return <div className="cell cell--sign" key={key} style={style}>{char}</div>
          const letter = normalize(char)
          const number = ++position
          const open = opened.includes(letter)
          // одинаковые буквы переворачиваются по очереди
          const order = open ? (revealed[letter] = (revealed[letter] ?? -1) + 1) : 0
          return (
            <div className={`cell ${open ? 'cell--open' : ''}`} key={key} style={style}>
              <div className="cell__inner" style={{ transitionDelay: `${order * 350}ms` }}>
                <div className="cell__closed">{numbered && number <= 10 ? number : ''}</div>
                <div className="cell__face">{char.toUpperCase()}</div>
              </div>
            </div>
          )
        })
      })}
    </div>
  )
}
