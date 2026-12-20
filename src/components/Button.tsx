import styled from 'styled-components'
import { Link } from 'gatsby'

type ButtonProps = {
  // Transient ($) so it styles the button without reaching the <a> as an attribute.
  $large?: boolean
}

const Button = styled(Link)<ButtonProps>`
  background: ${({theme}) => theme.colors.primary};
  color: ${({theme}) => theme.colors.white};
  border-radius: 9999px;
  ${({ theme }) => theme.textStyles.smallText}
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  font-size: ${({$large}) => $large ? '24px': '16px'};
  line-height: 1.25;
  padding: 10px 20px;
  text-decoration: none;
  display: inline-block;
  &:hover {
    color: ${({theme}) => theme.colors.white};
  }
`
export default Button
