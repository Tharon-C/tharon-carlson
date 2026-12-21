import React from 'react'
import github from '../images/github-icon.svg'
import Logo from './graphics/Logo'
import Flex from './Flex'
import Text from './Text'
import { Link } from 'gatsby'
import styled from 'styled-components'
import { space, layout } from 'styled-system'
import type { SpaceProps, LayoutProps } from 'styled-system'
import css from '@styled-system/css'
import { gutters } from '../theme'

const Identity = styled(Link)`
  display: flex;
  align-items: center;
  line-height: 1.2;
  color: black;
  &:visited {
    color: black;
  }
`
const Nav = styled.nav<SpaceProps>`
  width: 100%;
  ${space}
`;
const NavLink = styled(Link)<LayoutProps>`
  ${layout}
  display: inline-block;
  padding: 16px;
  height: 50px;
  color: black;
  ${({ theme }) => theme.textStyles.smallText}
  line-height: 18px;
  /* Pill shaped, like the article cards' buttons. */
  border-radius: 9999px;
  &:hover {
    background: rgba(0,0,0,.05);
  }
`;
const NavLinkList = styled(Flex)<LayoutProps>`
  width: 100%;
  ${layout}
`;

const GitHubLink = styled.a(css({
  textDecoration: 'none',
  width: '24px',
  margin: [2 , 2, 3],
}))

type Props = {
  isLanding?: boolean
}

const Header = ({ isLanding = false }: Props) => (
  <Nav px={gutters.normal} py={[0, 2]}>
    <Flex justifyContent="space-between">
    <Identity to='/'>
      <Logo mr={2} size={['50px', '50px', (isLanding ? '100px' : '75px')]} />
      <div>
        <Text as="h1" textStyle="pageTitle" fontSize={[ 3, 3, (isLanding ? 6 : 5)] }>
          Tharon Carlson
        </Text>
        <Text as="p" textStyle="smallText" lineHeight="heading" fontSize={[1, 1, (isLanding ? 3 : 2) ]}>
          Senior Engineer · Systems, Product &amp; Design
        </Text>
      </div>
    </Identity>
    <Flex alignItems='center'>
      <NavLinkList display={['none', 'block']}>
        <NavLink to='/blog'>
          Articles
        </NavLink>
        <NavLink to='/about'>
          About
        </NavLink>
      </NavLinkList>
      <div>
        <GitHubLink
          href="https://github.com/Tharon-C/tharon-carlson"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={github} alt="Github" />
        </GitHubLink>
      </div>
    </Flex>
    </Flex>
    <NavLinkList width="200px" mx="auto" mt="2" justifyContent="space-evenly" display={['flex', 'none']}>
      <NavLink to='/blog'>
        Articles
      </NavLink>
      <NavLink to='/about'>
        About
      </NavLink>
    </NavLinkList>
  </Nav>
)

export default Header
