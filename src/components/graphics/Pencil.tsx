import React from 'react'

// A yellow pencil, lying flat with its point to the right. 528 units long: 5.5 inches at 96 to the inch.
// The banner's flat style: plain fills, with 11% black for the shaded side.

const Pencil = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 528 28" aria-hidden="true">
    {/* Eraser */}
    <rect x="0" y="1" width="40" height="26" rx="5" fill="#f4a7a3" />
    {/* Ferrule, with its ridges */}
    <rect x="32" y="0" width="34" height="28" fill="#bdbdbd" />
    <rect x="40" y="0" width="2" height="28" fill="#9e9e9e" />
    <rect x="48" y="0" width="2" height="28" fill="#9e9e9e" />
    <rect x="56" y="0" width="2" height="28" fill="#9e9e9e" />
    {/* Six-sided body: a lit face, the middle face, and a shaded one */}
    <rect x="66" y="0" width="376" height="28" fill="#FFBE00" />
    <rect x="66" y="0" width="376" height="9" fill="#ffd54f" />
    <rect x="66" y="19" width="376" height="9" fill="black" fillOpacity="0.11" />
    {/* Sharpened wood, scalloped where the paint was shaved off */}
    <path d="M442 0 Q450 4.7 442 9.3 Q450 14 442 18.7 Q450 23.3 442 28 L504 17.5 V10.5 Z" fill="#eabc89" />
    <path d="M442 18.7 Q450 23.3 442 28 L504 17.5 V14 Z" fill="black" fillOpacity="0.11" />
    {/* Graphite */}
    <path d="M500 10 L528 14 L500 18 Z" fill="#424242" />
  </svg>
)

export default Pencil
