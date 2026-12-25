import { type BufferGeometry, type ColorRepresentation, type InstancedMesh, Object3D, Quaternion, SphereGeometry, Vector3 } from 'three'
import type { Kit, ShapeOpts } from '../../art/kit'
import type { Surface } from '../../game/api'

export const C = {
  orange: '#f3a043', light: '#f9bd6a', yellow: '#ffd93b', pale: '#ffe978', belt: '#77727c', dark: '#55505a',
  red: '#e9806e', cream: '#fdf6e6', magenta: '#c92fa0', bean: '#d98148', green: '#6fae3a',
}

/** A fat bent bean. */
export function beanGeo(r: number): BufferGeometry {
  const g = new SphereGeometry(r, 20, 14), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * 1.45
    p.setXYZ(i, x, p.getY(i) * 0.86 + (0.17 * x * x) / r - r * 0.1, p.getZ(i) * 0.86)
  }
  g.computeVertexNormals()
  return g
}
export function bean(kit: Kit, r = 0.3) {
  const A = { always: true }
  const sprout = kit.at(kit.tube([[0, 0, 0], [0.02, r * 0.6, 0], [r * 0.4, r * 1.05, 0]], r * 0.13, C.green, { ...A, taper: 0.3 }), 0, r * 0.45, 0)
  const leaf = kit.at(kit.ball(r * 0.34, C.green, A), r * 0.62, r * 1.62, 0, 0, 0, 0.5)
  leaf.scale.set(1.2, 0.45, 0.8)
  const stripe = kit.at(kit.ring(r * 0.86, r * 0.12, C.cream, A), -r * 0.62, 0, 0, 0, Math.PI / 2 - 0.25, 0)
  return kit.group(kit.mesh(beanGeo(r), C.bean, A), stripe, sprout, leaf)
}

export function sock(kit: Kit, color: ColorRepresentation, o: ShapeOpts = { always: true }) {
  return kit.group(
    kit.tube([[0, 0.5, 0], [0, 0.05, 0], [0.09, -0.2, 0], [0.42, -0.27, 0]], 0.18, color, o),
    kit.at(kit.ball(0.2, C.cream, o), 0.45, -0.27, 0),
    kit.at(kit.cyl(0.235, 0.215, 0.2, C.cream, { ...o, sides: 14 }), 0, 0.42, 0),
  )
}

export function duck(kit: Kit) {
  const A = { always: true }, id = 0.31
  const body = kit.ball(0.55, '#ffd21f', { ...A, id })
  body.scale.set(0.9, 0.75, 1.15)
  const beak = kit.at(kit.ball(0.17, '#f08a24', A), 0, 0.5, 0.66)
  beak.scale.set(1.2, 0.45, 1)
  const face = kit.at(kit.face(0.66, 'happy', { eyes: 'dot' }, 0.39), 0, 0.68, 0.22, 0.12, 0, 0)
  const tail = kit.at(kit.cone(0.2, 0.42, '#ffd21f', { ...A, id }), 0, 0.12, -0.5, -0.85, 0, 0)
  return kit.group(body, kit.at(kit.ball(0.38, '#ffd21f', A), 0, 0.66, 0.22), beak, tail, face)
}

/** The four big moons, left to right: Io, Europa, Ganymede, Callisto. */
export const MOONS = [
  { r: 1.05, color: '#ffd93b', spot: '#f08a24', pitch: 0.7, note: 196, key: 'left' },
  { r: 0.95, color: '#fdf9f0', spot: '#58a7dd', pitch: 0.95, note: 262, key: 'up' },
  { r: 1.18, color: '#8fb6d6', spot: '#5f86ab', pitch: 1.2, note: 330, key: 'down' },
  { r: 1.05, color: '#b87a4b', spot: '#fdf0d0', pitch: 1.55, note: 392, key: 'right' },
] as const

/** Ball with a face and its own pattern, centred, facing +Z. */
export function moon(kit: Kit, i: number, r: number = MOONS[i].r) {
  const m = MOONS[i], A = { always: true }
  const g = kit.group(kit.ball(r, m.color, { ...A, press: i === 1 ? -0.1 : 0.05 }))
  if (i === 1) {
    // Europa's cracks: thin lines wandering over the ice
    const on = (a: number, b: number): [number, number, number] => [Math.sin(a) * Math.cos(b) * r, Math.sin(b) * r, Math.cos(a) * Math.cos(b) * r]
    g.add(kit.tube([on(-1.5, 0.2), on(-0.9, 0.75), on(0, 0.95), on(0.9, 0.7), on(1.6, 0.95)], r * 0.065, m.spot, A))
    g.add(kit.tube([on(-1.4, -0.35), on(-0.6, -0.75), on(0.2, -0.65), on(1.1, -0.85), on(1.7, -0.3)], r * 0.065, m.spot, A))
  } else {
    // spots stay off the face
    const spots = [[-0.95, 0.75, 0.3], [0.75, 0.95, 0.22], [1.25, -0.1, 0.26], [-1.2, -0.35, 0.2], [0.6, -0.85, 0.24], [-0.35, -0.95, 0.16], [0, 1.25, 0.16], [2.4, 0.3, 0.4], [-2.5, -0.2, 0.35], [3.1, 0.8, 0.3]]
    g.add(kit.many(new SphereGeometry(r, 12, 8), spots.length, m.spot, (k, o) => {
      const [a, b, s] = spots[k]
      o.position.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(r * 0.99)
      o.lookAt(o.position.clone().multiplyScalar(2))
      o.scale.set(s, s * 0.85, 0.05)
    }, A))
  }
  const face = kit.face(r * 1.5, 'happy', { eyes: 'big' }, r * 1.025)
  g.add(face)
  return { object: g, face }
}

/** Finds free places for scenery without adding anything to the scene. */
export function freeSpots(w: Surface, count: number, opts: Parameters<Surface['scatter']>[2]) {
  return w.scatter(count, () => new Object3D(), opts).map((o) => {
    o.updateMatrix()
    o.removeFromParent()
    return o
  })
}
const v = new Vector3(), q = new Quaternion()
/** One draw call for a small part that repeats at many spots. */
export function parts(kit: Kit, spots: Object3D[], geo: BufferGeometry, color: ColorRepresentation, list: { at: [number, number, number]; s?: number | [number, number, number]; rot?: [number, number, number]; color?: string }[], o: ShapeOpts = {}): InstancedMesh {
  return kit.many(geo, spots.length * list.length, color, (i, d) => {
    const base = spots[Math.floor(i / list.length)], p = list[i % list.length]
    if (p.rot) d.rotation.set(...p.rot)
    d.quaternion.premultiply(q.copy(base.quaternion))
    d.position.copy(v.set(...p.at).applyMatrix4(base.matrix))
    if (Array.isArray(p.s)) d.scale.set(...p.s)
    else d.scale.setScalar(p.s ?? 1)
    d.scale.multiplyScalar(base.scale.x)
    return p.color
  }, o)
}
