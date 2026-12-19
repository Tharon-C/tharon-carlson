import React from 'react'
import { Link } from 'gatsby'
import Button from './Button'
import styled from 'styled-components'
import { layout, space } from 'styled-system'
import type { LayoutProps, SpaceProps } from 'styled-system'
import Text, { P } from './Text'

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
          <Text fontSize={5} mb={1} color="black">
            {post.frontmatter?.title}
          </Text>
        </Link>
        <Text fontSize={3} mb={3}>
          {post.frontmatter?.date}
        </Text>
      </header>
      <P mb={3}>
        {post.excerpt}
      </P>
      <Button to={to}>
        Keep Reading →
      </Button>
    </Card>
  )
}

export default ArticleCard
