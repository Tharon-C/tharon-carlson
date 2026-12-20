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
  <svg className={className} viewBox="0 -6 528 34" aria-hidden="true">
    {/* Black plug in the back end */}
    <rect x="500" y="2" width="28" height="20" rx="4" fill={ink} />
    {/* Barrel */}
    <rect x="146" y="0" width="362" height="24" rx="2" fill={body} />
    {/* Printing: the logo, PIGMA over MICRON, the size, the small print, the rule and the seal */}
    <rect x="168" y="5" width="15" height="14" fill={ink} />
    <circle cx="175.5" cy="12" r="4" fill="white" />
    {[192, 208, 224, 240, 256].map(x => (
      <rect key={x} x={x} y="4.5" width="5" height="2.5" fill={magenta} />
    ))}
    <rect x="188" y="9" width="88" height="8" rx="1" fill={ink} />
    <rect x="281" y="8" width="13" height="9" rx="1" fill={magenta} />
    <rect x="302" y="7" width="54" height="2" fill={ink} />
    <rect x="302" y="11" width="54" height="2" fill={ink} />
    <rect x="302" y="15" width="48" height="2" fill={ink} />
    <rect x="188" y="19.5" width="210" height="1" fill={magenta} />
    <circle cx="418" cy="12" r="6.5" fill="none" stroke={ink} strokeWidth="1.2" />
    <rect x="414.5" y="10.5" width="7" height="3" fill={ink} />
    {/* Cap, a touch wider than the barrel, with a ring where it meets it */}
    <rect x="10" y="-1.5" width="140" height="27" rx="3" fill={cap} />
    <rect x="146" y="-1.5" width="4" height="27" fill="black" fillOpacity="0.08" />
    {/* Chrome end of the cap */}
    <rect x="0" y="-0.5" width="18" height="25" rx="4" fill={chrome} />
    <rect x="2" y="3" width="14" height="4" rx="2" fill="white" fillOpacity="0.6" />
    {/* Shaded side of the whole pen */}
    <rect x="0" y="17" width="500" height="8.5" fill="black" fillOpacity="0.11" />
    {/* Chrome clip along the cap */}
    <rect x="14" y="-6" width="124" height="6" rx="2" fill={chrome} />
    <rect x="14" y="-6" width="124" height="2" rx="1" fill="white" fillOpacity="0.5" />
    <rect x="132" y="-6" width="8" height="8" rx="2" fill={chrome} />
  </svg>
)

export default Pen
