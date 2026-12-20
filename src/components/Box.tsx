import styled from 'styled-components'
import { space, layout, color, border } from 'styled-system'
import type { SpaceProps, LayoutProps, ColorProps, BorderProps } from 'styled-system'

export type BoxProps = SpaceProps & LayoutProps & ColorProps & BorderProps

export default styled.div<BoxProps>`
  ${space}
  ${layout}
  ${color}
  ${border}
`
