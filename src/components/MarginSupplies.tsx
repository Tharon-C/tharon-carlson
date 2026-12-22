import React from 'react'
import styled from 'styled-components'
import Pen from './graphics/Pen'
import Pencil from './graphics/Pencil'

// A pen and a pencil lying in the right margin beside a post or the About page, each a little off straight and
// staggered down the page. Where the margin beside the 600px text column is its full 340px they are
// 5.5in long, true to size. On narrower windows the margin narrows, and the whole arrangement shrinks
// with it, down to 760px wide; below that, on phones, they're gone.

// The margin's width, from 340px down: the page content is at most 980px wide and the text column
// with its gutter takes the first 640px of it.
const FULL = 340
const MARGIN = `min(${FULL}px, calc(100vw - 640px))`
// A length in the full-size layout, scaled to the margin's width.
const scaled = (px: number) => `calc(var(--margin) * ${px / FULL})`
// The pen and the pencil are 5.5in, 528px, long at full size.
const LENGTH = 528

const Margin = styled.div`
  --margin: ${MARGIN};
  display: none;
  position: absolute;
  top: 0;
  right: 0;
  width: var(--margin);
  height: ${scaled(820)};
  pointer-events: none;
  @media (min-width: 760px) {
    display: block;
  }
  svg {
    position: absolute;
    width: ${scaled(LENGTH)};
    filter: drop-shadow(0 6px 5px rgba(0, 0, 0, 0.12));
  }
`
// Centered on a point in the full-size margin, then turned. Lying down the page, the pencil's
// point is toward the bottom and the pen's toward the top. The shadow turns with them.
const at = (x: number, y: number, degrees: number, flip = '') => `
  left: ${scaled(x - LENGTH / 2)};
  top: ${scaled(y)};
  transform: translateY(-50%) rotate(${degrees}deg) ${flip};
`
const LyingPencil = styled(Pencil)`
  ${at(110, 330, 97)}
`
const LyingPen = styled(Pen)`
  /* Turned the other way from the pencil, so it's flipped over too: that puts its shaded side,
     and its shadow, on the left like the pencil's. */
  ${at(230, 470, -95, 'scaleY(-1)')}
`

const MarginSupplies = () => (
  <Margin aria-hidden="true">
    <LyingPencil />
    <LyingPen />
  </Margin>
)

export default MarginSupplies
