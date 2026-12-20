import React from 'react'
import { Link } from 'gatsby'
import Button from './Button'
import styled from 'styled-components'
import { layout, space } from 'styled-system'
import type { LayoutProps, SpaceProps } from 'styled-system'
import { SectionTitle, MetaText, BodyText } from './Text'

const Card = styled.div<LayoutProps & SpaceProps>`
  max-width: 400px;
  ${layout}
  ${space}
`

export type ArticleCardPost = {
  excerpt?: string | null
  frontmatter?: {
    title?: string | null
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
    <Card p={[1, 1, 2]} mb="3" as="article">
      <header>
        <Link to={to}>
          <SectionTitle mb={1} color="black">
            {post.frontmatter?.title}
          </SectionTitle>
        </Link>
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
