import { BufferAttribute, BufferGeometry, Quaternion, Vector3 } from 'three'
import { clamp, DEG, dirFromLatLon, latLonFromDir, lerp, smooth } from '../core/math'
import { stickerGeometry } from './face'

/** The walkable body of a world. Positions are local to the world's centre. */
export interface WorldShape {
  radius: number
  useUv: boolean
  point(lat: number, lon: number, h?: number, out?: Vector3): Vector3
  /** Which way is "up" at this place. */
  up(p: Vector3, out?: Vector3): Vector3
  /** Snap a position to height `h` above the ground. */
  project(p: Vector3, h?: number, out?: Vector3): Vector3
  latLon(p: Vector3): [number, number]
}

const a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3()

/**
 * Ball-like world. `relief(dir)` returns extra height as a fraction of the radius (0.05 = gentle hill, 0 = flat).
 * `lean` is how much characters tilt with the slope: 0 = always straight up from the centre, 1 = fully with the ground.
 */
export function ballShape(radius: number, relief?: (dir: Vector3) => number, lean = 0.35): WorldShape {
  const r = relief ? (v: Vector3) => radius * (1 + relief(v)) : () => radius
  const shape: WorldShape = {
    radius,
    useUv: false,
    point(lat, lon, h = 0, out = new Vector3()) {
      dirFromLatLon(lat, lon, out)
      return out.multiplyScalar(r(out) + h)
    },
    up(p, out = new Vector3()) {
      out.copy(p).normalize()
      if (!relief || lean === 0) return out
      a.copy(out)
      const e = 0.04
      b.set(Math.abs(a.y) > 0.9 ? 1 : 0, Math.abs(a.y) > 0.9 ? 0 : 1, 0).cross(a).normalize()
      c.crossVectors(a, b)
      const r0 = r(a)
      const db = (r(d.copy(a).addScaledVector(b, e).normalize()) - r(d.copy(a).addScaledVector(b, -e).normalize())) / (2 * e)
      const dc = (r(d.copy(a).addScaledVector(c, e).normalize()) - r(d.copy(a).addScaledVector(c, -e).normalize())) / (2 * e)
      d.copy(a).multiplyScalar(r0).addScaledVector(b, -db).addScaledVector(c, -dc).normalize()
      return out.lerp(d, lean).normalize()
    },
    project(p, h = 0, out = new Vector3()) {
      out.copy(p).normalize()
      return out.multiplyScalar(r(out) + h)
    },
    latLon: (p) => latLonFromDir(p),
  }
  return shape
}

/** Heart-shaped world, lobes at lat 60ish either side of lon 90 / -90, tip at the south pole, face at lon 0. */
export function heartWorld(radius: number): WorldShape {
  const W = 128, H = 64, lut = new Float32Array((W + 1) * (H + 1)), v = new Vector3()
  const f = (x: number, y: number, z: number) => (x * x + 2.25 * z * z + y * y - 1) ** 3 - x * x * y ** 3 - 0.1125 * z * z * y ** 3
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
    dirFromLatLon((j / H - 0.5) * 180, (i / W - 0.5) * 360, v)
    let lo = 0.3, hi = 1.5
    for (let k = 0; k < 24; k++) {
      const m = (lo + hi) / 2
      if (f(v.x * m, v.y * m, v.z * m) < 0) lo = m
      else hi = m
    }
    lut[j * (W + 1) + i] = lo * (1 + 0.28 * smooth(-0.72, -1, v.y)) - 1
  }
  return ballShape(radius, (dir) => {
    const [lat, lon] = latLonFromDir(dir)
    const x = clamp((lon / 360 + 0.5) * W, 0, W - 1e-3), y = clamp((lat / 180 + 0.5) * H, 0, H - 1e-3)
    const i = Math.floor(x), j = Math.floor(y), o = j * (W + 1) + i
    return lerp(lerp(lut[o], lut[o + 1], x - i), lerp(lut[o + W + 1], lut[o + W + 2], x - i), y - j)
  }, 0.75)
}

