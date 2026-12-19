import React from 'react'
import { layout } from 'styled-system'
import type { LayoutProps } from 'styled-system'
import banner from '../images/banner.svg'
import mobileBanner from '../images/mobile-banner.svg'
import styled from 'styled-components'
import Box from './Box'

const BannerWrapper = styled.div`
 position: absolute;
 top: 0;
 width: 100%;
 z-index: -1;
`
const LandscapeStyle = styled.img<LayoutProps>`
  ${layout}
  position: absolute;
  bottom: -6vw;
  width: 100%;
`

const Banner = () => (
  <Box height={[ '100px', '150px', '200px']}>
    <BannerWrapper>
      <Box bg="sky.day" height="185px" width="100%"/>
      <LandscapeStyle display={['none', 'none', 'block']} src={banner} alt="" />
      <LandscapeStyle display={['block', 'block', 'none']} src={mobileBanner} alt="" />
    </BannerWrapper>
  </Box>
)

export default Banner
