import React, { useEffect, useId, useRef, useState } from 'react'
import styled, { keyframes } from 'styled-components'
import { TimelineMax } from './gsap'
import { between, mix, random, reducedMotion } from './wind'
import type { Wind } from './wind'

// Now and then a hot air balloon drifts right across the sky, with the clouds. Which balloon,
// how far away it is (its size and speed) and how high it flies are picked at random, and
// there are never more than two in the sky at once. The wind blows harder and softer, and the
// balloons answer it: the harder it blows, the further they lean, the higher they lift, and
// the faster they go.

// ---- The balloons ----
// Each is drawn in a 40 by 60 box: the envelope at the top, tapering to its mouth at y 43, then
// the ropes and the basket. It sways about the middle of the envelope.

const ENVELOPE = 'M20 1C9 1 1 9 1 19C1 29 9 36 15 43H25C31 36 39 29 39 19C39 9 31 1 20 1Z'
// The banner's flat shading down the right side of the envelope.
const SHADE = 'M20 1C31 1 39 9 39 19C39 29 31 36 25 43H20Z'

const Basket = ({ skirt }: { skirt: string }) => (
  <>
    <rect x="15" y="42" width="10" height="2" rx="1" fill={skirt} />
    <path d="M15.5 44L16.5 52M24.5 44L23.5 52" stroke="#6b4a2b" strokeWidth="0.8" />
    <rect x="16" y="51.5" width="8" height="6" rx="1" fill="#a0672f" />
    <rect x="16" y="51.5" width="8" height="1.5" fill="#7a4c22" />
  </>
)

// The envelope's outline, with a pattern drawn inside it, and its shading.
const Envelope = ({ children }: { children: React.ReactNode }) => {
  const id = useId()
  return (
    <>
      <clipPath id={id}><path d={ENVELOPE} /></clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
      <path d={SHADE} fill="black" fillOpacity="0.11" />
    </>
  )
}

// Orange with a gold gore down the middle.
const Balloon1 = () => (
  <>
    <Envelope>
      <rect width="40" height="44" fill="#e4572e" />
      <path d="M20 1C14 1 11 9 11 19C11 29 14 36 16.5 43H23.5C26 36 29 29 29 19C29 9 26 1 20 1Z" fill="#f3a712" />
      <path d="M20 1C18 1 17 9 17 19C17 29 18 36 18.5 43H21.5C22 36 23 29 23 19C23 9 22 1 20 1Z" fill="#e4572e" />
    </Envelope>
    <Basket skirt="#f3a712" />
  </>
)

// Blue, banded in cream round the middle.
const Balloon2 = () => (
  <>
    <Envelope>
      <rect width="40" height="44" fill="#2e86ab" />
      <rect y="14" width="40" height="6" fill="#f6f5ae" />
      <rect y="24" width="40" height="3" fill="#f6f5ae" />
    </Envelope>
    <Basket skirt="#f6f5ae" />
  </>
)

// A gore: the panel of envelope between two seams. A seam runs from the crown down round the
// envelope to its mouth, following the envelope's outline; `a` says which, from -1 at the left
// edge through 0 down the middle to 1 at the right edge.
const seam = (a: number) =>
  `C${20 + 11 * a} 1 ${20 + 19 * a} 9 ${20 + 19 * a} 19C${20 + 19 * a} 29 ${20 + 11 * a} 36 ${20 + 5 * a} 43`
const seamBack = (a: number) =>
  `C${20 + 11 * a} 36 ${20 + 19 * a} 29 ${20 + 19 * a} 19C${20 + 19 * a} 9 ${20 + 11 * a} 1 20 1`
const gore = (from: number, to: number) => `M20 1${seam(from)}L${20 + 5 * to} 43${seamBack(to)}Z`
// Eight gores round the half we see, spaced as on a sphere, so they narrow toward the edges.
const SEAMS = [-90, -67.5, -45, -22.5, 0, 22.5, 45, 67.5, 90].map(d => Math.sin(d * Math.PI / 180))

// Purple and pink in alternating gores.
const Balloon3 = () => (
  <>
    <Envelope>
      <rect width="40" height="44" fill="#8e5cb8" />
      {SEAMS.slice(0, -1).map((from, i) => i % 2 === 1 &&
        <path key={i} d={gore(from, SEAMS[i + 1])} fill="#f28fad" />
      )}
    </Envelope>
    <Basket skirt="#8e5cb8" />
  </>
)

