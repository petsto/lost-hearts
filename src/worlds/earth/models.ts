import { type BufferGeometry, type ColorRepresentation, Group, type Mesh, type Object3D, Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Face, Mood } from '../../art/face'
import { kit, type ShapeOpts } from '../../art/kit'
import { northAt, type WorldShape } from '../../art/shape'

export const C = {
  sea: '#3f94d6', green: '#7fb93e', brown: '#d98148', white: '#fdf6e6', pale: '#8fcbee', cheek: '#f59ab0', apple: '#e2453a', sun: '#ffd21f',
  magenta: '#c92fa0', ink: '#2b2730', wood: '#a4622f', pig: '#f7a3b5', cream: '#f3d9a4', shell: '#e9a35c', sock: '#8cc63f',
}
const A = { always: true } as const

/** Several shapes baked into one geometry: one draw call, no lines in between. */
export function weld(...parts: Mesh[]): BufferGeometry {
  return mergeGeometries(parts.map((m) => {
    m.updateMatrix()
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    g.deleteAttribute('uv')
    return g.applyMatrix4(m.matrix)
  }))
}
const welded = (color: ColorRepresentation, o: ShapeOpts, ...parts: Mesh[]) => kit.mesh(weld(...parts), color, o)
const ball = (r: number, x: number, y: number, z: number) => kit.at(kit.ball(r, C.white), x, y, z)
const leg = (r: number, h: number, x: number, z: number) => kit.at(kit.cyl(r, r, h, C.ink), x, 0, z)

export type Kind = 'sheep' | 'chicken' | 'pig' | 'snail'
export interface Animal {
  kind: Kind
  /** Placed on the ground; faces +Z. */
  root: Group
  /** Bounces inside the root. */
  body: Group
  face: Face
}
function animal(kind: Kind, face: Face, parts: Object3D[], scale = 1): Animal {
  const body = kit.group(...parts, face), root = kit.group(body)
  body.scale.setScalar(scale)
  return { kind, root, body, face }
}

export function sheep(seed = 1) {
  const face = kit.face(0.62, 'happy', { eyes: 'dot', cheeks: C.cheek }, 0.375)
  face.position.set(0, 0.98, 0.52)
  return animal('sheep', face, [
    welded('#fffaf0', { ...A, seed, press: 0.1 }, ball(0.46, 0, 0.82, -0.05), ball(0.32, 0.32, 0.86, 0.1), ball(0.32, -0.32, 0.86, 0.1), ball(0.32, 0.27, 0.86, -0.36), ball(0.32, -0.27, 0.86, -0.36), ball(0.3, 0, 1.13, -0.1), ball(0.28, 0, 0.9, -0.55)),
    welded(C.ink, { ...A, press: 0.3 }, leg(0.075, 0.5, 0.24, 0.2), leg(0.075, 0.5, -0.24, 0.2), leg(0.075, 0.5, 0.24, -0.35), leg(0.075, 0.5, -0.24, -0.35)),
    kit.at(kit.ball(0.36, C.cream, A), 0, 0.98, 0.52),
    welded('#fffaf0', A, ball(0.17, 0, 1.36, 0.5), ball(0.13, 0.15, 1.3, 0.48), ball(0.13, -0.15, 1.3, 0.48)),
    welded(C.cream, A, kit.at(kit.capsule(0.07, 0.16, C.cream), 0.42, 1.03, 0.46, 0, 0, 1.2), kit.at(kit.capsule(0.07, 0.16, C.cream), -0.42, 1.03, 0.46, 0, 0, -1.2)),
  ])
}

export function chicken(color: ColorRepresentation = '#f3a043', scale = 1) {
  const face = kit.face(0.82, 'happy', { eyes: 'dot', cheeks: C.cheek }, 0.475)
  face.position.set(0, 0.76, 0)
  const wing = (s: number) => {
    const w = kit.at(kit.ball(0.2, color), s * 0.45, 0.7, -0.06, 0.3, 0, s * 0.25)
    w.scale.set(0.45, 0.9, 1.25)
    return w
  }
  const beak = kit.at(kit.cone(0.1, 0.22, '#f08a24', A), 0, 0.7, 0.43, 1.6)
  return animal('chicken', face, [
    kit.at(kit.ball(0.46, color, A), 0, 0.76, 0),
    welded(color, A, wing(1), wing(-1)),
    welded(color, A, kit.at(kit.cone(0.16, 0.42, color), 0, 0.86, -0.32, -0.9), kit.at(kit.cone(0.13, 0.36, color), 0.12, 0.78, -0.32, -1.2, 0.3), kit.at(kit.cone(0.13, 0.36, color), -0.12, 0.78, -0.32, -1.2, -0.3)),
    welded(C.apple, A, ball(0.1, 0, 1.24, 0.12), ball(0.12, 0, 1.29, -0.02), ball(0.1, 0, 1.23, -0.16), ball(0.07, 0, 0.55, 0.44)),
    beak,
    welded('#f08a24', A, leg(0.035, 0.36, 0.15, 0), leg(0.035, 0.36, -0.15, 0), kit.at(kit.capsule(0.04, 0.16, C.ink), 0.15, 0.04, 0.07, 1.57), kit.at(kit.capsule(0.04, 0.16, C.ink), -0.15, 0.04, 0.07, 1.57)),
  ], scale)
}

