// gsap 2 ships no types. This covers only the parts the graphics use.
declare module "gsap" {
  // Elements, or any object with numbers to tween, such as an Animation's playbackRate.
  type Target = Element | object | null | (Element | null)[]
  type Vars = Record<string, unknown>
  type Position = string | number

  export class TimelineMax {
    constructor(vars?: { repeat?: number, repeatDelay?: number })
    set(target: Target, vars: Vars, position?: Position): this
    to(target: Target, duration: number, vars: Vars, position?: Position): this
    fromTo(target: Target, duration: number, fromVars: Vars, toVars: Vars, position?: Position): this
    call(callback: () => void, params?: unknown[], scope?: unknown, position?: Position): this
    yoyo(value: boolean): this
    play(): this
    kill(): this
  }

  export const Power0: { easeNone: unknown }
  export const CSSPlugin: unknown
  export const AttrPlugin: unknown
}

declare module "gsap/all" {
  export { TimelineMax, Power0, CSSPlugin, AttrPlugin } from "gsap"
}
