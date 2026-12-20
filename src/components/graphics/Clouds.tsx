import React from 'react';
import styled, { keyframes } from 'styled-components';
import clouds from '../../images/Clouds.svg';

const Wrapper = styled.div({
    overflow: 'hidden',
    width: '100%'
});

// The picture is twice the wrapper's width and repeats every half of it, so sliding it right by
// half its own width brings it back to where it started, and the loop has no seam. Percentages are
// of the picture itself, so it stays seamless at any width, with nothing to measure.
const drift = keyframes`
  from { transform: translateX(-50%); }
  to { transform: translateX(0); }
`

const CloudImg = styled.img`
  display: block;
  width: 200%;
  max-width: none;
  animation: ${drift} 50s linear infinite;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const Overlay = styled.div`
  background: linear-gradient(to right, rgba(209,242,254,1) 0%,rgba(209,242,254,0) 20%,rgba(209,242,254,0) 85%,rgba(209,242,254,1) 100%);
  position: absolute;
  height: 100%;
  width: 100%;
  top: 0;
  bottom: 0;
`;

type Props = {
  className?: string
}

const Clouds = (props: Props) => (
  <Wrapper {...props}>
    <CloudImg src={clouds} alt="" />
    <Overlay />
  </Wrapper>
)

export default Clouds
