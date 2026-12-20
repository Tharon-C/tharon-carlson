import React from 'react'

// A capped Pigma Micron, drawn from a photo and seen from above: a plain warm grey barrel and cap,
// a chrome end on the cap with its clip down the middle, and a black plug in the back end.
// Lying flat with the cap to the left, 528 units long: 5.5 inches at 96 to the inch.
// The banner's flat style: plain fills, with 11% black for the shaded side.

const body = '#d3cdbd'
const cap = '#d9d3c4'
const chrome = '#bdbdbd'
const ink = '#212121'

const Pen = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 -2 528 36" aria-hidden="true">
    {/* Black plug in the back end */}
    <rect x="500" y="3" width="28" height="26" rx="4" fill={ink} />
    {/* Barrel, with its shaded side */}
    <rect x="146" y="0" width="362" height="32" rx="3" fill={body} />
    <path d="M146 21 H508 V29 Q508 32 505 32 H146 Z" fill="black" fillOpacity="0.11" />
    {/* Cap, a touch wider than the barrel, with a ring where it meets it, and its shaded side */}
    <rect x="18" y="-2" width="132" height="36" fill={cap} />
    <rect x="146" y="-2" width="4" height="36" fill="black" fillOpacity="0.08" />
    {/* Chrome end of the cap, the cap's full width, butted against its end */}
    <rect x="0" y="-2" width="18" height="36" fill={chrome} />
    <rect x="0" y="2" width="18" height="5" fill="white" fillOpacity="0.6" />
    <rect x="0" y="22" width="150" height="12" fill="black" fillOpacity="0.11" />
    {/* Chrome clip, seen from above, running down the middle of the cap */}
    <rect x="16" y="12.5" width="124" height="10" rx="5" fill="black" fillOpacity="0.12" />
    <rect x="14" y="11" width="124" height="10" rx="5" fill={chrome} />
    <rect x="18" y="12.5" width="116" height="2.5" rx="1.25" fill="white" fillOpacity="0.55" />
  </svg>
)

export default Pen
