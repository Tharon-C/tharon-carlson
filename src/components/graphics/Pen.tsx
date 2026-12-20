import React from 'react'

// A capped Pigma Micron, drawn from a photo: a warm grey barrel and cap, a chrome end and clip on
// the cap, a black plug in the back end, and the barrel's printing as blocks (the logo, MICRON with
// PIGMA above it in magenta, the magenta size, the small print, a magenta rule and the round seal).
// Lying flat with the cap to the left, 528 units long: 5.5 inches at 96 to the inch.
// The banner's flat style: plain fills, with 11% black for the shaded side.

const body = '#d3cdbd'
const cap = '#d9d3c4'
const chrome = '#bdbdbd'
const ink = '#212121'
const magenta = '#9b1b8f'

const Pen = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 -8 528 47" aria-hidden="true">
    {/* Black plug in the back end */}
    <rect x="500" y="3" width="28" height="30" rx="5" fill={ink} />
    {/* Barrel */}
    <rect x="146" y="0" width="362" height="36" rx="3" fill={body} />
    {/* Printing: the logo, PIGMA over MICRON, the size, the small print, the rule and the seal */}
    <rect x="168" y="7.5" width="21" height="21" fill={ink} />
    <circle cx="178.5" cy="18" r="6" fill="white" />
    {[198, 216, 234, 252, 270].map(x => (
      <rect key={x} x={x} y="6" width="7" height="3.5" fill={magenta} />
    ))}
    <rect x="196" y="13" width="96" height="12" rx="1.5" fill={ink} />
    <rect x="298" y="12" width="17" height="13" rx="1.5" fill={magenta} />
    <rect x="324" y="10.5" width="58" height="3" fill={ink} />
    <rect x="324" y="16.5" width="58" height="3" fill={ink} />
    <rect x="324" y="22.5" width="50" height="3" fill={ink} />
    <rect x="196" y="29" width="204" height="1.2" fill={magenta} />
    <circle cx="424" cy="18" r="9" fill="none" stroke={ink} strokeWidth="1.5" />
    <rect x="419" y="16" width="10" height="4" fill={ink} />
    {/* Cap, a touch wider than the barrel, with a ring where it meets it */}
    <rect x="10" y="-2.5" width="140" height="41" rx="4" fill={cap} />
    <rect x="146" y="-2.5" width="4" height="41" fill="black" fillOpacity="0.08" />
    {/* Chrome end of the cap */}
    <rect x="0" y="-1" width="18" height="38" rx="5" fill={chrome} />
    <rect x="2" y="4" width="14" height="6" rx="3" fill="white" fillOpacity="0.6" />
    {/* Shaded side of the whole pen */}
    <rect x="0" y="25.5" width="500" height="13" fill="black" fillOpacity="0.11" />
    {/* Chrome clip along the cap */}
    <rect x="14" y="-8" width="124" height="7" rx="2.5" fill={chrome} />
    <rect x="14" y="-8" width="124" height="2.5" rx="1.2" fill="white" fillOpacity="0.5" />
    <rect x="131" y="-8" width="9" height="10" rx="2.5" fill={chrome} />
  </svg>
)

export default Pen
