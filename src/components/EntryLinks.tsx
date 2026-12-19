import React from 'react'
import Button from './Button'
import styled from 'styled-components'

const NavWrapper = styled.nav`
  min-width: 400px;
  display: flex;
  justify-content: space-around;
`

type Props = {
  style?: React.CSSProperties
}

const EntryLinks = ({ style }: Props) => {
  return (
    <NavWrapper style={style}>
      <Button $large to="/about">
        Enter Site
      </Button>
    </NavWrapper>
  )
}

export default EntryLinks
