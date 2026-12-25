import { InstancedMesh, Object3D, Quaternion, SphereGeometry, Vector3 } from 'three'
import { dirFromLatLon, latLonFromDir, smooth } from '../../core/math'
import type { Surface } from '../../game/api'
import { C } from './props'

const R = 20
export const RING: [number, number] = [-25, 100]
/** A place `deg` degrees away from (lat, lon) in direction `bearing` (0 = north, 90 = east). */
export function around([lat, lon]: [number, number], deg: number, bearing: number): [number, number] {
  const c = dirFromLatLon(lat, lon), east = new Vector3(0, 1, 0).cross(c).normalize(), north = c.clone().cross(east)
  const a = (deg * Math.PI) / 180, b = (bearing * Math.PI) / 180
  return latLonFromDir(c.multiplyScalar(Math.cos(a)).addScaledVector(north, Math.sin(a) * Math.cos(b)).addScaledVector(east, Math.sin(a) * Math.sin(b)))
}
export const VENTS = Array.from({ length: 6 }, (_, i) => around(RING, 16, i * 60 + 30))
const dirs = VENTS.map(([a, b]) => dirFromLatLon(a, b))
/** Mound height (units) at a distance from its middle: flat top, soft slope. */
const mound = (d: number) => 0.7 * (1 - smooth(1.05, 2.5, d))
/** Real little hills, so she walks up onto them. */
export function relief(d: Vector3) {
  let h = 0
  for (const v of dirs) {
    const dist = v.distanceTo(d) * R
    if (dist < 2.5) h = Math.max(h, mound(dist))
  }
  return h / R
}

const PER = 9, up = new Vector3(), side = new Vector3(), side2 = new Vector3()
/** Six burping hills. They work all the time; the sock game just makes them quicker. */
export class Geysers {
  readonly tops: Vector3[]
  /** Seconds between two burps of one geyser. */
  period = 7
  /** Index of a geyser that never stops, or -1. */
  forced = -1
  readonly clock = VENTS.map((_, i) => (i * 7) / 6)
  private strength = VENTS.map(() => 0)
  private was = VENTS.map(() => 0)
  private mounds: Object3D[] = []
  private bubbles: InstancedMesh
  private d = new Object3D()
  private q = VENTS.map(() => new Quaternion())
  onLaunch?: (i: number) => void
  constructor(private w: Surface) {
    const { kit } = w, A = { always: true }
    this.tops = VENTS.map(([a, b]) => w.point(a, b))
    const drop = (r: number) => (r * r) / (2 * R)
    const outline = [0.98, 1.2, 1.5, 1.8, 2.1, 2.4, 2.65].map((r): [number, number] => [r, mound(r) - 0.7 - drop(r) + 0.13 + 0.17 * smooth(1.1, 1.9, r)])
    outline.push([2.9, -1.05])
    VENTS.forEach(([a, b], i) => {
      const lip = kit.at(kit.ring(0.98, 0.2, C.light, A), 0, 0.12, 0, Math.PI / 2)
      const hole = kit.cyl(0.95, 0.95, 0.09, C.dark, { ...A, press: 0.3 })
      const g = kit.group(kit.lathe(outline, C.orange, A), lip, hole)
      w.place(g, a, b, { heading: i * 40 })
      this.q[i].copy(g.quaternion)
      this.mounds.push(g)
    })
    this.bubbles = kit.many(new SphereGeometry(1, 14, 10), VENTS.length * PER, '#ffffff', (i, o) => {
      o.scale.setScalar(0)
      return [C.cream, C.pale, C.light][i % 3]
    }, { always: true, glow: '#ffffff' })
    w.root.add(this.bubbles)
    w.onUpdate((dt, t) => this.update(dt, t))
  }
  restart(period: number) {
    this.period = period
    this.forced = -1
    this.clock.forEach((_, i) => (this.clock[i] = (period * i) / 6))
  }
  /** 0 = quiet, 1 = rumbling, 2 = blowing. */
  state(i: number) {
    if (i === this.forced) return 2
    const left = this.period - this.clock[i]
    return left < 1 ? 2 : left < 2 ? 1 : 0
  }
  private update(dt: number, t: number) {
    const { player, audio } = this.w
    for (let i = 0; i < VENTS.length; i++) {
      this.clock[i] = (this.clock[i] + dt) % this.period
      const s = this.state(i), top = this.tops[i], gap = top.distanceTo(player.position)
      if (s !== this.was[i]) {
        if (gap < 4) {
          if (s === 1) audio.play('squish')
          if (s === 2) audio.play('burp', 0.85 + i * 0.09)
        }
        this.was[i] = s
      }
      const m = this.mounds[i], wob = s === 1 ? Math.sin(t * 34) * 0.05 : s === 2 ? 0.05 : Math.sin(t * 2 + i) * 0.012
      m.scale.set(1 - wob * 0.5, 1 + wob, 1 - wob * 0.5)
      this.strength[i] += ((s === 2 ? 1 : 0) - this.strength[i]) * Math.min(1, dt * 7)
      if (s === 2 && player.onGround && gap < 1.5 && player.enabled) {
        player.launch(18)
        audio.play('whoosh')
        if (i === this.forced) audio.play('burp', 1.3)
        this.w.puff(top, C.cream, 12, 0.4)
        this.onLaunch?.(i)
      }
      // bubbles: a tall column while blowing, a few little ones while rumbling
      this.w.shape.up(top, up)
      side.set(1, 0, 0).applyQuaternion(this.q[i])
      side2.set(0, 0, 1).applyQuaternion(this.q[i])
      const k = this.strength[i]
      for (let j = 0; j < PER; j++) {
        const o = this.d, f = (t * (s === 1 ? 1.1 : 0.95) + j / PER + i * 0.37) % 1, a = j * 2.4 + t * 1.5
        let h = 0, size = 0, r = 0
        if (k > 0.03) {
          h = f * 6.2 * k
          r = 0.25 + f * 0.65
          size = (0.34 + f * 0.42) * k * Math.min(1, (1 - f) * 7)
        } else if (s === 1 && j < 5) {
          h = f * 1.1
          r = 0.45
          size = 0.2 * Math.sin(f * Math.PI)
        }
        o.position.copy(top).addScaledVector(up, h + 0.15).addScaledVector(side, Math.cos(a) * r).addScaledVector(side2, Math.sin(a) * r)
        o.quaternion.copy(this.q[i])
        // never a giant bubble right in front of the camera
        o.scale.setScalar(size * smooth(3, 7, o.position.distanceTo(this.w.camera.position)))
        o.updateMatrix()
        this.bubbles.setMatrixAt(i * PER + j, o.matrix)
      }
    }
    this.bubbles.instanceMatrix.needsUpdate = true
  }
}
const known = new WeakMap<Surface, Geysers>()
export const geysersOf = (w: Surface) => {
  let g = known.get(w)
  if (!g) known.set(w, (g = new Geysers(w)))
  return g
}
