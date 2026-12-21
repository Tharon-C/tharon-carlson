import React from 'react'
import styled, { css, keyframes } from 'styled-components'

// A small red tractor pulling a flail mower, facing right (flip it with scaleX(-1) to face left).
// The wheels turn and the body bumps along while `moving` is set; moving it across the page is up to the parent.

const red = '#d6332b'
const redDark = '#b0221c'
const tire = '#212121'
const rim = '#FAFAFA'
const metal = '#424242'
const grill = '#757575'
const silver = '#c9cdd0'

const spin = keyframes`
  to { transform: rotate(360deg); }
`
const bump = keyframes`
  from { transform: translateY(0); }
  to { transform: translateY(-0.6px); }
`

// The drawing's width, in its own units, mower included. The tractor runs from 0 to 48;
// the mower hangs off the back, to the left of 0.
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

// The guy from the home page (graphics/Dude), head and shoulders, sitting in the cab. His shapes
// are copied from Dude at a scale that fits under the canopy.
const DRIVER_SCALE = 0.027
const Driver = () => (
  <g transform={`translate(${12.5 - 470 * DRIVER_SCALE} ${5.5 - 15 * DRIVER_SCALE}) scale(${DRIVER_SCALE})`}>
    <path fill="#c96728" d="M533,468.76H369.91c-8.53,0-15.51-7.74-15.51-17.2L318.28,203.68c0-9.46,7-17.2,15.51-17.2L533,188.15c8.53,0,15.51,7.74,15.51,17.2V451.56C548.53,461,541.55,468.76,533,468.76Z"/>
    <ellipse fill="#eabc89" cx="470.19" cy="111.3" rx="94.89" ry="66.07" transform="translate(225.9 528.18) rotate(-72.95)"/>
    <path fill="#895c2c" d="M392.51,66.69l20.84-7.53,9.25-32h25.94l21-11.3L499.54,0l-0.2,17.72,22.82,0.75-4.56,16.2,22.62,9.06L556.9,76.11l-18.34,28.25S535.93,98.08,527,92.79c-3-1.76-6.7,5.61-11.25,4.34-4.17-1.16-9.06-11-14.76-11.35-9.21-.51-20.54.37-34.46,3.5-6.42,1.45-19.28,22-19.28,22l-11.62-9.48s0.36-36.4-21.35-17.42c-1.89,1.41-11.28,45.92-15.57,41.94C393,121.09,392.51,66.69,392.51,66.69Z"/>
  </g>
)

const Tractor = ({ moving = false, speed = 25, className }: Props) => {
  return (
  <Svg $moving={moving} $speed={speed} className={className} viewBox={`${VIEW_LEFT} 0 ${TRACTOR_WIDTH} 34`} aria-hidden="true">
    {/* The flail mower: a low housing just off the ground, on a hitch arm, with a roller at the back. */}
    <g>
      <path d="M-1 26.5 L4.5 21.5 L5.5 22.7 L0 27.7 Z" fill={metal} />
      <path d="M-13 33 V27.5 Q-13 25.5 -11 25.5 H-0.5 L1 27.5 V33 Z" fill={red} />
      <rect x="-13" y="30" width="14" height="3" fill="black" fillOpacity="0.11" />
      <circle cx="-12" cy="32" r="1.5" fill={metal} />
    </g>
    <g className="body">
      {/* Exhaust: a straight pipe with a gravity flap, hinged at the back, propped open a little */}
      <rect x="33" y="4" width="2.5" height="8" fill={metal} />
      <path d="M32.8 3.9 L35.9 2.8 L36.1 3.4 L33 4.5 Z" fill={metal} />
      {/* Cab: a canopy held up by a single post at the back */}
      <rect x="4" y="2" width="17" height="2.5" rx="1" fill={redDark} />
      <rect x="5" y="4" width="2" height="12" fill={red} />
      {/* The driver sits in the open under it; the chassis hides him below the chest. */}
      <Driver />
      {/* Hood and chassis */}
      {/* Rounded at the back. The front is one flat face that leans forward about 7 degrees: it
          runs from x 45.5 at the top of the hood (y 11) to x 44 at the bottom of the chassis (y 23). */}
      <path d="M20.5 11H45.5L44.75 17H20.5A1.5 1.5 0 0 1 19 15.5V12.5A1.5 1.5 0 0 1 20.5 11Z" fill={red} />
      <path d="M6 14H45.13L44 23H6A2 2 0 0 1 4 21V16A2 2 0 0 1 6 14Z" fill={red} />
      {/* The guts: engine and transmission, drawn over the bottom of the red panels so the body
          looks notched out, from just behind the front wheel back behind the rear wheel, its
          bottom flush with the chassis's. Its front face slopes back, the bottom edge reaching
          further forward than the top. */}
      <path d="M12 16.5H30.5L32.5 23H12Z" fill={metal} />
      {/* The banner's flat shading, its back corner rounded with the chassis's.
          It falls across the guts too. */}
      <path d="M4 19H44.5L44 23H6A2 2 0 0 1 4 21Z" fill="black" fillOpacity="0.11" />
      {/* A silver band along the side, a third of the way down from the top of the hood, running
          from a little in front of the rear tire to the sloped front face. */}
      <path d="M21 14.4H45.08L44.93 15.6H21Z" fill={silver} />
      {/* The grill, set into the front face, from the top of the hood to the bottom of the
          chassis. Drawn after the shading so the shading doesn't fall across it. */}
      <path d="M44 11H45.5L44 23H42.5Z" fill={grill} />
    </g>
    <Wheel className="rear" cx={13} cy={24} r={REAR_RADIUS} />
    <Wheel className="front" cx={38} cy={28.5} r={FRONT_RADIUS} />
  </Svg>
  )
}

export default Tractor
