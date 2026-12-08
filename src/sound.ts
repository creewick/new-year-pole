const SOUNDS = {
  spin: 'baraban_1995_hq.mp3', // 70 секунд, хватает на любое вращение
  correct: 'pole_letter_correct.mp3',
  wrong: 'pole_letter_wrong.mp3',
  bankrupt: 'pole-chudes-bankrot.mp3',
  prize: 'sector_priz.mp3',
  win: 'winner-of-tour.mp3',
  opening: 'opening_new.mp3',
  zero: 'sector_zero.mp3',
  stop: 'drum_stop.mp3',
}

let current: HTMLAudioElement | null = null
let next: keyof typeof SOUNDS | undefined

export function stopSound() {
  next = undefined
  current?.pause()
}

/** Одновременно играет только один звук: новый прерывает предыдущий. */
export function playSound(name: keyof typeof SOUNDS, then?: keyof typeof SOUNDS) {
  stopSound()
  next = then
  current = new Audio(import.meta.env.BASE_URL + SOUNDS[name])
  // следующий звук — когда доиграет этот, если его не прервали
  current.onended = () => next && playSound(next)
  current.play().catch(() => {})
}