// Green, with a cream stripe round its widest part.
const Balloon4 = () => (
  <>
    <Envelope>
      <rect width="40" height="44" fill="#3f9e5a" />
      <rect y="15" width="40" height="7" fill="#f4f1e8" />
    </Envelope>
    <Basket skirt="#f4f1e8" />
  </>
)

const BALLOONS = [Balloon1, Balloon2, Balloon3, Balloon4]
// The first to go by is always the blue one with the two cream bands.
const FIRST_BALLOON = BALLOONS.indexOf(Balloon2)

// ---- Flights ----

// Never more than this many in the sky at once.
const MOST = 2
// Seconds before the first balloon, and between one setting off and the next.
const FIRST = 4
// How far away the first one is, 0 near to 1 far: about 20 to 22px tall.
const FIRST_DISTANCE: [number, number] = [0.7, 0.75]
// How high the first one flies: its top from this share of its height above the top of your
// name, down to level with it.
const FIRST_ABOVE = 0.5
// Seconds after the first before the second can set off.
const SECOND: [number, number] = [35, 55]
const BETWEEN: [number, number] = [25, 70]
// Near to far: its height in px, and its speed in px a second. Further ones are smaller and
// slower, in proportion, so they all seem to ride the same wind. The furthest are about the size
// of the cow's head on a desktop window.
const NEAR = { size: 50, speed: 16 }
const FAR = { size: 10, speed: 3.2 }
// How far away each one is, 0 near to 1 far, is skewed toward far by this power, so more are
// small than big: about a third are in the furthest fifth, and a third in the nearest half.
const FARNESS = 0.6
// Nearer than this, it counts as near, for how high it flies.
const IN_FRONT = 0.5
// How high near ones fly: the bottom of the basket, in px above the horizon.
const NEAR_LIFT: [number, number] = [40, 70]
// It flies between the top of the sky and the horizon, keeping this many px clear of each.
const CLEAR = 6
// ---- The wind (see wind.ts) ----
// How a balloon answers it, from calm to blustery. It leans toward where it's going by this
// many degrees: never upright, and never back against the wind.
const TILT: [number, number] = [3, 20]
// It lifts up to this many px above where it flies in calm air (a near one; further ones in
// proportion), but never out of the top of the sky.
const LIFT = 30
// And goes this much faster: 1.35 is a third as fast again.
const SPEED: [number, number] = [1, 1.35]
// It takes this many seconds to answer each change, each balloon in its own time.
const ANSWER: [number, number] = [1, 2.5]
// Starts and finishes this far off the edges, so it's never seen appearing.
const OFF = 60

type Flight = {
  id: number
  balloon: number
  // 0 nearest, 1 furthest.
  distance: number
  top: number
  // Seconds to cross in calm air, from off the left edge to off the right one.
  crossing: number
  // The most the wind can lift it, in px.
  lift: number
  // Its height in px.
  size: number
}


const across = keyframes`
  from { transform: translateX(-${OFF}px); }
  to { transform: translateX(calc(100vw + ${OFF}px)); }
`

// As tall as the banner's sky, and clipped to it.
const Sky = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 185px;
  overflow: hidden;
  pointer-events: none;
`

const Flying = styled.div`
  position: absolute;
  left: 0;
  animation-name: ${across};
  animation-timing-function: linear;
  animation-fill-mode: both;
  svg {
    display: block;
    width: 100%;
    /* It turns about the middle of the envelope, 20 of 60 down. */
    transform-origin: 50% 33%;
  }
