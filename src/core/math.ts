import { Vector3 } from 'three'

export const TAU = Math.PI * 2
export const DEG = Math.PI / 180
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
export const smooth = (a: number, b: number, v: number) => {
  const k = clamp((v - a) / (b - a))
  return k * k * (3 - 2 * k)
}
/** Frame-rate independent smoothing factor: `x = lerp(x, target, damp(8, dt))`. */
export const damp = (speed: number, dt: number) => 1 - Math.exp(-speed * dt)

export type Rng = () => number
/** Seeded random generator (mulberry32) so worlds look the same on every visit. */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let x = Math.imul(a ^ (a >>> 15), 1 | a)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}
export const hashString = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

function lattice(x: number, y: number, z: number, seed: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1274126177)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
/** Smooth 3D value noise, 0..1. */
export function noise3(x: number, y: number, z: number, seed = 0): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const f = (v: number) => v * v * (3 - 2 * v)
  const u = f(x - xi), v = f(y - yi), w = f(z - zi)
  const c = (i: number, j: number, k: number) => lattice(xi + i, yi + j, zi + k, seed)
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  )
}

/** lat 90 = north pole (+Y). lon 0 faces +Z, lon 90 faces +X. Degrees. */
export function dirFromLatLon(lat: number, lon: number, out = new Vector3()): Vector3 {
  const a = lat * DEG, b = lon * DEG
  return out.set(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b))
}
export function latLonFromDir(d: Vector3): [number, number] {
  return [Math.asin(clamp(d.y / d.length(), -1, 1)) / DEG, Math.atan2(d.x, d.z) / DEG]
}

export const ease = {
  linear: (k: number) => k,
  inOut: (k: number) => k * k * (3 - 2 * k),
  out: (k: number) => 1 - (1 - k) ** 3,
  in: (k: number) => k ** 3,
  back: (k: number) => 1 + 2.70158 * (k - 1) ** 3 + 1.70158 * (k - 1) ** 2,
  bounce: (k: number) => {
    const n = 7.5625, d = 2.75
    if (k < 1 / d) return n * k * k
    if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75
    if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375
    return n * (k -= 2.625 / d) * k + 0.984375
  },
}
