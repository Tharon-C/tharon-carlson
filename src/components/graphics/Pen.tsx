import React from 'react'

// A purple ballpoint pen, lying flat with its point to the right. 528 units long: 5.5 inches at 96 to the inch.
// The banner's flat style: plain fills, with 11% black for the shaded side.

const Pen = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 -4 528 30" aria-hidden="true">
    {/* Barrel, with its end cap */}
    <rect x="0" y="0" width="420" height="24" rx="11" fill="#b499d1" />
    <rect x="0" y="0" width="22" height="24" rx="8" fill="#424242" />
    <rect x="0" y="15" width="420" height="9" fill="black" fillOpacity="0.11" />
    {/* Clip, riding on top */}
    <rect x="34" y="-4" width="170" height="7" rx="3.5" fill="#e0e0e0" />
    <rect x="34" y="0" width="170" height="3" fill="black" fillOpacity="0.11" />
    {/* Grip, tapering to the cone */}
    <path d="M410 1 L476 5 V19 L410 23 Z" fill="#424242" />
    {/* Cone and ball */}
    <path d="M476 5 L520 10.5 V13.5 L476 19 Z" fill="#bdbdbd" />
    <path d="M476 14 L520 13.5 L476 19 Z" fill="black" fillOpacity="0.11" />
    <circle cx="521" cy="12" r="3" fill="#212121" />
  </svg>
)

export default Pen
