import React from 'react'
import { layout } from 'styled-system'
import type { LayoutProps } from 'styled-system'
import banner from '../images/banner.svg'
import mobileBanner from '../images/mobile-banner.svg'
// The home page's clouds without their bottom row, which would crowd the mountains.
import clouds from '../images/banner-clouds.svg'
import styled, { css, keyframes } from 'styled-components'
import Box from './Box'
import Tractor, { TRACTOR_WIDTH } from './graphics/Tractor'

// The home page's clouds, drifting right across the sky behind the logo, the links and the mountains.
// The picture repeats every half of its width (800 of 1600), so sliding it along by one repeat loops
// without a jump. The sky is only as tall as the clouds should reach; the landscape covers the rest.
const CLOUDS_WIDTH = 1600
// 6px a second, well under the home page's 16.
const CLOUDS_SPEED = 6

const drift = (repeat: number) => keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(${repeat}px); }
`
// The clouds at a scale: the picture's width, starting one repeat off the left edge.
const cloudLayer = (scale: number) => {
  const width = CLOUDS_WIDTH * scale
  const repeat = width / 2
  return css`
    left: -${repeat}px;
    background-size: ${width}px auto;
    animation: ${drift(repeat)} ${repeat / CLOUDS_SPEED}s linear infinite;
  `
}

const Sky = styled.div`
  position: relative;
  height: 185px;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.sky.day};
  &::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    right: 0;
    background-image: url(${clouds});
    background-repeat: repeat-x;
    ${cloudLayer(1)}
  }
  @media (max-width: ${({ theme }) => theme.breakPoints.medium}px) {
    &::before {
      ${cloudLayer(0.6)}
    }
  }
  @media (prefers-reduced-motion: reduce) {
    &::before {
      animation: none;
    }
  }
`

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
  // Where it parks when motion is reduced, as a share of the picture's width: just in front of the trees.
  parked: number
  // The tractor's width, as a share of the picture's width.
  tractorWidth: number
  // How fast it drives, as a share of the picture's width a second.
  speed: number
}

// It turns 1% of the width past each edge, so not a pixel of it shows while it turns.
const MARGIN = 1
// Seconds to cross once: from just off one edge to just off the other.
const crossing = ({ tractorWidth, speed }: Drive) => (100 + tractorWidth + 2 * MARGIN) / speed

// From just off the right edge, across the full width and off the left edge, then back again
// the other way, over and over.
const Track = styled.div<{ $drive: Drive }>`
  position: absolute;
  left: 0;
  top: ${({ $drive }) => $drive.horizon}%;
  width: 100%;
  transform: translateX(100%);
  ${({ $drive }) => css`
    animation: ${move(100 + MARGIN, -$drive.tractorWidth - MARGIN)} ${crossing($drive)}s linear infinite alternate;
  `}
  @media (prefers-reduced-motion: reduce) {
    /* Parked in front of the trees. */
    animation: none;
    transform: translateX(${({ $drive }) => $drive.parked}%);
  }
`
// Wheels on the pasture's edge, sunk in a touch. It faces left on the way out and turns to face
// right for the way back while it is off the edge, where no one sees it turn.
const LEFT = 'translateY(-92%) scaleX(-1)'
const RIGHT = 'translateY(-92%) scaleX(1)'
const turnAround = keyframes`
  0% { transform: ${LEFT}; }
  50% { transform: ${RIGHT}; }
  100% { transform: ${RIGHT}; }
`
// One turn-around animation spans both crossings, so it stays in step with the track.
const PastureTractor = styled(Tractor)<{ $drive: Drive }>`
  width: ${({ $drive }) => $drive.tractorWidth}%;
  transform: ${LEFT};
  animation: ${turnAround} ${({ $drive }) => 2 * crossing($drive)}s step-end infinite;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

// The trees and mountains on the right start at x 839 of 1317 on desktop and 282 of 376 on mobile.
// Desktop drives about 12px a second on a 1317px screen; mobile goes a bigger share of its
// narrower picture each second, so it doesn't crawl.
const desktop: Drive = { horizon: 60.75, parked: 59, tractorWidth: 4.5, speed: 0.9 }
const mobile: Drive = { horizon: 48.05, parked: 70, tractorWidth: 8, speed: 2 }

const DrivingTractor = ({ drive }: { drive: Drive }) => (
  <Track $drive={drive}>
    {/* Its speed in its own units: the share of the width a second, times its units per share. */}
    <PastureTractor moving speed={drive.speed * TRACTOR_WIDTH / drive.tractorWidth} $drive={drive} />
  </Track>
)

// Between the small and medium breakpoints the nav links sit beside the small logo, so the
// header is about 40px shorter; the extra height keeps the content clear of the hills.
const Banner = () => (
  <Box height={['100px', '150px', '100px']}>
    <BannerWrapper>
      <Sky />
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
