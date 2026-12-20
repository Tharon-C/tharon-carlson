import React from 'react'
import styled from 'styled-components'
import { space, typography, color, textStyle } from 'styled-system'
import type { SpaceProps, TypographyProps, ColorProps, TextStyleProps } from 'styled-system'
import type { TextStyle } from '../theme'

export type TextProps = SpaceProps & TypographyProps & ColorProps & TextStyleProps & {
  textStyle?: TextStyle
}

// Any text. Give it a textStyle from the theme's type stack; the other props adjust it.
const Text = styled.p<TextProps>`
  ${textStyle}
  ${typography}
  ${color}
  ${space}
`

type Props = Omit<React.ComponentProps<typeof Text>, 'textStyle'>

// The type stack as components, each with the element it usually is.
export const PageTitle = (props: Props) => <Text as="h1" textStyle="pageTitle" {...props} />
export const PageSubtitle = (props: Props) => <Text as="p" textStyle="pageSubtitle" {...props} />
export const SectionTitle = (props: Props) => <Text as="h2" textStyle="sectionTitle" {...props} />
export const SectionSubtitle = (props: Props) => <Text as="h3" textStyle="sectionSubtitle" {...props} />
export const BodyText = (props: Props) => <Text as="p" textStyle="text" {...props} />
export const BoldText = (props: Props) => <Text as="strong" textStyle="boldText" {...props} />
export const SmallText = (props: Props) => <Text as="p" textStyle="smallText" {...props} />
export const MetaText = (props: Props) => <Text as="p" textStyle="metaText" {...props} />

export default Text
