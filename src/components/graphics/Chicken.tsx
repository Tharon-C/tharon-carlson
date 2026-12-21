import React, { useRef } from 'react';
import { useWander } from './wander';

// A brown chicken standing on the ground, facing left. Now and then, at random, it pecks the
// ground a few times, turns to face the other way, or walks a few steps.

type Props = {
  width?: string
  height?: string
  x?: string
  y?: string
}

// Where it turns around, leans from and nods from when it pecks, in the drawing's units.
const CENTER = '785 790'
const HIP = '780 790'
const NECK = '740 735'

const Chicken = ({ width, height, x, y }: Props) => {
  const walker = useRef<SVGGElement>(null)
  const turn = useRef<SVGGElement>(null)
  const legA = useRef<SVGGElement>(null)
  const legB = useRef<SVGGElement>(null)
  const body = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)

  useWander({
    walker,
    turn,
    center: CENTER,
    legs: [
      { ref: legA, origin: '765 790', side: 1 },
      { ref: legB, origin: '795 790', side: -1 },
    ],
    // It is 230 wide: left as far as the front of the bench, right to just short of the tree.
    range: [-250, 180],
    turns: 'random',
    steps: [2, 4],
    step: 28,
    stepTime: .22,
    swing: 18,
    // Leans in, pecks 1 to 4 times, and straightens up.
    idle: tl => {
      const pecks = 1 + Math.floor(Math.random() * 4)
      tl.set(body.current, { svgOrigin: HIP })
      .set(head.current, { svgOrigin: NECK })
      .to(body.current, .25, { rotation: -18 })
      for (let i = 0; i < pecks; i++) {
        tl.to(head.current, .12, { rotation: -55 })
        .to(head.current, .1, { rotation: -35 })
      }
      tl.to(head.current, .25, { rotation: 0 })
      .to(body.current, .25, { rotation: 0 }, '-=.25')
    },
    every: { idle: [1.5, 5], turn: [4, 12], walk: [4, 10] },
  })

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
