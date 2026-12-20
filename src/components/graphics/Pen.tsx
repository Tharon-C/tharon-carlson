import React from 'react'

// A black fineliner, the kind with a needle-point metal tip, lying flat with its point to the right.
// 528 units long: 5.5 inches at 96 to the inch. The banner's flat style: plain fills, with 11% black
// for the shaded side and a faint white for the lit one.

const black = '#212121'
const section = '#2f2f2f'
const steel = '#bdbdbd'

const Pen = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 -4 528 30" aria-hidden="true">
    {/* Barrel, with its end plug and a printed label */}
    <rect x="0" y="0" width="366" height="24" rx="5" fill={black} />
    <rect x="0" y="2" width="12" height="20" rx="3" fill="#424242" />
    <rect x="70" y="9.5" width="96" height="5" rx="1" fill="#FAFAFA" fillOpacity="0.8" />
    <rect x="176" y="10.5" width="40" height="3" rx="1" fill="#FAFAFA" fillOpacity="0.5" />
    <rect x="0" y="2" width="366" height="4" fill="white" fillOpacity="0.1" />
    <rect x="0" y="16" width="366" height="8" fill="black" fillOpacity="0.11" />
    {/* Ring where the barrel meets the front section */}
    <rect x="362" y="0.5" width="6" height="23" fill="#616161" />
    {/* Front section, tapering to the cone */}
    <path d="M368 1 L446 6.5 V17.5 L368 23 Z" fill={section} />
    <path d="M368 16 L446 14.5 V17.5 L368 23 Z" fill="black" fillOpacity="0.11" />
    <path d="M446 6.5 L474 10 V14 L446 17.5 Z" fill={black} />
    {/* Long metal sleeve and the fine nib */}
    <rect x="474" y="10.5" width="46" height="3" fill={steel} />
    <rect x="474" y="12" width="46" height="1.5" fill="black" fillOpacity="0.11" />
    <rect x="520" y="11.2" width="8" height="1.6" rx="0.8" fill="#9e9e9e" />
  </svg>
)

export default Pen
