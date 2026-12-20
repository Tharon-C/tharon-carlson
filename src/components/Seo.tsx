import * as React from 'react'
import { graphql, useStaticQuery } from 'gatsby'

type Props = {
  title?: string | null
}

const Seo = ({ title }: Props) => {
  const data = useStaticQuery<Queries.SeoQuery>(graphql`
    query Seo {
      site {
        siteMetadata {
          title
        }
      }
    }
  `)

  return (
    <title>{title} | {data.site?.siteMetadata?.title}</title>
  )
}

export default Seo
