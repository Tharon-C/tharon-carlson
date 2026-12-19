// gsap 2 ships no types. This covers only the parts the graphics use.
declare module "gsap" {
  type Target = Element | null
  type Vars = Record<string, unknown>
  type Position = string | number

  export class TimelineMax {
    constructor(vars?: { repeat?: number })
    set(target: Target, vars: Vars, position?: Position): this
    to(target: Target, duration: number, vars: Vars, position?: Position): this
    fromTo(target: Target, duration: number, fromVars: Vars, toVars: Vars, position?: Position): this
    yoyo(value: boolean): this
    play(): this
    kill(): this
  }

  export const Power0: { easeNone: unknown }
}

declare module "gsap/all" {
  export { TimelineMax, Power0 } from "gsap"
}
