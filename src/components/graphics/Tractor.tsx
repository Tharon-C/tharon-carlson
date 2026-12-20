import React from 'react'
import styled, { css, keyframes } from 'styled-components'

// A small red tractor, facing right (flip it with scaleX(-1) to face left). The wheels turn and the body bumps along while `moving` is set;
// moving it across the page is up to the parent.

const red = '#d6332b'
const redDark = '#b0221c'
const tire = '#212121'
const hub = '#FFBE00'
const metal = '#424242'
const glass = '#d1f2fe'

const spin = keyframes`
  to { transform: rotate(360deg); }
`
const bump = keyframes`
  from { transform: translateY(0); }
  to { transform: translateY(-0.6px); }
`

const Svg = styled.svg<{ $moving: boolean }>`
  display: block;
  overflow: visible;
  .wheel {
    transform-box: fill-box;
    transform-origin: center;
  }
  ${({ $moving }) => $moving && css`
    .rear { animation: ${spin} 2.4s linear infinite; }
    .front { animation: ${spin} 1.4s linear infinite; }
    .body { animation: ${bump} 0.5s ease-in-out infinite alternate; }
  `}
  @media (prefers-reduced-motion: reduce) {
    .rear, .front, .body { animation: none; }
  }
`

type Props = {
  moving?: boolean
  className?: string
}

const Wheel = ({ className, cx, cy, r }: { className: string, cx: number, cy: number, r: number }) => (
  <g className={`wheel ${className}`}>
    <circle cx={cx} cy={cy} r={r} fill={tire} />
    <circle cx={cx} cy={cy} r={r * 0.45} fill={hub} />
    <circle cx={cx} cy={cy} r={r * 0.13} fill={metal} />
    {/* Bolts, so the turning shows. */}
    <circle cx={cx} cy={cy - r * 0.3} r={r * 0.08} fill={metal} />
    <circle cx={cx} cy={cy + r * 0.3} r={r * 0.08} fill={metal} />
  </g>
)

const Tractor = ({ moving = false, className }: Props) => (
  <Svg $moving={moving} className={className} viewBox="0 0 48 34" aria-hidden="true">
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
    <Wheel className="rear" cx={13} cy={24} r={9.5} />
    <Wheel className="front" cx={38} cy={28.5} r={5.5} />
  </Svg>
)

export default Tractor
