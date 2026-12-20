import React from 'react'
import styled from 'styled-components'
import { PageTitle, PageSubtitle, MetaText } from './Text'

// A post's title, subtitle and date, from its frontmatter. The title and subtitle sit close
// together, spaced only by their line height, and the gap before the post's body is the
// header's own margin.

const Header = styled.header`
  margin-bottom: 32px;
  max-width: 700px;
`

type Props = {
  title?: string | null
  subtitle?: string | null
  date?: string | null
}

const ArticleHeader = ({ title, subtitle, date }: Props) => (
  <Header>
    <PageTitle mb="4px">{title}</PageTitle>
    {subtitle && <PageSubtitle>{subtitle}</PageSubtitle>}
    {date && <MetaText mt="12px">{date}</MetaText>}
  </Header>
)

export default ArticleHeader
