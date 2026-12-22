import React, { useEffect, useRef } from 'react'
import { TimelineMax } from './gsap'
import { between, mix, random, reducedMotion } from './wind'
import type { Wind } from './wind'

// The banner's trees, drawn over the landscape picture at the same size, so they can bend in
// the wind the way the home page's trees do: each from the foot of its trunk, its leaves
// whipping a little further than the trunk. The harder the wind blows, the further over they
// bend, toward where the balloons are going.

type Tree = {
  // The leaves: an ellipse.
  leaves: { cx: number, cy: number, rx: number, ry: number }
  // The trunk: a 1-unit-wide stick from y down to the ground.
  trunk: { x: number, y: number, height: number }
}

export type Grove = {
  width: number
  height: number
  trees: Tree[]
}

// In the picture's own units, 1317 by 209 and 376 by 73.
export const desktopGrove: Grove = {
  width: 1317,
  height: 209,
  trees: [
    { leaves: { cx: 848, cy: 96, rx: 9, ry: 22 }, trunk: { x: 848, y: 94, height: 35 } },
    { leaves: { cx: 865, cy: 84, rx: 9, ry: 32 }, trunk: { x: 865, y: 87, height: 42 } },
    { leaves: { cx: 903.5, cy: 101.5, rx: 6.5, ry: 16.5 }, trunk: { x: 903, y: 103, height: 26 } },
  ],
}
export const mobileGrove: Grove = {
  width: 376,
  height: 73,
  trees: [
    { leaves: { cx: 287, cy: 20, rx: 4, ry: 10 }, trunk: { x: 287, y: 20, height: 16 } },
    { leaves: { cx: 294.5, cy: 15.5, rx: 4.5, ry: 14.5 }, trunk: { x: 293, y: 16, height: 20 } },
    { leaves: { cx: 312, cy: 23.5, rx: 3, ry: 7.5 }, trunk: { x: 312, y: 24, height: 12 } },
  ],
}

// How far a tree bends, in degrees, from calm to blustery, and how much it flutters either
// side of that as it goes.
const BEND: [number, number] = [0.5, 4.5]
const FLUTTER = 0.7
// Its leaves bend this much further again, about their own foot.
const WHIP = 0.5
// It takes this many seconds to answer each change: quicker than a balloon.
const ANSWER: [number, number] = [0.6, 1.6]

const SwayingTree = ({ tree, wind }: { tree: Tree, wind: Wind }) => {
  const whole = useRef<SVGGElement>(null)
  const leaves = useRef<SVGEllipseElement>(null)
  useEffect(() => {
    const bend = () => Math.max(0, mix(BEND[0], BEND[1], wind.speed) + random(-FLUTTER, FLUTTER))
    const now = bend()
    // Each bends about a fixed point in the picture: the tree from the foot of its trunk, the
    // leaves from their own foot. Given in the picture's units, not measured, since one of the
    // two groves is always hidden, and a hidden tree measures as nothing.
    const { leaves: l, trunk } = tree
    let tl = new TimelineMax()
      .set(whole.current, { svgOrigin: `${trunk.x + 0.5} ${trunk.y + trunk.height}`, rotation: now })
      .set(leaves.current, { svgOrigin: `${l.cx} ${l.cy + l.ry}`, rotation: now * WHIP })
    if (reducedMotion()) return
    const follow = () => {
      const time = between(ANSWER)
      const then = bend()
      tl = new TimelineMax()
        .to(whole.current, time, { rotation: then, ease: 'Power1.easeInOut' }, 0)
        .to(leaves.current, time, { rotation: then * WHIP, ease: 'Power1.easeInOut' }, 0)
        .call(follow)
    }
    follow()
    return () => { tl.kill() }
  }, [])
  const { leaves: l, trunk } = tree
  return (
    <g ref={whole}>
      {/* The trunk shows up through the leaves, as in the picture. */}
      <ellipse ref={leaves} cx={l.cx} cy={l.cy} rx={l.rx} ry={l.ry} fill="#AEE28F" />
      <rect x={trunk.x} y={trunk.y} width="1" height={trunk.height} fill="#764A07" />
    </g>
  )
}

const BannerTrees = ({ grove, wind }: { grove: Grove, wind: Wind }) => (
  <svg
    viewBox={`0 0 ${grove.width} ${grove.height}`}
    style={{ display: 'block', width: '100%', height: 'auto' }}
    aria-hidden="true"
  >
    {grove.trees.map((tree, i) => <SwayingTree key={i} tree={tree} wind={wind} />)}
  </svg>
)

export default BannerTrees
