import React from 'react'
import styled, { ThemeProvider, createGlobalStyle } from 'styled-components'
import { color } from 'styled-system'
import type { ColorProps } from 'styled-system'
import Header from '../components/Header'
import theme from '../theme'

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
    img {
      width: 100%;
    }
    h1, h2, h3, h4, h5, h6, h7, h8, p {
      font-size: 1em;
      margin-block-start: 0;
      margin-block-end: 0;
      margin-inline-start: 0;
      margin-inline-end: 0;
    }
    a {
      text-decoration: none;
      display: inline-block;
    }
  }
  body, button, input, textarea {
    font-family: BlinkMacSystemFont,-apple-system,Segoe UI,Roboto,Oxygen,Ubuntu,Cantarell,Fira Sans,Droid Sans,Helvetica Neue,Helvetica,Arial,sans-serif;
  }
  .Content {
    line-height: 1.7;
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
      font-size: 18px;
      margin-bottom: 32px;
      max-width: 600px;
    }
    h1 {
      font-size: 32px;
      margin-bottom: 24px;
      max-width: 700px;
    }

    h2 {
      font-size: 24px;
      margin-bottom: 24px;
      max-width: 700px;
    }

    h3 {
      font-size: 18px;
      margin-bottom: 24px;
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
