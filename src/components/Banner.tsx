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

// Across the whole width, from just off the left edge to just past the right one.
// translateX is a share of the track, which is as wide as the landscape.
const drive = (tractorWidth: number) => keyframes`
  from { transform: translateX(-${tractorWidth}%); }
  to { transform: translateX(100%); }
`

type TrackProps = {
  // Where the pasture's top edge is, as a share of the picture's height.
  $horizon: number
  // The tractor's width, as a share of the picture's width.
  $tractorWidth: number
  // Seconds to cross the pasture.
  $duration: number
}

const Track = styled.div<TrackProps>`
  position: absolute;
  left: 0;
  top: ${({ $horizon }) => $horizon}%;
  width: 100%;
  animation: ${({ $tractorWidth }) => drive($tractorWidth)} ${({ $duration }) => $duration}s linear infinite;
  @media (prefers-reduced-motion: reduce) {
    /* Parked in the pasture. */
    animation: none;
    transform: translateX(20%);
  }
`
const PastureTractor = styled(Tractor)<{ $width: number }>`
  width: ${({ $width }) => $width}%;
  /* Wheels on the pasture's edge, sunk in a touch. */
  transform: translateY(-92%);
`

// The pasture's top edge and the tractor's size, for each picture.
const desktop = { horizon: 60.75, tractorWidth: 2.4, duration: 80 }
const mobile = { horizon: 48.05, tractorWidth: 5, duration: 40 }

const DrivingTractor = ({ horizon, tractorWidth, duration }: typeof desktop) => (
  <Track $horizon={horizon} $tractorWidth={tractorWidth} $duration={duration}>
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