/** Banana world: lat -75..75 runs along the banana, the rest are its end caps. lon 90 is the inside of the curve. */
export function bananaWorld(radius: number, length = 5.2): WorldShape {
  const half = 1.05, R = (length * radius) / 2 / half
  const thick = (s: number) => radius * (0.38 + 0.62 * Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 2.6)))
  const frame = (s: number, centre: Vector3, along: Vector3, inward: Vector3) => {
    const t = s * half
    centre.set(R * 0.75 - R * Math.cos(t), R * Math.sin(t), 0)
    along.set(Math.sin(t), Math.cos(t), 0)
    inward.set(Math.cos(t), -Math.sin(t), 0)
  }
  const ce = new Vector3(), al = new Vector3(), inn = new Vector3()
  const param = (p: Vector3) => clamp(Math.atan2(p.y, R * 0.75 - p.x) / half, -1, 1)
  return {
    radius,
    useUv: true,
    point(lat, lon, h = 0, out = new Vector3()) {
      const s = clamp(lat / 75, -1, 1), cap = clamp((Math.abs(lat) - 75) / 15) * 90 * DEG
      frame(s, ce, al, inn)
      out.set(0, 0, Math.cos(lon * DEG)).addScaledVector(inn, Math.sin(lon * DEG)).multiplyScalar(Math.cos(cap)).addScaledVector(al, Math.sin(cap) * Math.sign(lat))
      return out.multiplyScalar(thick(s) + h).add(ce)
    },
    up(p, out = new Vector3()) {
      frame(param(p), ce, al, inn)
      return out.subVectors(p, ce).normalize()
    },
    project(p, h = 0, out = new Vector3()) {
      const s = param(p)
      frame(s, ce, al, inn)
      return out.subVectors(p, ce).normalize().multiplyScalar(thick(s) + h).add(ce)
    },
    latLon(p) {
      const s = param(p)
      frame(s, ce, al, inn)
      const q = a.subVectors(p, ce).normalize(), ax = clamp(q.dot(al), -1, 1)
      const lon = Math.atan2(q.dot(inn), q.z) / DEG
      return Math.abs(s) < 0.999 ? [s * 75, lon] : [Math.sign(s) * (75 + (Math.asin(Math.abs(ax)) / DEG / 90) * 15), lon]
    },
  }
}

export function shapeGeometry(s: WorldShape, segs = 128): BufferGeometry {
  const W = segs, H = segs / 2, n = (W + 1) * (H + 1)
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx: number[] = []
  const p = new Vector3(), e = new Vector3(), w = new Vector3(), no = new Vector3(), so = new Vector3()
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
    const lat = (j / H - 0.5) * 180, lon = (i / W - 0.5) * 360, k = j * (W + 1) + i
    s.point(lat, lon, 0, p).toArray(pos, k * 3)
    const l = clamp(lat, -88, 88)
    s.point(l, lon + 1, 0, e).sub(s.point(l, lon - 1, 0, w))
    s.point(l + 1, lon, 0, no).sub(s.point(l - 1, lon, 0, so))
    e.cross(no).normalize()
    if (Math.abs(lat) > 89) s.up(p, e)
    e.toArray(nor, k * 3)
    uv[k * 2] = i / W
    uv[k * 2 + 1] = j / H
    if (i < W && j < H) idx.push(k, k + 1, k + W + 2, k, k + W + 2, k + W + 1)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('normal', new BufferAttribute(nor, 3))
  g.setAttribute('uv', new BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

/** Tangent pointing north, turned `heading` degrees clockwise (90 = east). */
export function northAt(s: WorldShape, lat: number, lon: number, heading = 0, out = new Vector3()) {
  const l = clamp(lat, -89, 89), p = s.point(l, lon), up = s.up(p)
  out.copy(s.point(l + 0.6, lon)).sub(s.point(l - 0.6, lon))
  out.addScaledVector(up, -out.dot(up)).normalize()
  return out.applyAxisAngle(up, -heading * DEG)
}

/** Sticker geometry lying on the ground, `w` x `h` degrees, shifted `down` degrees below the centre. */
export function drape(s: WorldShape, [lat, lon]: [number, number], w: number, h: number, down = 0, lift = 0.05) {
  const geo = stickerGeometry(1, 1, 1), p = geo.attributes.position, uv = geo.attributes.uv
  const start = s.point(lat, lon), up = s.up(start), north = northAt(s, lat, lon), east = new Vector3().crossVectors(north, up)
  const k = s.radius * DEG, v = new Vector3(), o = new Vector3(), was = new Vector3(), q = new Quaternion(), steps = 8
  for (let i = 0; i < p.count; i++) {
    const x = (uv.getX(i) - 0.5) * w * k, y = (uv.getY(i) - 0.5) * h * k + down * k
    // Walk there in small steps so the sticker follows the ground.
    v.copy(start)
    was.copy(up)
    o.copy(north).multiplyScalar(y / steps).addScaledVector(east, x / steps)
    for (let j = 0; j < steps; j++) {
      s.project(v.add(o), lift, v)
      const n = s.up(v)
      o.applyQuaternion(q.setFromUnitVectors(was, n))
      was.copy(n)
    }
    p.setXYZ(i, v.x, v.y, v.z)
  }
  geo.computeBoundingSphere()
  return geo
}
