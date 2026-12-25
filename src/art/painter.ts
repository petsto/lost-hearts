import { Color, type ColorRepresentation, DataTexture, LinearFilter, NoColorSpace, RepeatWrapping, RGBAFormat, Vector3 } from 'three'
import { clamp, DEG, dirFromLatLon, noise3 } from '../core/math'

interface Region {
  color: Color
  /** Cheap reject, then exact test. `n` is wobble noise in -1..1. */
  test: (d: Vector3, lat: number, lon: number) => boolean
  line: boolean
}
interface Common {
  color: ColorRepresentation
  /** How wobbly the edge is, 0 = perfect, 1 = very wild. Default 0.35. */
  wobble?: number
  seed?: number
  /** Draw an ink outline around this patch. Default true. */
  line?: boolean
}

/**
 * Colours in a planet. Later patches cover earlier ones, and every patch gets an ink outline for free.
 * All positions are [lat, lon] in degrees: lat 90 = top, lon 0 = the side facing +Z.
 */
export class PlanetPainter {
  private regions: Region[] = []
  private base = new Color('#ccc')
  private seed = 1

  fill(color: ColorRepresentation) {
    this.base = new Color(color)
    return this
  }
  /** Round-ish patch: continent, crater, spot. `r` is its radius in degrees. */
  blob(o: Common & { lat: number; lon: number; r: number; squash?: number }) {
    const c = dirFromLatLon(o.lat, o.lon), w = o.wobble ?? 0.35, seed = o.seed ?? this.seed++
    const reject = Math.cos(Math.min(180, o.r * (1 + w) * 1.05 * Math.max(1, o.squash ?? 1)) * DEG)
    const east = new Vector3(Math.cos(o.lon * DEG), 0, -Math.sin(o.lon * DEG))
    this.regions.push({
      color: new Color(o.color), line: o.line ?? true,
      test: (d) => {
        const k = d.dot(c)
        if (k < reject) return false
        let ang = Math.acos(clamp(k, -1, 1)) / DEG
        if (o.squash) ang *= 1 - (1 - 1 / o.squash) * Math.abs(d.dot(east)) / Math.max(0.001, Math.sin(ang * DEG))
        return ang < o.r * (1 + w * 2 * (noise3(d.x * 3.1 + 9, d.y * 3.1 + 9, d.z * 3.1 + 9, seed) - 0.5) + w * 0.6 * (noise3(d.x * 9 + 9, d.y * 9 + 9, d.z * 9 + 9, seed) - 0.5))
      },
    })
    return this
  }
  /** Stripe around the planet between two latitudes. */
  band(o: Common & { from: number; to: number }) {
    const w = (o.wobble ?? 0.35) * 14, seed = o.seed ?? this.seed++
    this.regions.push({
      color: new Color(o.color), line: o.line ?? true,
      test: (d, lat) => {
        const n = (noise3(d.x * 2.6 + 9, d.y * 2.6 + 9, d.z * 2.6 + 9, seed) - 0.5) * w
        return lat + n > o.from && lat + n < o.to
      },
    })
    return this
  }
  /** Straight-edged shape from [lat, lon] corners. Keep it away from the poles and lon 180. */
  polygon(o: Common & { points: [number, number][] }) {
    const seed = o.seed ?? this.seed++, w = (o.wobble ?? 0.2) * 12, pts = o.points
    this.regions.push({
      color: new Color(o.color), line: o.line ?? true,
      test: (d, la, lo) => {
        const lat = la + (noise3(d.x * 5 + 9, d.y * 5 + 9, d.z * 5 + 9, seed) - 0.5) * w
        const lon = lo + (noise3(d.x * 5 + 40, d.y * 5 + 9, d.z * 5 + 9, seed) - 0.5) * w
        let inside = false
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ai, oi] = pts[i], [aj, oj] = pts[j]
          if (ai > lat !== aj > lat && lon < ((oj - oi) * (lat - ai)) / (aj - ai) + oi) inside = !inside
        }
        return inside
      },
    })
    return this
  }
  /** Thick line through [lat, lon] points: rivers, paths, cracks. `width` in degrees. */
  path(o: Common & { points: [number, number][]; width: number }) {
    const seed = o.seed ?? this.seed++, dirs = o.points.map(([a, b]) => dirFromLatLon(a, b)), w = o.wobble ?? 0.35
    const ab = new Vector3(), q = new Vector3()
    this.regions.push({
      color: new Color(o.color), line: o.line ?? true,
      test: (d) => {
        const lim = Math.sin((o.width / 2) * DEG) * (1 + w * 2 * (noise3(d.x * 6 + 9, d.y * 6 + 9, d.z * 6 + 9, seed) - 0.5))
        for (let i = 1; i < dirs.length; i++) {
          ab.subVectors(dirs[i], dirs[i - 1])
          const k = clamp(q.subVectors(d, dirs[i - 1]).dot(ab) / ab.lengthSq())
          q.copy(dirs[i - 1]).addScaledVector(ab, k).normalize()
          if (q.distanceTo(d) < lim) return true
        }
        return false
      },
    })
    return this
  }
  /** Anything else: return true where the colour should go. `d` is the unit direction. */
  custom(color: ColorRepresentation, test: (d: Vector3, lat: number, lon: number) => boolean, line = true) {
    this.regions.push({ color: new Color(color), test, line })
    return this
  }

  bake(width = 1024): DataTexture {
    const W = width, H = width / 2, data = new Uint8Array(W * H * 4), d = new Vector3()
    const ids = this.regions.map((_, i) => 40 + ((i * 47) % 200))
    // Decide on a coarse grid first; only cells whose corners disagree get the full-detail treatment.
    const STEP = 4, cw = W / STEP + 1, ch = H / STEP + 1, coarse = new Int16Array(cw * ch)
    const pick = (x: number, y: number) => {
      const lat = ((y + 0.5) / H - 0.5) * 180, lon = ((x + 0.5) / W - 0.5) * 360, cl = Math.cos(lat * DEG)
      d.set(cl * Math.sin(lon * DEG), Math.sin(lat * DEG), cl * Math.cos(lon * DEG))
      for (let i = this.regions.length - 1; i >= 0; i--) if (this.regions[i].test(d, lat, lon)) return i
      return -1
    }
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) coarse[j * cw + i] = pick(Math.min(W - 1, i * STEP), Math.min(H - 1, j * STEP))
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = Math.floor(y / STEP) * cw + Math.floor(x / STEP), q = coarse[k]
      const r = q === coarse[k + 1] && q === coarse[k + cw] && q === coarse[k + cw + 1] ? q : pick(x, y)
      const c = r < 0 ? this.base : this.regions[r].color, o = (y * W + x) * 4
      data[o] = c.r * 255
      data[o + 1] = c.g * 255
      data[o + 2] = c.b * 255
      // Patches without a line share the id of whatever lies below.
      let u = r
      while (u >= 0 && !this.regions[u].line) u--
      data[o + 3] = u < 0 ? 28 : ids[u]
    }
    return this.texture(data, W, H)
  }
  private texture(data: Uint8Array, W: number, H: number) {
    const tex = new DataTexture(data, W, H, RGBAFormat)
    tex.wrapS = RepeatWrapping
    tex.magFilter = tex.minFilter = LinearFilter
    tex.colorSpace = NoColorSpace
    tex.needsUpdate = true
    return tex
  }
}
