import React from 'react'
import styled from 'styled-components'
import Pen from './graphics/Pen'
import Pencil from './graphics/Pencil'

// A pen and a pencil lying in the right margin beside a post or the About page, each a little off straight and
// staggered down the page. They are 5.5in long, true to size, so they only show where the margin
// beside the 600px text column is wide enough to hold them.

const Margin = styled.div`
  display: none;
  position: absolute;
  top: 0;
  right: 0;
  width: 340px;
  height: 820px;
  pointer-events: none;
  @media (min-width: 1000px) {
    display: block;
  }
  svg {
    position: absolute;
    width: 5.5in;
    filter: drop-shadow(0 6px 5px rgba(0, 0, 0, 0.12));
  }
`
// Centered on a point in the margin, then turned. Lying down the page, the pencil's point
// is toward the bottom and the pen's toward the top.
const at = (x: number, y: number, degrees: number) => `
  left: calc(${x}px - 2.75in);
  top: ${y}px;
  transform: translateY(-50%) rotate(${degrees}deg);
`
const LyingPencil = styled(Pencil)`
  ${at(110, 330, 97)}
`
const LyingPen = styled(Pen)`
  ${at(230, 470, -95)}
`

const MarginSupplies = () => (
  <Margin aria-hidden="true">
    <LyingPencil />
    <LyingPen />
  </Margin>
)

export default MarginSupplies
