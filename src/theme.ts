import colorUtil from "color"

const primary = "#ed6141" // Orange
const secondary = "#b499d1" // Purple
const tertiary = "#aee28f" // Green
export const colors = {
  primary,
  primaryDark: colorUtil(primary)
    .darken(0.2)
    .hex(),
  primaryLight: colorUtil(primary)
    .lighten(0.2)
    .hex(),
  // A very light orange, for link underlines.
  primaryPale: colorUtil(primary)
    .mix(colorUtil("white"), 0.8)
    .hex(),
  secondary, //purple
  secondary2: colorUtil(secondary)
    .darken(0.2)
    .hex(),
  secondary3: colorUtil(secondary)
    .lighten(0.5)
    .hex(),
  tertiary, // Green
  tertiary2: colorUtil(tertiary)
    .darken(0.2)
    .hex(),
  tertiary3: colorUtil(tertiary)
    .lighten(0.5)
    .hex(),
  danger: "#D0001B",
  alert: "#FFBE00",
  success: "#56A100",
  white: "#FAFAFA",
  black: "#171717",
  grey1: "#f5f5f5",
  grey2: "#eeeeee",
  grey3: "#e0e0e0",
  grey4: "#bdbdbd",
  grey5: "#9e9e9e",
  grey6: "#757575",
  grey7: "#616161",
  grey8: "#424242",
  grey9: "#212121",
  sky: {
    day: "#d1f2fe"
  }
};

export const baseUnit = 4;
export const space = [
  baseUnit,
  baseUnit * 2,
  baseUnit * 4,
  baseUnit * 8,
  baseUnit * 16,
  baseUnit * 32
]

// Gutters: the space between columns and between the page's content and its edges.
// normal: the page's edges and most columns. 16px on phones (below 40em), 32px from tablets up.
// wide: columns that need more air between them, like the article cards. 32px on phones, 64px
// from tablets up.
export const gutters = {
  normal: ['16px', '16px', '32px'],
  wide: ['32px', '32px', '64px'],
}

export const radii = [
  2,
  6,
  16,
  9000
]

export const strokeWidth = [
  1,
  3,
  5
]

// ---------- Typography ----------
// Inter, self-hosted from @fontsource-variable/inter (imported in Layout).

export const fonts = {
  body: '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  heading: '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
}

// styled-system's default scale, which fontSize={n} props on the site already use.
export const fontSizes = [12, 14, 16, 20, 24, 32, 48, 64, 72]

export const fontWeights = {
  regular: 400,
  medium: 500,
  semibold: 600,
}

export const lineHeights = {
  tight: 1.25,
  heading: 1.35,
  body: 1.7,
}

// The type stack. Every piece of text on the site uses one of these, through the Text
// components (PageTitle, SectionTitle, ...) or the .Content styles for markdown.
export const textStyles = {
  // A page or post title.
  pageTitle: {
    fontFamily: fonts.heading,
    fontSize: '32px',
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.tight,
    letterSpacing: '-0.01em',
  },
  // The line under a page title.
  pageSubtitle: {
    fontFamily: fonts.heading,
    fontSize: '20px',
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.heading,
    color: colors.grey8,
  },
  // A section heading in a post (markdown ##), and an article's title in a list.
  sectionTitle: {
    fontFamily: fonts.heading,
    fontSize: '24px',
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.heading,
    letterSpacing: '-0.005em',
  },
  // A sub-section heading (markdown ###).
  sectionSubtitle: {
    fontFamily: fonts.heading,
    fontSize: '20px',
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.heading,
  },
  // Body copy.
  text: {
    fontFamily: fonts.body,
    fontSize: '18px',
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.body,
  },
  // Emphasis inside body copy (markdown **bold**).
  boldText: {
    fontFamily: fonts.body,
    fontSize: '18px',
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.body,
  },
  // Secondary text: navigation, labels, captions.
  smallText: {
    fontFamily: fonts.body,
    fontSize: '16px',
    fontWeight: fontWeights.regular,
    lineHeight: 1.5,
  },
  // Dates and other details about a post.
  metaText: {
    fontFamily: fonts.body,
    fontSize: '16px',
    fontWeight: fontWeights.regular,
    lineHeight: 1.5,
    color: colors.grey7,
  },
  code: {
    fontFamily: fonts.mono,
    fontSize: '0.875em',
  },
}

export type TextStyle = keyof typeof textStyles

export const breakPoints = {
  small: 480,
  medium: 760,
  large: 1200
}

export const base = {
  baseUnit,
  space,
  gutters,
  colors,
  radii,
  strokeWidth,
  fonts,
  fontSizes,
  fontWeights,
  lineHeights,
  textStyles,
  breakPoints
}

export type Theme = typeof base

export default base

