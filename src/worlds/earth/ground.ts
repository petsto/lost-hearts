import type { PlanetPainter } from '../../art/painter'
import { DEG, dirFromLatLon } from '../../core/math'
import { C } from './models'

export const PEN: [number, number] = [15, 108]

/** Green back side: [lat, lon, radius]. The first one is the meadow with the pen. */
const ISLANDS: [number, number, number][] = [[PEN[0], PEN[1] + 4, 35], [-35, -135, 24], [48, -160, 20]]
/** The front, copied corner by corner from the drawing. */
const CONTINENTS: [number, number][][] = [
  [[58, -50], [52, -32], [62, -8], [60, 18], [48, 10], [37, -3], [36, -20], [42, -32], [44, -55]],
  [[64, 55], [50, 75], [30, 80], [12, 80], [10, 45], [29, 44], [31, 23], [47, 30]],
  [[19, -80], [19, -34], [6, -46], [5, -20], [-12, -32], [-23, -50], [-14, -75], [-1, -85]],
  [[-46, -52], [-44, 14], [-34, 14], [-27, 61], [-50, 74], [-71, 60], [-80, -25], [-59, -55]],
  [[-16, -32], [-11, 2], [3, 5], [11, 14], [6, 36], [-9, 26], [-21, 26], [-29, 36], [-34, 14], [-44, 14], [-45, -52]],
]

export function paint(p: PlanetPainter) {
  p.fill(C.sea)
  for (const [lat, lon, r] of ISLANDS) p.blob({ color: C.green, lat, lon, r, wobble: 0.2 })
  for (const points of CONTINENTS) p.polygon({ color: C.green, points })
  p.blob({ color: C.brown, lat: 50, lon: -78, r: 15 })
  // the plaster on Earth's forehead
  p.path({ color: C.brown, points: [[42, -40], [36, -16]], width: 6, wobble: 0.15 })
  p.path({ color: C.brown, points: [[33, -38], [43, -22]], width: 6, wobble: 0.15 })
  p.blob({ color: C.white, lat: -88, lon: 0, r: 17 })
  // the doormat of the pen
  p.blob({ color: C.brown, lat: PEN[0], lon: PEN[1], r: 10.5, wobble: 0.08 })
}

/** True where the ground is green, so that nothing grows in the sea. */
export function isLand(lat: number, lon: number) {
  const d = dirFromLatLon(lat, lon)
  if (ISLANDS.some(([a, o, r]) => d.angleTo(dirFromLatLon(a, o)) < r * 0.8 * DEG)) return true
  return CONTINENTS.some((pts) => {
    let inside = false
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ai, oi] = pts[i], [aj, oj] = pts[j]
      if (ai > lat !== aj > lat && lon < ((oj - oi) * (lat - ai)) / (aj - ai) + oi) inside = !inside
    }
    return inside
  })
}