`

const SwayingBalloon = ({ flight, wind, onGone }: { flight: Flight, wind: Wind, onGone: () => void }) => {
  const flying = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => {
    // Its crossing, to speed up and slow down with the wind.
    const crossing = flying.current?.getAnimations?.()[0]
    const answer = (w: number) => ({
      svg: { rotation: mix(TILT[0], TILT[1], w), y: -flight.lift * w },
      crossing: { playbackRate: mix(SPEED[0], SPEED[1], w) },
    })
    // It sets off already answering the wind as it is.
    const now = answer(wind.speed)
    let tl = new TimelineMax().set(svg.current, now.svg)
    if (crossing) tl.set(crossing, now.crossing)
    // Then, every few seconds, it swings round to the wind as it is by then, and looks again.
    const follow = () => {
      const time = between(ANSWER)
      const then = answer(wind.speed)
      tl = new TimelineMax().to(svg.current, time, { ...then.svg, ease: 'Power1.easeInOut' }, 0)
      if (crossing) tl.to(crossing, time, { ...then.crossing, ease: 'Power1.easeInOut' }, 0)
      tl.call(follow)
    }
    follow()
    return () => { tl.kill() }
  }, [])
  const Drawing = BALLOONS[flight.balloon]
  const { size } = flight
  return (
    <Flying
      ref={flying}
      style={{ top: flight.top, width: size * 40 / 60, animationDuration: `${flight.crossing}s` }}
      onAnimationEnd={onGone}
    >
      <svg
        ref={svg}
        viewBox="0 0 40 60"
        overflow="visible"
        aria-hidden="true"
      >
        <Drawing />
      </svg>
    </Flying>
  )
}

// The sky's flights, as a layer for the banner to put in front of the mountains and behind the
// trees.
// `sky` gives, in px from the top of the banner when a balloon sets off, the top of the sky,
// the horizon, the right-hand mountain's peak, and the top of the name in the header.
// And `scale`, how big the landscape's cow and tractor are now against full size, which the
// balloons shrink with.
type SkyBounds = { top: number, bottom: number, peak: number, title: number, scale: number }
export const useBalloons = (sky: () => SkyBounds, wind: Wind) => {
  const [flights, setFlights] = useState<Flight[]>([])
  useEffect(() => {
    // They only ever pass by, so with reduced motion there are none.
    if (reducedMotion()) return
    let next = 0
    let timer: number
    // Any balloon but the one that went last.
    let last = -1
    const pick = () => {
      const others = BALLOONS.map((_, i) => i).filter(i => i !== last)
      return others[Math.floor(Math.random() * others.length)]
    }
    const launch = () => {
      const { top, bottom, peak, title, scale } = sky()
      // Sizes and speeds at this scale: a smaller landscape has smaller balloons, slower in
      // proportion, flying nearer the ground.
      const near = { size: NEAR.size * scale, speed: NEAR.speed * scale }
      const far = { size: FAR.size * scale, speed: FAR.speed * scale }
      const room = bottom - top - 2 * CLEAR
      const first = next === 0
      // Mostly far away: a random number raised to a power under 1 leans toward 1. If the sky
      // is ever too short for it, a balloon is moved further away until it fits. The first is
      // always far away, though not the furthest.
      const fits = (room - near.size) / (far.size - near.size)
      const distance = first ? between(FIRST_DISTANCE) : Math.max(Math.random() ** FARNESS, fits)
      const speed = mix(near.speed, far.speed, distance)
      const size = mix(near.size, far.size, distance)
      // The top of a balloon is never below the right-hand mountain's peak.
      const lowest = Math.min(bottom - CLEAR - size, peak)
      const highest = top + CLEAR
      const height = Math.max(highest, Math.min(peak, first
        ? random(title - size * FIRST_ABOVE, title)
        : distance < IN_FRONT
        ? bottom - between(NEAR_LIFT) * scale - size
        : lowest - random(0, Math.max(0, lowest - highest)) * distance))
      const flight: Flight = {
        id: next++,
        balloon: first ? FIRST_BALLOON : pick(),
        distance,
        // Near ones fly with their baskets 40 to 70px above the
        // horizon. Further ones can fly anywhere in the sky, in front of the logo and links too,
        // and the nearer of those fly lower.
        // The first flies high, its top about level with your name in the header.
        top: height,
        crossing: (window.innerWidth + 2 * OFF) / speed,
        // The wind lifts it, but never out of the top of the sky.
        lift: Math.max(0, Math.min(LIFT * size / NEAR.size, height - top - CLEAR)),
        size,
      }
      // If two are already up, or there's no room even for the smallest, this one doesn't go;
      // the next try comes round as usual.
      if (first || fits <= 1) setFlights(up => {
        if (up.length >= MOST) return up
        last = flight.balloon
        return [...up, flight]
      })
      timer = window.setTimeout(launch, between(first ? SECOND : BETWEEN) * 1000)
    }
    timer = window.setTimeout(launch, FIRST * 1000)
    return () => window.clearTimeout(timer)
  }, [])
  const gone = (id: number) => setFlights(up => up.filter(flight => flight.id !== id))
  const layer = (these: Flight[]) => (
    <Sky aria-hidden="true">
      {/* Further ones first, so nearer ones pass in front of them. */}
      {[...these].sort((a, b) => b.distance - a.distance).map(flight =>
        <SwayingBalloon key={flight.id} flight={flight} wind={wind} onGone={() => gone(flight.id)} />
      )}
    </Sky>
  )
  return layer(flights)
}
