import React, { useEffect, useState } from 'react'
import styled, { keyframes } from 'styled-components'
import { fonts } from '../../theme'
import { random, reducedMotion } from './wind'

// About twenty seconds into a visit, a red biplane flies across the middle of the sky, towing a
// banner. It comes by three times, about twenty seconds apart, turning round each time: right to
// left saying hello, back left to right to check you're still there, then right to left once more
// to tell you to get on with it. Then it's gone for good.
const PASSES: { message: string, rightward: boolean }[] = [
  { message: 'Hello!', rightward: false },
  { message: 'Still Watching?', rightward: true },
  { message: 'Read the article already', rightward: false },
]

// Seconds before it first comes, and between one pass ending and the next starting.
const WHEN: [number, number] = [18, 22]
// Its speed, in px a second: much quicker than any balloon.
const SPEED = 70
// The plane's width in px. It's drawn 64 by 34.
const WIDTH = 48
// The rope's length, and roughly how wide the banner's letters are, to keep its speed the same
// whatever the banner says.
const ROPE = 28
const LETTER = 6.6

const red = '#d6332b'
const dark = '#3a3a3a'

// The plane, nose to the left: two wings with struts between them, a tail, wheels, a pilot in a
// leather helmet and a spinning propeller.
const spin = keyframes`
  from { transform: scaleY(1); }
  to { transform: scaleY(0.15); }
`
const Propeller = styled.rect`
  transform-box: fill-box;
  transform-origin: center;
  animation: ${spin} 0.08s linear infinite alternate;
`
const Plane = () => (
  <svg width={WIDTH} viewBox="0 0 64 34" overflow="visible" aria-hidden="true">
    {/* Wheels and their legs */}
    <path d="M14 20L16 28M22 20L16 28" stroke={dark} strokeWidth="1" />
    <circle cx="16" cy="28.5" r="3.5" fill={dark} />
    <circle cx="16" cy="28.5" r="1.2" fill="#bdbdbd" />
    <path d="M57 16L59 19" stroke={dark} strokeWidth="1" />
    {/* Lower wing */}
    <rect x="13" y="19" width="18" height="3" rx="1.5" fill={red} />
    <rect x="13" y="20.5" width="18" height="1.5" fill="black" fillOpacity="0.11" />
    {/* Tail: the fin, and the tailplane */}
    <path d="M51 12L56 3H60.5L61 12Z" fill={red} />
    <rect x="50" y="13.5" width="13" height="2.5" rx="1.25" fill={red} />
    <rect x="50" y="14.75" width="13" height="1.25" fill="black" fillOpacity="0.11" />
    {/* Body, tapering to the tail, with its shaded underside */}
    <path d="M9 10H38L62 12.5V15.5L38 20H9Q6 20 6 15Q6 10 9 10Z" fill={red} />
    <path d="M6 15H62V15.5L38 20H9Q6 20 6 15Z" fill="black" fillOpacity="0.11" />
    {/* The cowling round the engine */}
    <path d="M9 10H12V20H9Q6 20 6 15Q6 10 9 10Z" fill={dark} />
    {/* Pilot, in a leather helmet, behind a little windscreen */}
    <circle cx="36" cy="8" r="2.6" fill="#6b4a2b" />
    <rect x="33.5" y="7.6" width="3" height="1.4" rx="0.7" fill="#bdbdbd" />
    <path d="M31 10L32.5 6.5H33.5L33 10Z" fill="#d7eef7" />
    {/* Struts */}
    <path d="M16 5V19M28 5V19" stroke={dark} strokeWidth="0.9" />
    {/* Upper wing */}
    <rect x="11" y="2" width="21" height="3" rx="1.5" fill={red} />
    <rect x="11" y="3.5" width="21" height="1.5" fill="black" fillOpacity="0.11" />
    {/* Propeller, spinning */}
    <Propeller x="3.5" y="5" width="2" height="20" rx="1" fill="#5a5a5a" />
    <circle cx="5" cy="15" r="1.5" fill="#bdbdbd" />
  </svg>
)

