import React from 'react'
import styled from 'styled-components'
import { size, space } from 'styled-system'
import type { SizeProps, SpaceProps } from 'styled-system'
import LogoBlue from "../../images/logo-blue.svg"

// size sets width and height together. (The img's own width/height attributes clash with
// styled-system's responsive versions, so the full layout props aren't offered.)
type LogoProps = SizeProps & SpaceProps

const LogoImg = styled.img<LogoProps>`
  ${size}
  ${space}
`

const Logo = (props: LogoProps) => (
  <LogoImg {...props} alt="Tharon Carlson" src={LogoBlue} />
)

export default Logo
