import React from 'react'
import { layout } from 'styled-system'
import type { LayoutProps } from 'styled-system'
import banner from '../images/banner.svg'
import mobileBanner from '../images/mobile-banner.svg'
import styled, { css, keyframes } from 'styled-components'
import Box from './Box'
import Tractor, { TRACTOR_WIDTH } from './graphics/Tractor'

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

// translateX is a share of the track, which is as wide as the landscape.
const move = (from: number, to: number) => keyframes`
  from { transform: translateX(${from}%); }
  to { transform: translateX(${to}%); }
`

type Drive = {
  // Where the pasture's top edge is, as a share of the picture's height.
  horizon: number
  // Where the tractor first appears, as a share of the picture's width: just in front of the trees.
  start: number
  // The tractor's width, as a share of the picture's width.
  tractorWidth: number
  // How fast it drives, as a share of the picture's width a second.
  speed: number
}

// On load the tractor pulls out from in front of the trees and drives off the left edge. After that
// it comes back from off the right edge and crosses the full width, over and over. The loop's delay
// is the first leg's length, so it takes over the moment the first leg ends.
const Track = styled.div<{ $drive: Drive }>`
  position: absolute;
  left: 0;
  top: ${({ $drive }) => $drive.horizon}%;
  width: 100%;
  ${({ $drive: { start, tractorWidth, speed } }) => {
    const offLeft = -tractorWidth
    const firstLeg = (start - offLeft) / speed
    const fullWidth = (100 - offLeft) / speed
    return css`
      transform: translateX(${start}%);
      animation:
        ${move(start, offLeft)} ${firstLeg}s linear,
        ${move(100, offLeft)} ${fullWidth}s linear ${firstLeg}s infinite;
    `
  }}
  @media (prefers-reduced-motion: reduce) {
    /* Parked in front of the trees. */
    animation: none;
  }
`
const PastureTractor = styled(Tractor)<{ $width: number }>`
  width: ${({ $width }) => $width}%;
  /* Wheels on the pasture's edge, sunk in a touch, and turned to face left. */
  transform: translateY(-92%) scaleX(-1);
`

// The trees and mountains on the right start at x 839 of 1317 on desktop and 282 of 376 on mobile.
// Desktop drives about 16px a second on a 1317px screen; mobile goes a bigger share of its
// narrower picture each second, so it doesn't crawl.
const desktop: Drive = { horizon: 60.75, start: 59, tractorWidth: 4.5, speed: 1.2 }
const mobile: Drive = { horizon: 48.05, start: 70, tractorWidth: 4.5, speed: 2.6 }

const DrivingTractor = ({ drive }: { drive: Drive }) => (
  <Track $drive={drive}>
    {/* Its speed in its own units: the share of the width a second, times its units per share. */}
    <PastureTractor moving speed={drive.speed * TRACTOR_WIDTH / drive.tractorWidth} $width={drive.tractorWidth} />
  </Track>
)

const Banner = () => (
  <Box height={[ '100px', '150px', '200px']}>
    <BannerWrapper>
      <Box bg="sky.day" height="185px" width="100%"/>
      <Landscape display={['none', 'none', 'block']}>
        <img src={banner} alt="" />
        <DrivingTractor drive={desktop} />
      </Landscape>
      <Landscape display={['block', 'block', 'none']}>
        <img src={mobileBanner} alt="" />
        <DrivingTractor drive={mobile} />
      </Landscape>
    </BannerWrapper>
  </Box>
)

export default Banner
