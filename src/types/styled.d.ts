import "styled-components"
import type { Theme } from "../theme"

// Gives `theme` in styled components the site theme's type.
declare module "styled-components" {
  export interface DefaultTheme extends Theme {}
}
