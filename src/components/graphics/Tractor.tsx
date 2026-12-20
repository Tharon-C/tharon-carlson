import React from 'react'
import styled, { css, keyframes } from 'styled-components'

// A small red tractor towing a harrow, facing right (flip it with scaleX(-1) to face left).
// The wheels turn and the body bumps along while `moving` is set; moving it across the page is up to the parent.

const red = '#d6332b'
const redDark = '#b0221c'
const tire = '#212121'
const rim = '#FAFAFA'
const metal = '#424242'
const glass = '#d1f2fe'

const spin = keyframes`
  to { transform: rotate(360deg); }
`
const bump = keyframes`
  from { transform: translateY(0); }
  to { transform: translateY(-0.6px); }
`

// The drawing's width, in its own units, harrow included. The tractor runs from 0 to 48;
// the harrow hangs off the back, to the left of 0.
export const TRACTOR_WIDTH = 62
const VIEW_LEFT = -14
const REAR_RADIUS = 9.5
const FRONT_RADIUS = 5.5

// Seconds for a wheel to turn once at `speed` (drawing units a second), so it rolls without skidding.
const turn = (radius: number, speed: number) => (2 * Math.PI * radius) / speed

const Svg = styled.svg<{ $moving: boolean, $speed: number }>`
  display: block;
  overflow: visible;
  .wheel {
    transform-box: fill-box;
    transform-origin: center;
  }
  ${({ $moving, $speed }) => $moving && css`
    .rear { animation: ${spin} ${turn(REAR_RADIUS, $speed)}s linear infinite; }
    .front { animation: ${spin} ${turn(FRONT_RADIUS, $speed)}s linear infinite; }
    .body { animation: ${bump} 0.5s ease-in-out infinite alternate; }
  `}
  @media (prefers-reduced-motion: reduce) {
    .rear, .front, .body { animation: none; }
  }
`

type Props = {
  moving?: boolean
  // How fast it drives, in the drawing's own units (it is TRACTOR_WIDTH wide) a second. Sets how fast the wheels turn.
  speed?: number
  className?: string
}

const Wheel = ({ className, cx, cy, r }: { className: string, cx: number, cy: number, r: number }) => (
  <g className={`wheel ${className}`}>
    <circle cx={cx} cy={cy} r={r} fill={tire} />
    <circle cx={cx} cy={cy} r={r * 0.45} fill={rim} />
    <circle cx={cx} cy={cy} r={r * 0.13} fill={metal} />
    {/* Bolts, so the turning shows. */}
    <circle cx={cx} cy={cy - r * 0.3} r={r * 0.08} fill={metal} />
    <circle cx={cx} cy={cy + r * 0.3} r={r * 0.08} fill={metal} />
  </g>
)

const Tractor = ({ moving = false, speed = 25, className }: Props) => (
  <Svg $moving={moving} $speed={speed} className={className} viewBox={`${VIEW_LEFT} 0 ${TRACTOR_WIDTH} 34`} aria-hidden="true">
    {/* The harrow: a drawbar to the hitch, a frame, and three tines raking the ground. */}
    <g>
      <rect x="-5" y="21.5" width="10" height="1.5" fill={metal} />
      <rect x="-13" y="18.5" width="9" height="4" rx="0.8" fill={red} />
      <rect x="-13" y="20.5" width="9" height="2" fill="black" fillOpacity="0.11" />
      {[-12, -9, -6].map(x => (
        <path key={x} d={`M${x} 22.5 h1.4 l-0.5 10.9 h-1.6 z`} fill={metal} />
      ))}
    </g>
    <g className="body">
      {/* Exhaust */}
      <rect x="33" y="4" width="2.5" height="8" fill={metal} />
      <rect x="32.5" y="3" width="3.5" height="1.5" rx="0.5" fill={metal} />
      {/* Cab */}
      <rect x="4" y="2" width="17" height="2.5" rx="1" fill={redDark} />
      <rect x="5" y="4" width="2" height="12" fill={red} />
      <rect x="18" y="4" width="2" height="12" fill={red} />
      <rect x="7" y="4.5" width="11" height="9" fill={glass} />
      {/* Hood and chassis */}
      <rect x="19" y="11" width="23" height="6" rx="1.5" fill={red} />
      <rect x="4" y="14" width="40" height="9" rx="2" fill={red} />
      <rect x="41.5" y="12" width="2" height="9" rx="0.5" fill={metal} />
      {/* The banner's flat shading */}
      <rect x="4" y="19" width="40" height="4" fill="black" fillOpacity="0.11" />
    </g>
    <Wheel className="rear" cx={13} cy={24} r={REAR_RADIUS} />
    <Wheel className="front" cx={38} cy={28.5} r={FRONT_RADIUS} />
  </Svg>
)

export default Tractor
