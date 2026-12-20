import styled from 'styled-components'
import css from '@styled-system/css'
import { gutter } from '../theme'

const Main = styled.div(css({
  position: 'relative',
  margin: 'auto',
  maxWidth: 980,
  py: [2, 2, 4],
  px: gutter,
}))

export default Main
