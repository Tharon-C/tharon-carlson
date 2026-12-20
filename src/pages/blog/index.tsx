import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { graphql } from 'gatsby'
import Main from '../../components/Main'
import Layout from '../../components/Layout'
import Banner from '../../components/Banner'
import ArticleCard from '../../components/ArticleCard'
import Flex from '../../components/Flex'

const BlogIndex = ({ data }: PageProps<Queries.BlogIndexQuery>) => {
  return (
    <Layout>
      <Banner />
      <Main>
        <Flex justifyContent="center" flexWrap="wrap">
          {data.allMdx.nodes.map((node) =>
            <ArticleCard key={node.id} post={node} />
          )}
        </Flex>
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
