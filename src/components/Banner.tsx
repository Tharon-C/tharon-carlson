import React from 'react'
import { layout } from 'styled-system'
import type { LayoutProps } from 'styled-system'
import banner from '../images/banner.svg'
import mobileBanner from '../images/mobile-banner.svg'
import styled, { keyframes } from 'styled-components'
import Box from './Box'
import Tractor from './graphics/Tractor'

const BannerWrapper = styled.div`
 position: absolute;
 top: 0;
 width: 100%;
 z-index: -1;
`
// The landscape picture, with room on top of it for the tractor. Overflow is hidden so the tractor
// can drive in from off the left edge and out past the right one without a horizontal scrollbar.
const Landscape = styled.div<LayoutProps>`
  ${layout}
  position: absolute;
  bottom: -6vw;
  width: 100%;
  overflow: hidden;
  img {
    display: block;
  }
`

// From in front of the trees and mountains on the right, leftward and off the left edge.
// translateX is a share of the track, which is as wide as the landscape. The tractor fades in
// at the start, so when the drive loops it doesn't pop back into place.
const drive = (start: number, tractorWidth: number) => keyframes`
  from { transform: translateX(${start}%); opacity: 0; }
  4% { opacity: 1; }
  to { transform: translateX(-${tractorWidth}%); opacity: 1; }
`

type TrackProps = {
  // Where the pasture's top edge is, as a share of the picture's height.
  $horizon: number
  // Where the tractor starts, as a share of the picture's width.
  $start: number
  // The tractor's width, as a share of the picture's width.
  $tractorWidth: number
  // Seconds to reach the left edge.
  $duration: number
}

const Track = styled.div<TrackProps>`
  position: absolute;
  left: 0;
  top: ${({ $horizon }) => $horizon}%;
  width: 100%;
  animation: ${({ $start, $tractorWidth }) => drive($start, $tractorWidth)} ${({ $duration }) => $duration}s linear infinite;
  @media (prefers-reduced-motion: reduce) {
    /* Parked in front of the trees. */
    animation: none;
    transform: translateX(${({ $start }) => $start}%);
  }
`
const PastureTractor = styled(Tractor)<{ $width: number }>`
  width: ${({ $width }) => $width}%;
  /* Wheels on the pasture's edge, sunk in a touch, and turned to face left. */
  transform: translateY(-92%) scaleX(-1);
`

// For each picture: the pasture's top edge, the start just left of the trees and mountains
// (x 839 of 1317 on desktop, 282 of 376 on mobile), the tractor's size, and a duration that keeps
// the wheels turning at the speed it drives.
const desktop = { horizon: 60.75, start: 61, tractorWidth: 2.4, duration: 52 }
const mobile = { horizon: 48.05, start: 69.5, tractorWidth: 5, duration: 28 }

const DrivingTractor = ({ horizon, start, tractorWidth, duration }: typeof desktop) => (
  <Track $horizon={horizon} $start={start} $tractorWidth={tractorWidth} $duration={duration}>
    <PastureTractor moving $width={tractorWidth} />
  </Track>
)

const Banner = () => (
  <Box height={[ '100px', '150px', '200px']}>
    <BannerWrapper>
      <Box bg="sky.day" height="185px" width="100%"/>
      <Landscape display={['none', 'none', 'block']}>
        <img src={banner} alt="" />
        <DrivingTractor {...desktop} />
      </Landscape>
      <Landscape display={['block', 'block', 'none']}>
        <img src={mobileBanner} alt="" />
        <DrivingTractor {...mobile} />
      </Landscape>
    </BannerWrapper>
  </Box>
)

export default Banner
