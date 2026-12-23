import React, { useRef } from 'react'
import { layout } from 'styled-system'
import type { LayoutProps } from 'styled-system'
import banner from '../images/banner.svg'
import mobileBanner from '../images/mobile-banner.svg'
// The home page's clouds without their bottom row, which would crowd the mountains.
import clouds from '../images/banner-clouds.svg'
import styled, { css, keyframes } from 'styled-components'
import Box from './Box'
import Tractor, { TRACTOR_WIDTH } from './graphics/Tractor'
import Cow from './graphics/Cow'
import { useBalloons } from './graphics/Balloons'
// The trees, on their own, so balloons can pass between them and the mountains, and so they can
// bend in the same wind as the balloons.
import BannerTrees, { desktopGrove, mobileGrove } from './graphics/BannerTrees'
import { useWind } from './graphics/wind'
import Biplane from './graphics/Biplane'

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

// The sky has to end above the bottom edge of the ground in front of it, or it shows through
// where that edge dips. The landscape's bottom is 6vw below 185px and the picture's height is a
// share of the width, so a share of the width sets where the sky ends in it.
// Desktop (from 52em, where the banners switch): the sky ends 62% down the picture, inside the green.
// Mobile: the picture is 19.4vw tall; its ground's bottom edge rises to 65% of that between the
// two slopes. 185px - 2.5vw ends the sky 56% down, just under the horizon at 48%.
const Sky = styled.div`
  position: relative;
  height: calc(185px - 2.5vw);
  @media (min-width: 52em) {
    height: 185px;
  }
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

// 185px tall whatever the sky's height, since the landscape is placed from its bottom.
const BannerWrapper = styled.div`
 position: absolute;
 top: 0;
 width: 100%;
 height: 185px;
 z-index: -1;
`
// The front of the banner, over the header: the balloons and the biplane, then the trees, the
// tractor and the cow.
// It lets clicks through to the logo and links underneath.
const BannerFront = styled(BannerWrapper)`
 z-index: 1;
 pointer-events: none;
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
  // The right-hand mountain's peak, the tallest, as a share of the picture's height. No balloon
  // flies with its top below it. On mobile that peak is just off the right edge.
  peak: number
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
const desktop: Drive = { horizon: 60.75, peak: 34.45, parked: 59, tractorWidth: 4.5, speed: 0.9 }
const mobile: Drive = { horizon: 48.05, peak: 13.6, parked: 70, tractorWidth: 8, speed: 2 }

const DrivingTractor = ({ drive }: { drive: Drive }) => (
  <Track $drive={drive}>
    {/* Its speed in its own units: the share of the width a second, times its units per share. */}
    <PastureTractor moving speed={drive.speed * TRACTOR_WIDTH / drive.tractorWidth} $drive={drive} />
  </Track>
)

type Pasture = {
  // Where it stands, as a share of the picture's width.
  left: number
  // The pasture's top edge, as a share of the picture's height.
  horizon: number
  // Its width, as a share of the picture's width, and the picture's width over its height.
  width: number
  aspect: number
}
// The drawing is 200 by 130. The horizon crosses it at 98, a little above its knees, so most
// of it stands against the sky and mountains.
const COW_HEIGHT = 130 / 200
const COW_MIDDLE = 98 / 130
// Where its hooves go, as a share of the picture's height, so the horizon crosses it at COW_MIDDLE.
const ground = ({ horizon, width, aspect }: Pasture) => horizon + width * COW_HEIGHT * aspect * (1 - COW_MIDDLE)

