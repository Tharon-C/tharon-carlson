import React, { useEffect, useRef } from 'react';
import { TimelineMax, Power0 } from './gsap';

// A brown chicken standing on the ground, facing left. Now and then, at random, it pecks the
// ground a few times, turns to face the other way, or walks a few steps.

type Props = {
  width?: string
  height?: string
  x?: string
  y?: string
}

// Where it turns around, leans from and nods from when it pecks, and swings its legs from,
// in the drawing's units.
const CENTER = '785 790'
const HIP = '780 790'
const NECK = '740 735'
const LEG_A = '765 790'
const LEG_B = '795 790'
// How far it may wander from where it is placed, in the drawing's units (it is 230 wide):
// left as far as the front of the bench, right to just short of the tree.
const MIN_X = -250
const MAX_X = 180
const STEP = 28

// A random number of seconds between min and max.
const between = (min: number, max: number) => min + Math.random() * (max - min)

const Chicken = ({ width, height, x, y }: Props) => {
  const walker = useRef<SVGGElement>(null)
  const turn = useRef<SVGGElement>(null)
  const legA = useRef<SVGGElement>(null)
  const legB = useRef<SVGGElement>(null)
  const body = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timers: number[] = []
    const animations: TimelineMax[] = []
    // It does one thing at a time; an event that comes while it is busy waits a moment and tries again.
    let busy = false
    const done = () => { busy = false }
    let facingLeft = true
    let x = 0

    // Leans in, pecks 1 to 4 times, and straightens up.
    const peck = () => {
      if (busy) return false
      busy = true
      const pecks = 1 + Math.floor(Math.random() * 4)
      const tl = new TimelineMax()
      .set(body.current, { svgOrigin: HIP })
      .set(head.current, { svgOrigin: NECK })
      .to(body.current, .25, { rotation: -18 })
      for (let i = 0; i < pecks; i++) {
        tl.to(head.current, .12, { rotation: -55 })
        .to(head.current, .1, { rotation: -35 })
      }
      tl.to(head.current, .25, { rotation: 0 })
      .to(body.current, .25, { rotation: 0, onComplete: done }, '-=.25')
      animations.push(tl)
      return true
    }

    // A quick turn to face the other way.
    const turnAround = (tl: TimelineMax) => {
      facingLeft = !facingLeft
      return tl.set(turn.current, { svgOrigin: CENTER })
      .to(turn.current, .15, { scaleX: facingLeft ? 1 : -1 })
    }
    const flip = () => {
      if (busy) return false
      busy = true
      animations.push(turnAround(new TimelineMax()).call(done))
      return true
    }

    // Picks a way at random, turns to face it, and takes 2 to 4 steps, swinging its legs.
    // It goes the other way if that many steps would take it past the bench or the tree.
    const walk = () => {
      if (busy) return false
      busy = true
      const steps = 2 + Math.floor(Math.random() * 3)
      let left = Math.random() < .5
      if (left && x - steps * STEP < MIN_X) left = false
      if (!left && x + steps * STEP > MAX_X) left = true
      const tl = new TimelineMax()
      .set(legA.current, { svgOrigin: LEG_A })
      .set(legB.current, { svgOrigin: LEG_B })
      if (left !== facingLeft) turnAround(tl)
      for (let i = 0; i < steps; i++) {
        x += left ? -STEP : STEP
        const swing = i % 2 ? 18 : -18
        tl.to(walker.current, .22, { x, ease: Power0.easeNone }, `step${i}`)
        .to(legA.current, .22, { rotation: swing }, `step${i}`)
        .to(legB.current, .22, { rotation: -swing }, `step${i}`)
      }
      tl.to([legA.current, legB.current], .12, { rotation: 0 })
      .call(done)
      animations.push(tl)
      return true
    }

    // Runs the event after a random wait, over and over. If it is busy, the event tries again in half a second.
    const every = (min: number, max: number, event: () => boolean) => {
      const wait = (seconds: number) => {
        timers.push(window.setTimeout(() => wait(event() ? between(min, max) : .5), seconds * 1000))
      }
      wait(between(min, max))
    }
    every(1.5, 5, peck)
    every(4, 12, flip)
    every(4, 10, walk)

    return () => {
      timers.forEach(window.clearTimeout)
      animations.forEach(tl => tl.kill())
    }
  }, [])

  return (
    <svg viewBox="670 670 230 162" width={width} height={height} x={x} y={y} overflow="visible">
      <g ref={walker}>
        <g ref={turn}>
          <g ref={legA}>
            <path style={{"fill":"none","stroke":"#e8a33d","strokeWidth":8,"strokeLinecap":"round"}} d="M765,790L760,828M750,830H772"/>
          </g>
          <g ref={legB}>
            <path style={{"fill":"none","stroke":"#e8a33d","strokeWidth":8,"strokeLinecap":"round"}} d="M795,790L798,828M788,830H810"/>
          </g>
          <g ref={body}>
            <path style={{"fill":"#6b3a17"}} d="M830,740L885,680L895,705L880,760Z"/>
            <ellipse style={{"fill":"#9a5a2a"}} cx="780" cy="752" rx="70" ry="46"/>
            <ellipse style={{"fill":"#7a4520"}} cx="798" cy="752" rx="42" ry="25" transform="rotate(-10 798 752)"/>
            <g ref={head}>
              <path style={{"fill":"#9a5a2a"}} d="M712,725Q715,690,735,690Q752,700,752,740Z"/>
              <circle style={{"fill":"#d6332b"}} cx="714" cy="678" r="9"/>
              <circle style={{"fill":"#d6332b"}} cx="727" cy="680" r="8"/>
              <circle style={{"fill":"#9a5a2a"}} cx="720" cy="702" r="25"/>
              <path style={{"fill":"#e8a33d"}} d="M698,697L676,706L698,713Z"/>
              <ellipse style={{"fill":"#d6332b"}} cx="702" cy="722" rx="6" ry="10"/>
              <circle style={{"fill":"#3f3d3b"}} cx="711" cy="697" r="4"/>
            </g>
          </g>
        </g>
      </g>
    </svg>
  )
}

export default Chicken
