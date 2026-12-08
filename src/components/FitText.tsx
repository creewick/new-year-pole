import { useLayoutEffect, useRef } from 'react'
import { useSize } from './useSize'

/** Подбирает самый крупный кегль, при котором текст помещается в блок. */
export function FitText({ text, className = '' }: { text: string; className?: string }) {
  const [boxRef, { width, height }] = useSize<HTMLDivElement>()
  const textRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = textRef.current!
    let min = 8
    let max = 400
    while (min < max) {
      const mid = Math.ceil((min + max) / 2)
      el.style.fontSize = `${mid}px`
      if (el.scrollWidth <= width && el.offsetHeight <= height) min = mid
      else max = mid - 1
    }
    el.style.fontSize = `${min}px`
  }, [text, width, height])

  return (
    <div ref={boxRef} className={`fit ${className}`}>
      <div key={text} ref={textRef} className="fit__text">
        {text}
      </div>
    </div>
  )
}
