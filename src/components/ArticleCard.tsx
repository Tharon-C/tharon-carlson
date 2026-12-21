import React from 'react'
import { Link } from 'gatsby'
import Button from './Button'
import styled from 'styled-components'
import { layout, space } from 'styled-system'
import type { LayoutProps, SpaceProps } from 'styled-system'
import { SectionTitle, PageSubtitle, MetaText, BodyText } from './Text'

// One article in the Articles grid; the grid sets its width and the gutter around it.
const Card = styled.div<LayoutProps & SpaceProps>`
  ${layout}
  ${space}
`

export type ArticleCardPost = {
  excerpt?: string | null
  frontmatter?: {
    title?: string | null
    description?: string | null
    date?: string | null
    slug?: string | null
  } | null
}

type Props = {
  post: ArticleCardPost
}

const ArticleCard = ({ post }: Props) => {
  const to = `/blog/${post.frontmatter?.slug}`
  return (
    <Card as="article">
      <header>
        <Link to={to}>
          <SectionTitle mb={1} color="black">
            {post.frontmatter?.title}
          </SectionTitle>
        </Link>
        {post.frontmatter?.description && (
          <PageSubtitle mb={2}>
            {post.frontmatter.description}
          </PageSubtitle>
        )}
        <MetaText mb={3}>
          {post.frontmatter?.date}
        </MetaText>
      </header>
      <BodyText mb={3}>
        {post.excerpt}
      </BodyText>
      <Button to={to}>
        Keep Reading →
      </Button>
    </Card>
  )
}

export default ArticleCard
