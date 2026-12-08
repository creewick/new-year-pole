import { Fragment, useEffect, useState } from 'react'
import { loadGame, saveGame, type Game, type Round } from '../game'

const emptyRound = (): Round => ({ question: '', answer: '', opened: [] })

const HINTS = [
  ['Пробел', 'вращать барабан, ещё раз — убрать'],
  ['Enter', 'открыть слово целиком'],
  ['А–Я', 'открыть букву'],
  ['Enter', 'подтвердить'],
  ['Escape', 'отмена'],
  ['1–9, 0', 'открыть букву по номеру (0 — десятая)'],
  ['← →', 'сменить раунд'],
]

export function SetupScreen() {
  const [game, setGame] = useState<Game>(() => {
    const saved = loadGame()
    return saved.rounds.length ? saved : { ...saved, rounds: [emptyRound()] }
  })

  useEffect(() => saveGame(game), [game])

  const update = (index: number, patch: Partial<Round>) =>
    setGame((g) => ({ ...g, rounds: g.rounds.map((r, i) => (i === index ? { ...r, ...patch } : r)) }))

  const remove = (index: number) =>
    setGame((g) => {
      const rounds = g.rounds.filter((_, i) => i !== index)
      return { ...g, rounds: rounds.length ? rounds : [emptyRound()] }
    })

  const restart = () =>
    setGame((g) => ({ ...g, score: 0, stake: undefined, rounds: g.rounds.map((r) => ({ ...r, opened: [] })) }))

  const play = () => {
    // незаполненные раунды в игру не берём; игра начинается с заставки
    const rounds = game.rounds.filter((r) => r.question.trim() && r.answer.trim())
    saveGame({ ...game, rounds, current: -1, stake: undefined })
    location.hash = ''
  }

  return (
    <main className="setup">
      <h1 className="logo">Настройка игры</h1>
      {game.rounds.map((round, i) => (
        <fieldset className="setup__round" key={i}>
          <legend>Раунд {i + 1}</legend>
          <label>
            Вопрос
            <textarea rows={3} value={round.question} onChange={(e) => update(i, { question: e.target.value })} />
          </label>
          <label>
            Ответ
            <input value={round.answer} onChange={(e) => update(i, { answer: e.target.value, opened: [] })} />
          </label>
          <div className="setup__row">
            <button onClick={() => remove(i)}>Удалить</button>
          </div>
        </fieldset>
      ))}
      <div className="setup__row">
        <button onClick={() => setGame((g) => ({ ...g, rounds: [...g.rounds, emptyRound()] }))}>
          Добавить раунд
        </button>
        <button onClick={restart}>Начать заново (счёт {game.score} → 0)</button>
        <button className="setup__play" onClick={play}>К игре</button>
      </div>
      <section className="setup__hints">
        <h2>Управление в игре</h2>
        <dl>
          {HINTS.map(([key, action]) => (
            <Fragment key={action}>
              <dt><kbd>{key}</kbd></dt>
              <dd>{action}</dd>
            </Fragment>
          ))}
        </dl>
      </section>
    </main>
  )
}