export function pig() {
  const body = kit.at(kit.ball(0.46, C.pig, A), 0, 0.64, 0)
  body.scale.set(1, 0.94, 1.12)
  const face = kit.face(0.86, 'happy', { eyes: 'dot', cheeks: '#e9577f' }, 0.475)
  face.position.set(0, 0.66, 0.045)
  const ear = (s: number) => kit.at(kit.cone(0.13, 0.26, C.pig, { sides: 5 }), s * 0.27, 0.98, 0.12, 0.35, 0, -s * 0.45)
  return animal('pig', face, [
    body,
    welded('#f07f9c', A, ear(1), ear(-1), kit.at(kit.cyl(0.12, 0.13, 0.12, C.pig), 0, 0.7, 0.47, 1.57)),
    welded(C.pig, A, leg(0.09, 0.3, 0.22, 0.24), leg(0.09, 0.3, 0.22, -0.26), leg(0.09, 0.3, -0.22, -0.26)),
    welded(C.sock, { ...A, press: 0.2 }, leg(0.12, 0.34, -0.22, 0.24), kit.at(kit.capsule(0.11, 0.12, C.sock), -0.22, 0.1, 0.33, 1.57)),
    kit.at(kit.ring(0.12, 0.035, C.white, A), -0.22, 0.3, 0.24, 1.57),
    kit.tube([[0, 0.72, -0.48], [0.1, 0.8, -0.6], [0, 0.9, -0.6], [-0.06, 0.8, -0.66], [0.04, 0.72, -0.76]], 0.035, C.pig, A),
  ])
}

export function snail(shell: ColorRepresentation = C.shell, scale = 1) {
  const face = kit.face(0.8, 'happy', { eyes: 'dot', cheeks: C.cheek }, 0.415)
  face.position.set(0, 1, 0.78)
  const stalk = (s: number) => kit.at(kit.cyl(0.035, 0.045, 0.34, C.cream), s * 0.15, 1.32, 0.76, 0.15, 0, -s * 0.25)
  return animal('snail', face, [
    welded(C.cream, A, kit.at(kit.capsule(0.27, 1.35, C.cream), 0, 0.27, 0, 1.57), kit.at(kit.capsule(0.22, 0.5, C.cream), 0, 0.6, 0.72, 0.1), kit.at(kit.ball(0.4, C.cream), 0, 1, 0.78), stalk(1), stalk(-1), kit.at(kit.ball(0.075, C.cream), 0.24, 1.68, 0.81), kit.at(kit.ball(0.075, C.cream), -0.24, 1.68, 0.81)),
    kit.at(kit.ring(0.5, 0.27, shell, A), 0, 0.98, -0.25, 0, 1.57),
    kit.at(kit.ring(0.2, 0.17, C.white, A), 0, 0.98, -0.25, 0, 1.57),
    kit.at(kit.ball(0.12, shell, A), 0, 0.98, -0.25),
  ], scale)
}

export function apple() {
  const leaf = kit.at(kit.ball(0.12, '#6fae3a', A), 0.12, 0.42, 0)
  leaf.scale.set(1.3, 0.4, 0.8)
  return kit.group(kit.ball(0.34, C.apple, { ...A, lumpy: 0.12 }), kit.at(kit.cyl(0.03, 0.03, 0.22, '#7a4a2b', A), 0, 0.28, 0), leaf)
}

/** Dad's lost sock. It thinks it is a continent. */
export function sock(color: ColorRepresentation = C.green, scale = 1, sway = 0) {
  const o = { ...A, sway }
  const g = kit.group(
    welded(color, o, kit.tube([[0, 0.8, 0], [0, 0.1, 0], [0.12, -0.45, 0], [0.75, -0.6, 0]], 0.3, color), ball(0.3, 0.78, -0.6, 0)),
    kit.at(kit.cyl(0.36, 0.36, 0.26, C.white, o), 0, 0.7, 0),
    kit.at(kit.cyl(0.315, 0.315, 0.16, C.magenta, o), 0, 0.28, 0),
  )
  g.scale.setScalar(scale)
  return g
}

/** The point `dist` units away from a place, in compass direction `bearing`. */
export function away(s: WorldShape, lat: number, lon: number, bearing: number, dist: number, out = new Vector3()) {
  const ang = dist / s.radius, n = northAt(s, lat, lon, bearing)
  s.point(lat, lon, 0, out)
  return s.project(out.normalize().multiplyScalar(Math.cos(ang)).addScaledVector(n, Math.sin(ang)), 0, out)
}

export function moodFor(a: Animal, mood: Mood) {
  if (a.face.mood !== mood) a.face.setMood(mood)
}
