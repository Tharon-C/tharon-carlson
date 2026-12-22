import { useEffect, useRef } from 'react'
import { TimelineMax } from './gsap'

// The banner's wind, which the balloons and the trees answer.
// Its speed runs from 0, calm, to 1, blustery. Each visit gets its own wind: an average picked
// at random, which then gusts and drops away by up to GUSTS either side of it, a new strength
// every few seconds. A gust gets up quickly, in RISE seconds, and dies away slowly, in FALL.
const AVERAGE: [number, number] = [0.15, 0.85]
const GUSTS = 0.35
const RISE: [number, number] = [0.8, 2]
const FALL: [number, number] = [2.5, 6]

export type Wind = { speed: number }

export const random = (min: number, max: number) => min + Math.random() * (max - min)
export const between = ([min, max]: [number, number]) => random(min, max)
export const mix = (calm: number, strong: number, amount: number) => calm + (strong - calm) * amount

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The wind, gusting for as long as the page is open. Whatever answers it reads its speed when
// it looks, each in its own time. With reduced motion it holds still at its average.
export const useWind = (): Wind => {
  const wind = useRef<Wind>({ speed: between(AVERAGE) }).current
  useEffect(() => {
    if (reducedMotion()) return
    const average = wind.speed
    let gusting: TimelineMax
    const gust = () => {
      const strength = Math.min(1, Math.max(0, average + random(-GUSTS, GUSTS)))
      gusting = new TimelineMax()
        .to(wind, between(strength > wind.speed ? RISE : FALL), { speed: strength, ease: 'Power1.easeInOut' })
        .call(gust)
    }
    gust()
    return () => { gusting.kill() }
  }, [])
  return wind
}
