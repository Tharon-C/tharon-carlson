import { useEffect } from 'react';
import type { RefObject } from 'react';
import { TimelineMax, Power0 } from './gsap';

// A small animal that stands about on its own: now and then, at random, it does its idle thing
// (a chicken pecks, a cow looks up from grazing), turns to face the other way, or walks a few
// steps. It does one thing at a time. Drawings face left; all positions are in the drawing's own units.

type Ref = RefObject<SVGGElement | null>

type Leg = {
  ref: Ref
  // Where the leg swings from: its hip, as "x y".
  origin: string
  // Legs that move together share a side; the two sides swing opposite ways.
  side: 1 | -1
}

export type Wander = {
  // Moves it along the ground when it walks.
  walker: Ref
  // Flips it to face the other way, about `center`.
  turn: Ref
  center: string
  // Which way it faces to begin with; the drawing faces left.
  facing?: 'left' | 'right'
  legs: Leg[]
  // How far it may walk from where it was placed, left (negative) and right.
  range: [number, number]
  // 'random': it turns at random, and walks whichever way it likes within its range.
  // 'at the ends': it keeps walking the way it faces, and turns only once it is past an end of its
  // range, which should be off-screen, so it's never seen turning.
  turns: 'random' | 'at the ends'
  // How many steps it takes each time it walks, at random between the two.
  steps: [number, number]
  // How far one step goes, how long it takes, and how far the legs swing, in degrees.
  step: number
  stepTime: number
  swing: number
  // Sets how it stands to begin with, such as head down.
  pose?: (tl: TimelineMax) => void
  // Gets ready to walk, such as lifting its head, and settles again after.
  beforeWalk?: (tl: TimelineMax) => void
  afterWalk?: (tl: TimelineMax) => void
  // Adds its idle animation (pecking, looking up) to the timeline.
  idle: (tl: TimelineMax) => void
  // Seconds between each kind of event, at random between the two numbers. With turns
  // 'at the ends' there are no random turns.
  every: { idle: [number, number], turn?: [number, number], walk: [number, number] }
}

// A random number between min and max.
const between = ([min, max]: [number, number]) => min + Math.random() * (max - min)

export const useWander = (options: Wander) => {
  useEffect(() => {
    const startsRight = options.facing === 'right'
    if (startsRight) new TimelineMax().set(options.turn.current, { svgOrigin: options.center, scaleX: -1 })
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const { walker, turn, center, legs, range, turns, steps, step, stepTime, swing, pose, beforeWalk, afterWalk, idle, every } = options

    const timers: number[] = []
    const animations: TimelineMax[] = []
    let busy = false
    const done = () => { busy = false }
    let facingLeft = !startsRight
    let x = 0

    // Starts an animation unless it is already busy; returns whether it started.
    const start = (build: (tl: TimelineMax) => void) => {
      if (busy) return false
      busy = true
      const tl = new TimelineMax()
      build(tl)
      animations.push(tl.call(done))
      return true
    }

    // A quick turn to face the other way.
    const turnAround = (tl: TimelineMax) => {
      facingLeft = !facingLeft
      tl.set(turn.current, { svgOrigin: center })
      .to(turn.current, .15, { scaleX: facingLeft ? 1 : -1 })
    }

    // Takes a few steps, swinging its legs. With random turns it picks a way at random, and goes
    // the other way if that many steps would take it out of its range; otherwise it keeps going
    // the way it faces, turning back once it is past an end.
    const walk = (tl: TimelineMax) => {
      const count = Math.round(between(steps))
      let left = facingLeft
      if (turns === 'random') {
        left = Math.random() < .5
        if (left && x - count * step < range[0]) left = false
        if (!left && x + count * step > range[1]) left = true
      } else if ((left && x <= range[0]) || (!left && x >= range[1])) {
        left = !left
      }
      legs.forEach(leg => tl.set(leg.ref.current, { svgOrigin: leg.origin }))
      if (left !== facingLeft) turnAround(tl)
      beforeWalk?.(tl)
      for (let i = 0; i < count; i++) {
        x += left ? -step : step
        const label = `step${i}`
        tl.to(walker.current, stepTime, { x, ease: Power0.easeNone }, label)
        legs.forEach(leg => tl.to(leg.ref.current, stepTime, { rotation: (i % 2 ? swing : -swing) * leg.side }, label))
      }
      tl.to(legs.map(leg => leg.ref.current), stepTime / 2, { rotation: 0 })
      afterWalk?.(tl)
    }

    // Runs the event after a random wait, over and over. If it is busy, the event tries again in half a second.
    const repeat = (seconds: [number, number], build: (tl: TimelineMax) => void) => {
      const wait = (delay: number) => {
        timers.push(window.setTimeout(() => wait(start(build) ? between(seconds) : .5), delay * 1000))
      }
      wait(between(seconds))
    }
    if (pose) {
      const tl = new TimelineMax()
      pose(tl)
      animations.push(tl)
    }
    repeat(every.idle, idle)
    if (turns === 'random' && every.turn) repeat(every.turn, turnAround)
    repeat(every.walk, walk)

    return () => {
      timers.forEach(window.clearTimeout)
      animations.forEach(tl => tl.kill())
    }
  }, [])
}
