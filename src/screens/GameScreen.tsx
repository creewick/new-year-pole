import { useEffect, useRef, useState } from 'react'
import { Board } from '../components/Board'
import { Drum } from '../components/Drum'
import { FitText } from '../components/FitText'
import {
  SECTORS, answerLetters, keyToLetter, loadGame, saveGame, scoreLetters, sectorResult,
  type Game, type Sector,
} from '../game'
import { playSound, stopSound } from '../sound'

type Phase =
  | { type: 'idle' }
  | { type: 'spinning' }
  | { type: 'stopped'; sector: Sector }
  | { type: 'plus' }
  | { type: 'confirmLetter'; letter: string }
  | { type: 'confirmPosition'; position: number; fromPlus: boolean }
  | { type: 'confirmWord' }
  | { type: 'message'; text: string }

const MESSAGE_MS = 2500
const SPIN_MIN_MS = 22000
const SPIN_MAX_MS = 35000

export function GameScreen() {
  const [game, setGame] = useState<Game>(loadGame)
  const [phase, setPhase] = useState<Phase>({ type: 'idle' })
  const [angle, setAngle] = useState(0)
  const [duration, setDuration] = useState(SPIN_MIN_MS)
  const timer = useRef(0)

  const round = game.rounds[game.current]
  const letters = round ? answerLetters(round.answer) : []
  const solved = !!round && letters.every((l) => round.opened.includes(l))

  useEffect(() => saveGame(game), [game])
  useEffect(() => () => {
    clearTimeout(timer.current)
    stopSound()
  }, [])

  const showMessage = (text: string) => {
    setPhase({ type: 'message', text })
    timer.current = window.setTimeout(() => setPhase({ type: 'idle' }), MESSAGE_MS)
  }

  /** guessed — букву назвали, и за неё положены очки выпавшего сектора. */
  const open = (newLetters: string[], guessed = false) => {
    const solves = letters.every((l) => newLetters.includes(l) || round!.opened.includes(l))
    const count = letters.filter((l) => newLetters.includes(l)).length
    playSound(solves ? 'win' : 'correct')
    setGame((g) => ({
      ...g,
      score: guessed ? scoreLetters(g.score, g.stake, count) : g.score,
      stake: guessed || solves ? undefined : g.stake,
      rounds: g.rounds.map((r, i) =>
        i === g.current ? { ...r, opened: [...new Set([...r.opened, ...newLetters])] } : r,
      ),
    }))
  }

  const spin = () => {
    const index = Math.floor(Math.random() * SECTORS.length)
    const step = 360 / SECTORS.length
    // не ближе 10% к границе, чтобы не было споров, что выпало
    const target = -index * step + (Math.random() - 0.5) * step * 0.8
    const spinMs = SPIN_MIN_MS + Math.random() * (SPIN_MAX_MS - SPIN_MIN_MS)
    const turns = Math.round(spinMs / 4000) // дольше крутится — больше оборотов
    setDuration(spinMs)
    setAngle((a) => a + 360 * turns + ((((target - a) % 360) + 360) % 360))
    setPhase({ type: 'spinning' })
    setGame((g) => ({ ...g, stake: undefined }))
    playSound('spin')
    timer.current = window.setTimeout(() => {
      const sector = SECTORS[index]
      // «Банкрот» срабатывает сразу, очки и «×2» — только за угаданную букву
      if (sector === 'bankrupt') setGame((g) => ({ ...g, score: 0 }))
      if (typeof sector === 'number' || sector === 'double') setGame((g) => ({ ...g, stake: sector }))
      setPhase({ type: 'stopped', sector })
      // сигнал остановки звучит всегда, у особых секторов после него — свой звук
      playSound('stop', sector === 'bankrupt' || sector === 'prize' || sector === 'zero' ? sector : undefined)
    }, spinMs)
  }

  const goToRound = (index: number) => {
    if (index < -1 || index >= game.rounds.length) return
    setGame((g) => ({ ...g, current: index, stake: undefined }))
    setPhase({ type: 'idle' })
    if (index >= 0) playSound('opening')
    else stopSound()
  }

  /** Открыть букву по номеру можно в любой момент, когда барабан убран. */
  const choosePosition = (code: string) => {
    const digit = /^(?:Digit|Numpad)(\d)$/.exec(code)?.[1]
    if (!digit || !round) return false
    if (phase.type === 'spinning' || phase.type === 'stopped') return false
    const position = Number(digit) || 10
    const letter = letters[position - 1]
    if (!letter || round.opened.includes(letter)) return false
    clearTimeout(timer.current)
    const fromPlus = phase.type === 'plus' || (phase.type === 'confirmPosition' && phase.fromPlus)
    setPhase({ type: 'confirmPosition', position, fromPlus })
    return true
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'F2') {
      location.hash = '#/setup'
      return
    }
    if (!round) {
      // заставка: стрелка вправо начинает игру
      if (e.code === 'ArrowRight') goToRound(0)
      if (e.code === 'Enter' && !game.rounds.length) location.hash = '#/setup'
      return
    }
    if ([' ', 'Enter', 'Escape'].includes(e.key)) e.preventDefault()
    if (choosePosition(e.code)) return

    switch (phase.type) {
      case 'plus':
      case 'idle': {
        if (e.code === 'Escape') return setPhase({ type: 'idle' })
        if (e.code === 'ArrowRight') return goToRound(game.current + 1)
        if (e.code === 'ArrowLeft') return goToRound(game.current - 1)
        if (solved) return
        if (e.code === 'Space') return spin()
        if (e.code === 'Enter') return setPhase({ type: 'confirmWord' })
        const letter = keyToLetter(e)
        if (letter) setPhase({ type: 'confirmLetter', letter })
        return
      }
      case 'stopped': {
        if (e.code !== 'Space') return
        const canChoose = letters.slice(0, 10).some((l) => !round.opened.includes(l))
        return setPhase({ type: phase.sector === 'plus' && canChoose ? 'plus' : 'idle' })
      }
      case 'confirmLetter': {
        if (e.code === 'Escape') return setPhase({ type: 'idle' })
        if (e.code !== 'Enter') return
        if (round.opened.includes(phase.letter)) return showMessage('Эта буква уже открыта')
        if (!letters.includes(phase.letter)) {
          playSound('wrong')
          setGame((g) => ({ ...g, stake: undefined }))
          return showMessage('Такой буквы здесь нет')
        }
        open([phase.letter], true)
        return setPhase({ type: 'idle' })
      }
      case 'confirmPosition': {
        if (e.code === 'Escape') return setPhase({ type: phase.fromPlus ? 'plus' : 'idle' })
        if (e.code !== 'Enter') return
        open([letters[phase.position - 1]])
        return setPhase({ type: 'idle' })
      }
      case 'confirmWord': {
        if (e.code === 'Escape') return setPhase({ type: 'idle' })
        if (e.code !== 'Enter') return
        open(letters)
        return setPhase({ type: 'idle' })
      }
    }
  }

  useEffect(() => {
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const prompt = {
    idle: null,
    spinning: null,
    stopped: null,
    plus: 'Сектор «Плюс»! Назовите номер буквы',
    confirmLetter: phase.type === 'confirmLetter' ? `Открыть букву ${phase.letter}?` : null,
    confirmPosition: phase.type === 'confirmPosition' ? `Открыть ${phase.position}\u2011ю букву?` : null,
    confirmWord: 'Открыть всё слово?',
    message: phase.type === 'message' ? phase.text : null,
  }[phase.type]

  const drumVisible = phase.type === 'spinning' || phase.type === 'stopped'
  const result = phase.type === 'stopped' ? sectorResult(phase.sector) : null

  return (
    <main className="game">
      <Board
        key={game.current}
        answer={round?.answer ?? ''}
        opened={round?.opened ?? []}
        numbered={phase.type === 'plus' || phase.type === 'confirmPosition'}
        header={
          round && (
            <>
              <a className="plate logo" href="#/setup" title="Настройка (F2)">Поле чудес</a>
              {game.rounds.length > 1 && (
                <div className="plate">Раунд {game.current + 1}/{game.rounds.length}</div>
              )}
              {game.stake && <div className="plate stake">Сектор: {sectorResult(game.stake)}</div>}
              <div className="plate score">
                Очки: <b key={game.score}>{game.score}</b>
              </div>
            </>
          )
        }
      >
        <section className={`panel ${prompt ? 'panel--prompt' : ''}`}>
          {round ? (
            <FitText text={prompt ?? round.question} />
          ) : (
            <a className="title" href="#/setup" title="Настройка (F2)">
              <FitText className="logo" text="Поле чудес" />
            </a>
          )}
        </section>
      </Board>

      <Drum visible={drumVisible} angle={angle} duration={duration} result={result} />
    </main>
  )
}
