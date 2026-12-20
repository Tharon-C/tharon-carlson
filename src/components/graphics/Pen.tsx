import React from 'react'

// A fineliner in the style of a Pigma Micron: a beige barrel with black lettering, the black cap
// posted on the back end, and a beige front that tapers to a long needle-point metal tip.
// Lying flat with its point to the right, 528 units long: 5.5 inches at 96 to the inch.
// The banner's flat style: plain fills, with 11% black for the shaded side.

const beige = '#e6d8b8'
const black = '#212121'
const steel = '#bdbdbd'

const Pen = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 -5 528 31" aria-hidden="true">
    {/* Barrel */}
    <rect x="96" y="0" width="312" height="24" rx="3" fill={beige} />
    {/* Lettering along the barrel, as blocks */}
    <rect x="168" y="9.5" width="58" height="5" rx="1" fill={black} fillOpacity="0.85" />
    <rect x="234" y="9.5" width="82" height="5" rx="1" fill={black} fillOpacity="0.85" />
    <rect x="326" y="9.5" width="18" height="5" rx="1" fill={black} fillOpacity="0.85" />
    {/* Front, tapering to the tip */}
    <path d="M408 0 L474 8 V16 L408 24 Z" fill={beige} />
    <path d="M96 16 H408 L474 14 V16 L408 24 H96 Z" fill="black" fillOpacity="0.11" />
    {/* Long metal sleeve and the fine nib */}
    <rect x="474" y="10.5" width="46" height="3" fill={steel} />
    <rect x="474" y="12" width="46" height="1.5" fill="black" fillOpacity="0.11" />
    <rect x="520" y="11.2" width="8" height="1.6" rx="0.8" fill="#9e9e9e" />
    {/* The cap, posted on the back end, with its clip */}
    <rect x="0" y="-1" width="112" height="26" rx="5" fill={black} />
    <rect x="0" y="17" width="112" height="8" fill="white" fillOpacity="0.06" />
    <rect x="14" y="-5" width="88" height="6" rx="3" fill="#424242" />
  </svg>
)

export default Pen
