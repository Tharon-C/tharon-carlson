import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { graphql } from 'gatsby'
import Main from '../../components/Main'
import Layout from '../../components/Layout'
import Banner from '../../components/Banner'
import ArticleCard from '../../components/ArticleCard'
import styled from 'styled-components'
import css from '@styled-system/css'
import { gutter } from '../../theme'

// The articles, left-aligned in two columns (one on phones), spaced by the gutter.
const ArticleGrid = styled.div(css({
  display: 'grid',
  gridTemplateColumns: ['1fr', '1fr 1fr'],
  gap: gutter,
  alignItems: 'start',
}))

const BlogIndex = ({ data }: PageProps<Queries.BlogIndexQuery>) => {
  return (
    <Layout>
      <Banner />
      <Main>
        <ArticleGrid>
          {data.allMdx.nodes.map((node) =>
            <ArticleCard key={node.id} post={node} />
          )}
        </ArticleGrid>
      </Main>
    </Layout>
  )
}

export const query = graphql`
  query BlogIndex {
    allMdx(
      sort: {frontmatter: {date: DESC}}
      filter: {frontmatter: {templateKey: {eq: "blog-post"}}}
    ) {
      nodes {
        id
        excerpt
        frontmatter {
          date(formatString: "MMMM D, YYYY")
          description
          title
          slug
        }
      }
    }
  }
`
export default BlogIndex

export const Head: HeadFC = () => <title>Articles</title>
