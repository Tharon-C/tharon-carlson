import { TimelineMax, Power0, CSSPlugin } from 'gsap/all';

// gsap 2 animates x, rotation, scale and svgOrigin through its CSS plugin, which a build drops
// unless something uses it. Listing it here keeps it in, for every graphic that imports gsap
// from this file.
export const plugins = [CSSPlugin];

export { TimelineMax, Power0 };
