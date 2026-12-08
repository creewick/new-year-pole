export interface Round {
  question: string
  answer: string
  opened: string[]
}

export interface Game {
  rounds: Round[]
  /** Номер раунда; -1 — заставка перед игрой. */
  current: number
  score: number
  /** Выпавший сектор, за который ещё не названа буква. */
  stake?: number | 'double'
}

export type Sector = number | 'plus' | 'bankrupt' | 'double' | 'prize' | 'zero'

/** Секторы по часовой стрелке, начиная сверху. Количество чётное, чтобы цвета чередовались. */
export const SECTORS: Sector[] = [
  350, 'plus', 400, 'double', 500, 'bankrupt', 600, 200, 'zero', 1000,
  300, 'plus', 450, 'prize', 700, 'bankrupt', 250, 'double', 750, 550,
]

const SPECIAL = {
  plus: { mark: '+', name: 'ПЛЮС' },
  bankrupt: { mark: 'Б', name: 'БАНКРОТ' },
  double: { mark: '×2', name: '×2' },
  prize: { mark: 'П', name: 'ПРИЗ' },
  zero: { mark: '0', name: 'НОЛЬ' },
}

/** Короткое обозначение на барабане. */
export const sectorMark = (s: Sector) => (typeof s === 'number' ? String(s) : SPECIAL[s].mark)

/** Крупная подпись выпавшего результата. */
export const sectorResult = (s: Sector) => (typeof s === 'number' ? String(s) : SPECIAL[s].name)

/**
 * Очки за угаданную букву: значение сектора за каждое её вхождение.
 * «×2» удваивает счёт за одну букву, утраивает за две и так далее.
 */
export const scoreLetters = (score: number, stake: Game['stake'], count: number) => {
  if (stake === 'double') return score * (count + 1)
  return score + (stake ?? 0) * count
}

const STORAGE_KEY = 'pole-chudes'

export function loadGame(): Game {
  try {
    const game = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '') as Game
    if (Array.isArray(game.rounds)) return game
  } catch {
    // в хранилище пусто или мусор — начинаем заново
  }
  return { rounds: [], current: -1, score: 0 }
}

export const saveGame = (game: Game) => localStorage.setItem(STORAGE_KEY, JSON.stringify(game))

/** Ё и Е считаются одной буквой. */
export const normalize = (letter: string) => letter.toUpperCase().replace('Ё', 'Е')

export const isLetter = (char: string) => /[\p{L}\p{N}]/u.test(char)

/** Буквы ответа по порядку, без пробелов и знаков. */
export const answerLetters = (answer: string) => [...answer].filter(isLetter).map(normalize)

// Физические клавиши раскладки ЙЦУКЕН, чтобы английская раскладка не мешала.
const CODES: Record<string, string> = {
  KeyQ: 'Й', KeyW: 'Ц', KeyE: 'У', KeyR: 'К', KeyT: 'Е', KeyY: 'Н', KeyU: 'Г', KeyI: 'Ш',
  KeyO: 'Щ', KeyP: 'З', BracketLeft: 'Х', BracketRight: 'Ъ', KeyA: 'Ф', KeyS: 'Ы', KeyD: 'В',
  KeyF: 'А', KeyG: 'П', KeyH: 'Р', KeyJ: 'О', KeyK: 'Л', KeyL: 'Д', Semicolon: 'Ж', Quote: 'Э',
  KeyZ: 'Я', KeyX: 'Ч', KeyC: 'С', KeyV: 'М', KeyB: 'И', KeyN: 'Т', KeyM: 'Ь', Comma: 'Б',
  Period: 'Ю', Backquote: 'Е',
}

export function keyToLetter(e: KeyboardEvent): string | null {
  if (/^[а-яё]$/i.test(e.key)) return normalize(e.key)
  return CODES[e.code] ?? null
}
