import React, { useRef } from 'react';
import { useWander } from './wander';
import type { TimelineMax } from './gsap';

// A brown cow with black spots, grazing with its head down, starting out facing right. Now and
// then, at random, it looks up for a couple of seconds, or lifts its head and ambles slowly on the
// way it faces, then grazes again. It turns back only once it has walked past an end of its range,
// which should be off-screen.

type Props = {
  className?: string
  // How far it may walk from where it is placed, left and right, in the drawing's units (it is
  // 200 wide). Both ends should be off-screen.
  range: [number, number]
}

const hide = '#9b6434'
const hideShade = '#7d4d26'
const spot = '#2b2420'
const pink = '#d99a8c'

// Where it turns around, in the drawing's units.
const CENTER = '106 80'
// Where its neck meets the back of its head, standing and grazing. Grazing, the head tips nose
// down about that point, moves back toward the body and drops to the grass, and the neck
// stretches down to it.
const JOINT = { x: 42, y: 46 }
const GRAZE = { rotation: -50, back: 10, drop: 53 }

// Seconds to lift or lower its head.
const LIFT = .7

const Leg = ({ x, fill }: { x: number, fill: string }) => (
  <>
    <rect x={x} y="76" width="10" height="48" rx="3" fill={fill} />
    <rect x={x} y="120" width="10" height="10" rx="2" fill={spot} />
  </>
)

const Cow = ({ className, range }: Props) => {
  const walker = useRef<SVGGElement>(null)
  const turn = useRef<SVGGElement>(null)
  const nearFront = useRef<SVGGElement>(null)
  const farFront = useRef<SVGGElement>(null)
  const nearBack = useRef<SVGGElement>(null)
  const farBack = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const neck = useRef<SVGLineElement>(null)

  // Lifts or lowers its head, the neck stretching to follow, starting at `at` on the timeline.
  const moveHead = (tl: TimelineMax, down: boolean, at = '+=0') => {
    tl.to(head.current, LIFT, down ? { rotation: GRAZE.rotation, x: GRAZE.back, y: GRAZE.drop } : { rotation: 0, x: 0, y: 0 }, at)
    .to(neck.current, LIFT, { attr: down ? { x2: JOINT.x + GRAZE.back, y2: JOINT.y + GRAZE.drop } : { x2: JOINT.x, y2: JOINT.y } }, `-=${LIFT}`)
  }

  useWander({
    walker,
    turn,
    center: CENTER,
    facing: 'right',
    // Diagonal pairs move together, as a walking cow's do.
    legs: [
      { ref: nearFront, origin: '65 78', side: 1 },
      { ref: farBack, origin: '155 78', side: 1 },
      { ref: farFront, origin: '79 78', side: -1 },
      { ref: nearBack, origin: '141 78', side: -1 },
    ],
    range,
    turns: 'at the ends',
    steps: [2, 5],
    step: 20,
    stepTime: .8,
    swing: 10,
    // It starts with its head down in the grass.
    pose: tl => {
      tl.set(head.current, { svgOrigin: `${JOINT.x} ${JOINT.y}`, rotation: GRAZE.rotation, x: GRAZE.back, y: GRAZE.drop })
      .set(neck.current, { attr: { x2: JOINT.x + GRAZE.back, y2: JOINT.y + GRAZE.drop } })
    },
    // It walks only with its head up.
    beforeWalk: tl => moveHead(tl, false),
    afterWalk: tl => moveHead(tl, true),
    // Lifts its head, looks about for a couple of seconds, and puts it back down.
    idle: tl => {
      moveHead(tl, false)
      moveHead(tl, true, `+=${1.5 + Math.random() * 1.5}`)
    },
    every: { idle: [12, 25], walk: [10, 20] },
  })

  return (
    <svg className={className} viewBox="0 0 200 130" overflow="visible" aria-hidden="true">
      <g ref={walker}>
        <g ref={turn}>
          {/* The far legs and the tail, behind the body. */}
          <g ref={farFront}><Leg x={74} fill={hideShade} /></g>
          <g ref={farBack}><Leg x={150} fill={hideShade} /></g>
          <path d="M160,48Q174,70,168,100" fill="none" stroke={hideShade} strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="168" cy="104" rx="5" ry="8" fill={spot} />
          {/* The udder hangs below the belly, with its teats. */}
          <ellipse cx="128" cy="90" rx="12" ry="10" fill={pink} />
          <rect x="120.5" y="97" width="3" height="8" rx="1.5" fill={pink} />
          <rect x="126.5" y="98" width="3" height="8" rx="1.5" fill={pink} />
          <rect x="132.5" y="97" width="3" height="8" rx="1.5" fill={pink} />
          {/* The body, with its spots. */}
          <rect x="48" y="36" width="116" height="50" rx="24" fill={hide} />
          <ellipse cx="96" cy="50" rx="17" ry="11" fill={spot} />
          <ellipse cx="140" cy="62" rx="13" ry="12" fill={spot} />
          <ellipse cx="72" cy="74" rx="9" ry="6" fill={spot} />
          <g ref={nearFront}><Leg x={60} fill={hide} /></g>
          <g ref={nearBack}><Leg x={136} fill={hide} /></g>
          {/* The neck, from the shoulders to the back of the head, and the head. */}
          <line ref={neck} x1="60" y1="52" x2={JOINT.x} y2={JOINT.y} stroke={hide} strokeWidth="26" strokeLinecap="round" />
          <g ref={head}>
            {/* Drawn a little up and back, so the head sits into the neck. */}
            <g transform="translate(5 -3)">
            <path d="M37,25L41,13L46,24Z" fill="#e8dcc0" />
            <ellipse cx="51" cy="31" rx="11" ry="5" fill={hideShade} transform="rotate(-20 51 31)" />
            {/* Side on: the skull, the long face, and the muzzle at its front end. */}
            <rect x="14" y="24" width="36" height="32" rx="12" fill={hide} />
            <rect x="4" y="36" width="28" height="24" rx="10" fill={hide} />
            <ellipse cx="40" cy="31" rx="8" ry="6" fill={spot} />
            <rect x="1" y="39" width="15" height="21" rx="7" fill={pink} />
            <ellipse cx="6" cy="46" rx="1.8" ry="2.6" fill="#8a5a52" />
            <path d="M3,55H11" stroke="#8a5a52" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="28" cy="36" r="3.5" fill={spot} />
            </g>
          </g>
        </g>
      </g>
    </svg>
  )
}

export default Cow