// The rope from the tail, pulled straight, splitting in two at the tail to the banner's top and
// bottom corners. It's as tall as the banner, however tall that is, and drawn going left: going
// right, it's flipped.
const Rope = styled.svg.attrs({
  viewBox: `0 0 ${ROPE} 100`,
  preserveAspectRatio: 'none',
  'aria-hidden': true,
  children: <path d={`M0 50L${ROPE} 1M0 50L${ROPE} 99`} stroke="#6b4a2b" strokeWidth="0.8" vectorEffect="non-scaling-stroke" fill="none" />,
})<{ $rightward: boolean }>`
  position: absolute;
  top: 0;
  ${({ $rightward }) => $rightward ? 'right' : 'left'}: 0;
  width: ${ROPE}px;
  height: 100%;
  transform: ${({ $rightward }) => $rightward ? 'scaleX(-1)' : 'none'};
`
// The banner, with room beside it for the rope, which is as tall as it is.
const Towed = styled.div<{ $rightward: boolean }>`
  position: relative;
  padding-${({ $rightward }) => $rightward ? 'right' : 'left'}: ${ROPE}px;
`

// The banner, rippling in the slipstream.
const ripple = keyframes`
  0% { transform: skewY(0deg) scaleY(1); }
  50% { transform: skewY(-1.5deg) scaleY(0.94); }
  100% { transform: skewY(1deg) scaleY(1.02); }
`
// Its pole is at the end tied to the rope, nearest the plane.
const Cloth = styled.div<{ $rightward: boolean }>`
  padding: 2px 10px;
  background: #fffaf0;
  border: 1px solid #e6dcc6;
  border-${({ $rightward }) => $rightward ? 'right' : 'left'}: 3px solid ${dark};
  color: ${red};
  font-family: ${fonts.heading};
  font-size: 11px;
  font-weight: 700;
  line-height: 15px;
  white-space: nowrap;
  transform-origin: ${({ $rightward }) => $rightward ? 'right' : 'left'} center;
  animation: ${ripple} 0.9s ease-in-out infinite alternate;
`

// It comes in from off one edge and goes off the other; -100% is its own width, banner and all.
const leftward = keyframes`
  from { transform: translateX(100vw); }
  to { transform: translateX(-100%); }
`
const rightward = keyframes`
  from { transform: translateX(-100%); }
  to { transform: translateX(100vw); }
`
const bob = keyframes`
  from { transform: translateY(-2px); }
  to { transform: translateY(2px); }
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
const Flying = styled.div<{ $rightward: boolean }>`
  position: absolute;
  left: 0;
  animation-name: ${({ $rightward }) => $rightward ? rightward : leftward};
  animation-timing-function: linear;
  animation-fill-mode: both;
`
// Going right, it's the other way round: the banner first, then the plane, facing right.
const Bobbing = styled.div<{ $rightward: boolean }>`
  display: flex;
  flex-direction: ${({ $rightward }) => $rightward ? 'row-reverse' : 'row'};
  align-items: center;
  > svg:first-child {
    transform: ${({ $rightward }) => $rightward ? 'scaleX(-1)' : 'none'};
  }
  animation: ${bob} 1.6s ease-in-out infinite alternate;
`
// The plane, its rope and its banner are about this tall, to centre it in the sky.
const HEIGHT = 26

type Flight = { pass: number, top: number, crossing: number }

// `sky` gives, in px from the top of the banner, the top of the sky and the horizon.
const Biplane = ({ sky }: { sky: () => { top: number, bottom: number } }) => {
  const [flight, setFlight] = useState<Flight | null>(null)
  // The pass to fly next, once the wait is over.
  const [next, setNext] = useState(0)
  useEffect(() => {
    if (reducedMotion() || next >= PASSES.length) return
    const timer = window.setTimeout(() => {
      const { top, bottom } = sky()
      const width = WIDTH + ROPE + PASSES[next].message.length * LETTER + 24
      // Through the middle of the sky.
      setFlight({
        pass: next,
        top: (top + bottom) / 2 - HEIGHT / 2,
        crossing: (window.innerWidth + width) / SPEED,
      })
    }, random(WHEN[0], WHEN[1]) * 1000)
    return () => window.clearTimeout(timer)
  }, [next])
  if (!flight) return null
  const { message, rightward } = PASSES[flight.pass]
  // Once it's off the edge, the wait for the next pass starts.
  const gone = () => {
    setFlight(null)
    setNext(flight.pass + 1)
  }
  return (
    <Sky aria-hidden="true">
      <Flying
        key={flight.pass}
        $rightward={rightward}
        style={{ top: flight.top, animationDuration: `${flight.crossing}s` }}
        onAnimationEnd={event => event.target === event.currentTarget && gone()}
      >
        <Bobbing $rightward={rightward}>
          <Plane />
          <Towed $rightward={rightward}>
            <Rope $rightward={rightward} />
            <Cloth $rightward={rightward}>{message}</Cloth>
          </Towed>
        </Bobbing>
      </Flying>
    </Sky>
  )
}

export default Biplane
