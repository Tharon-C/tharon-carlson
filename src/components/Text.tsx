import styled from 'styled-components'
import { space, typography, color } from 'styled-system'
import type { SpaceProps, TypographyProps, ColorProps } from 'styled-system'

export type TextProps = SpaceProps & TypographyProps & ColorProps

const Text = styled.p<TextProps>`
  ${typography}
  ${color}
  ${space}
`
export const P = styled(Text)`
  line-height: 1.7;
`

export default Text
