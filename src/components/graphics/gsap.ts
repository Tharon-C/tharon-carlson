import { TimelineMax, Power0, CSSPlugin, AttrPlugin } from 'gsap/all';

// gsap 2 animates x, rotation, scale and svgOrigin through its CSS plugin, and SVG attributes
// (`attr`) through its attribute plugin. A build drops plugins unless something uses them;
// listing them here keeps them in, for every graphic that imports gsap from this file.
export const plugins = [CSSPlugin, AttrPlugin];

export { TimelineMax, Power0 };
