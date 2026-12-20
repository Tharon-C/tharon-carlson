import React from 'react'
import styled from 'styled-components'
import Text from './Text'

// A post's title, subtitle and date, from its frontmatter. The headings sit close together, spaced
// only by their line height, and the gap before the post's body is the header's own margin.

const Header = styled.header`
  margin-bottom: 32px;
  /* Doubled to win over the .Content heading and paragraph margins. */
  && h1,
  && h2,
  && p {
    margin-bottom: 0;
  }
  && p {
    margin-top: 12px;
  }
`

type Props = {
  title?: string | null
  subtitle?: string | null
  date?: string | null
}

const ArticleHeader = ({ title, subtitle, date }: Props) => (
  <Header>
    <Text as="h1">{title}</Text>
    {subtitle && <Text as="h2">{subtitle}</Text>}
    {date && <Text>{date}</Text>}
  </Header>
)

export default ArticleHeader
