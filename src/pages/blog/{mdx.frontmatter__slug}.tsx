import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { graphql } from 'gatsby'
import Text from '../../components/Text'
import Main from '../../components/Main'
import Layout from '../../components/Layout'
import Banner from '../../components/Banner'
import Seo from "../../components/Seo"
import MarginSupplies from '../../components/MarginSupplies'

const BlogPost = ({ data, children }: PageProps<Queries.BlogPostQuery>) => {
  const frontmatter = data.mdx?.frontmatter
  return (
    <Layout>
      <Banner />
      <Main className="Content">
        <MarginSupplies />
        <Text as="h1">{frontmatter?.title}</Text>
        <Text as="h2">{frontmatter?.description}</Text>
        <Text>{frontmatter?.date}</Text>
        {children}
      </Main>
    </Layout>
  )
}

export const query = graphql`
  query BlogPost($id: String) {
    mdx(id: {eq: $id}) {
      frontmatter {
        title
        date(formatString: "MMMM D, YYYY")
        description
      }
    }
  }
`

export default BlogPost

export const Head: HeadFC<Queries.BlogPostQuery> = ({ data }) => (
  <Seo title={data.mdx?.frontmatter?.title} />
)
