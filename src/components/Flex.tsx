import styled from 'styled-components'
import { flexbox, layout, space } from 'styled-system'
import type { FlexboxProps, LayoutProps, SpaceProps } from 'styled-system'

export type FlexProps = FlexboxProps & LayoutProps & SpaceProps & {
  // Centers the box horizontally with auto margins.
  center?: boolean
}

const Flex = styled.div<FlexProps>`
  ${({center}) => center && `
    margin-right: auto;
    margin-left: auto;
  `}
  ${flexbox}
  ${layout}
  ${space}
`
Flex.defaultProps = { display: 'flex' }
export default Flex