// A cow on the pasture, in front of the tractor's track.
const CowOnPasture = styled(Cow)<{ $at: Pasture }>`
  position: absolute;
  left: ${({ $at }) => $at.left}%;
  top: ${({ $at }) => ground($at)}%;
  width: ${({ $at }) => $at.width}%;
  transform: translateY(-100%);
`
// It may wander from just off the left edge to just off the right one. The drawing is 200 units
// wide, and it is `width` per cent of the picture, so a per cent of the picture is 200 / width units.
const COW_UNITS = 200
const PastureCow = ({ at }: { at: Pasture }) => {
  const perCent = COW_UNITS / at.width
  const range: [number, number] = [-(at.left * perCent) - COW_UNITS - 20, (100 - at.left) * perCent + 20]
  return <CowOnPasture $at={at} range={range} />
}

const desktopCow: Pasture = { left: 22, horizon: desktop.horizon, width: 3.5, aspect: 1317 / 209 }
const mobileCow: Pasture = { left: 15, horizon: mobile.horizon, width: 7, aspect: 376 / 73 }
// The cow's width in px on a 1317px desktop window, the picture's own size.
const FULL_COW = 1317 * desktopCow.width / 100

// Between the small and medium breakpoints the nav links sit beside the small logo, so the
// header is about 40px shorter; the extra height keeps the content clear of the hills.
// On desktop the landscape's bottom edge is 6vw below the sky's, so it comes down as the window
// widens. From 1317px wide (where 6vw + 21px is 100px) the space grows with it, keeping the
// content the same 23px clear of the ground however wide the window is.
// Back to front: the sky and its clouds, the hills and mountains, then the header, then the
// balloons, the trees, the tractor and the cow.
const Banner = () => {
  const wrapper = useRef<HTMLDivElement>(null)
  // The sky, for the balloons: from the top of the banner down to the horizon of whichever
  // landscape is showing, its right-hand mountain's peak, and where the name in the header starts. They fly in front of the
  // logo and links.
  const sky = () => {
    const top = wrapper.current?.getBoundingClientRect().top ?? 0
    const land = Array.from(wrapper.current?.querySelectorAll<HTMLImageElement>('img[data-horizon]') ?? [])
      .find(img => img.offsetParent)
    const box = land?.getBoundingClientRect()
    const at = (share?: string) => box ? box.top + box.height * Number(share) / 100 : top + 185
    const horizon = at(land?.dataset.horizon)
    const peak = at(land?.dataset.peak)
    const title = document.querySelector('nav h1')?.getBoundingClientRect().top ?? top
    // The cow's width now, against its width on a 1317px desktop window, where the balloons are
    // drawn full size. They shrink with the cow, but never grow past full size.
    const cow = box ? box.width * Number(land?.dataset.cow) / 100 : FULL_COW
    return { top: 0, bottom: horizon - top, peak: peak - top, title: title - top, scale: Math.min(1, cow / FULL_COW) }
  }
  const wind = useWind()
  const balloons = useBalloons(sky, wind)
  return (
    <Box height={['100px', '150px', 'max(100px, calc(6vw + 21px))']}>
      <BannerWrapper ref={wrapper}>
        <Sky />
        <Landscape display={['none', 'none', 'block']}>
          <img src={banner} alt="" data-horizon={desktop.horizon} data-peak={desktop.peak} data-cow={desktopCow.width} />
        </Landscape>
        <Landscape display={['block', 'block', 'none']}>
          <img src={mobileBanner} alt="" data-horizon={mobile.horizon} data-peak={mobile.peak} data-cow={mobileCow.width} />
        </Landscape>
      </BannerWrapper>
      <BannerFront>
        {balloons}
        <Biplane sky={sky} />
        <Landscape display={['none', 'none', 'block']}>
          <BannerTrees grove={desktopGrove} wind={wind} />
          <DrivingTractor drive={desktop} />
          <PastureCow at={desktopCow} />
        </Landscape>
        <Landscape display={['block', 'block', 'none']}>
          <BannerTrees grove={mobileGrove} wind={wind} />
          <DrivingTractor drive={mobile} />
          <PastureCow at={mobileCow} />
        </Landscape>
      </BannerFront>
    </Box>
  )
}

export default Banner
