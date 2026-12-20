import React from 'react'
import styled, { ThemeProvider, createGlobalStyle } from 'styled-components'
import { color } from 'styled-system'
import type { ColorProps } from 'styled-system'
import Header from '../components/Header'
import theme, { textStyles } from '../theme'
import '@fontsource-variable/inter'

const GlobalStyle = createGlobalStyle<{ pageBg: string }>`
  /* The page's own background, so it fills the notch, the home bar and overscroll on an iPhone.
     Only on html: a background on body would paint over the Banner, which sits at z-index -1. */
  html {
    background-color: ${({ pageBg }) => pageBg};
  }
  body {
    * {
      box-sizing: border-box;
    }
    margin: 0;
    line-height: 1;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  /* Resets with no specificity, so any other style overrides them. Kept at the top level:
     nested under body, a selector that starts with a colon would attach to body itself. */
  :where(img) {
    width: 100%;
  }
  :where(h1, h2, h3, h4, h5, h6, p) {
    font-size: 1em;
    margin-block-start: 0;
    margin-block-end: 0;
    margin-inline-start: 0;
    margin-inline-end: 0;
  }
  :where(a) {
    text-decoration: none;
    display: inline-block;
  }
  body, button, input, textarea {
    font-family: ${({ theme }) => theme.fonts.body};
  }
  /* Markdown in posts and on the About page. :where() makes these as weak as a single element,
     so a Text component (PageTitle, MetaText, ...) inside .Content keeps its own style. */
  :where(.Content) {
    ${textStyles.text}
    /* Links in posts: primary color, with a light orange bottom border as the underline.
       Inline, so a link that wraps keeps its border on every line. */
    a {
      display: inline;
      color: ${({ theme }) => theme.colors.primary};
      border-bottom: 5px solid ${({ theme }) => theme.colors.primaryPale};
      transition: border-color 0.15s ease-in-out;
    }
    a:visited {
      color: ${({ theme }) => theme.colors.primaryDark};
    }
    a:hover,
    a:focus-visible {
      border-bottom-color: ${({ theme }) => theme.colors.primary};
    }
    a:focus-visible {
      outline: 2px solid ${({ theme }) => theme.colors.primary};
      outline-offset: 2px;
      border-radius: 2px;
    }
    p {
      ${textStyles.text}
      margin-bottom: 32px;
      max-width: 600px;
    }
    h1 {
      ${textStyles.pageTitle}
      margin-bottom: 24px;
      max-width: 700px;
    }
    h2 {
      ${textStyles.sectionTitle}
      margin-bottom: 24px;
      max-width: 700px;
    }
    h3 {
      ${textStyles.sectionSubtitle}
      margin-bottom: 16px;
      max-width: 700px;
    }
    strong, b {
      font-weight: ${textStyles.boldText.fontWeight};
    }

    /* Lists read like paragraphs: same size, width, and spacing. */
    ul, ol {
      ${textStyles.text}
      max-width: 600px;
      margin: 0 0 32px;
      padding-left: 24px;
    }
    li + li,
    li > ul,
    li > ol {
      margin-top: 8px;
    }
    li > ul,
    li > ol {
      margin-bottom: 0;
      font-size: inherit;
    }

    /* Images keep their own size, up to the text column. */
    img {
      display: block;
      width: auto;
      max-width: 100%;
      height: auto;
      margin-bottom: 32px;
    }

    code {
      ${textStyles.code}
      background: ${({ theme }) => theme.colors.grey1};
      border-radius: 4px;
      padding: 0.15em 0.35em;
    }
    pre {
      max-width: 600px;
      overflow-x: auto;
      background: ${({ theme }) => theme.colors.grey1};
      border-radius: 8px;
      padding: 16px 20px;
      margin: 0 0 32px;
      line-height: 1.5;
    }
    pre code {
      background: none;
      padding: 0;
      font-size: 15px;
    }

    /* Obsidian callouts come through as a blockquote with a bold title. */
    blockquote {
      max-width: 600px;
      margin: 0 0 32px;
      padding: 16px 20px;
      border-left: 4px solid ${({ theme }) => theme.colors.primaryPale};
      background: ${({ theme }) => theme.colors.grey1};
      border-radius: 0 8px 8px 0;
    }
    blockquote p {
      margin-bottom: 12px;
    }
    blockquote > :last-child {
      margin-bottom: 0;
    }

    mark {
      background: ${({ theme }) => theme.colors.primaryPale};
      padding: 0 0.15em;
    }

    table {
      ${textStyles.smallText}
      border-collapse: collapse;
      margin-bottom: 32px;
    }
    th {
      font-weight: ${textStyles.boldText.fontWeight};
    }
    th, td {
      border-bottom: 1px solid ${({ theme }) => theme.colors.grey3};
      padding: 8px 16px 8px 0;
      text-align: left;
    }
  }
`
const Wrapper = styled.div<ColorProps>`
  min-height: 100vh;
  /* Clear of the notch, the rounded corners and the home bar (viewport-fit=cover in html.js). */
  padding-top: env(safe-area-inset-top);
  padding-right: env(safe-area-inset-right);
  padding-bottom: env(safe-area-inset-bottom);
  padding-left: env(safe-area-inset-left);
  ${color}
`

type Props = {
  children?: React.ReactNode
  // The landing page: sky background and a larger header.
  isLanding?: boolean
}

const TemplateWrapper = ({ children, isLanding = false }: Props) => {
  return (
    <ThemeProvider theme={theme}>
      <Wrapper bg={isLanding ? 'sky.day' : undefined}>
        <GlobalStyle pageBg={isLanding ? theme.colors.sky.day : 'white'}/>
        <Header isLanding={isLanding}/>
        <div>{children}</div>
      </Wrapper>
    </ThemeProvider>
  )
}

export default TemplateWrapper
