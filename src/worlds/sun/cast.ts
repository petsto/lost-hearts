import { type BufferGeometry, type Group, type Mesh, type Object3D } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { freshId } from '../../art/crayon'
import type { Face } from '../../art/face'
import type { Kit } from '../../art/kit'
import { CHEF, PINKO } from './text'

const A = { always: true } as const
export interface Actor {
  object: Group
  face: Face
}

/** A walking sunspot with a very serious hat. */
export function makeChef(k: Kit): Actor {
  const face = k.face(0.95, 'happy', CHEF.face, 0.76)
  const body = k.group(k.ball(0.75, '#d98148', A), face)
  body.scale.set(1.12, 0.9, 1)
  body.position.y = 0.88
  const hatId = freshId(), hat = k.group(k.cyl(0.36, 0.32, 0.42, '#fff8e8', { ...A, id: hatId }))
  for (const [x, z] of [[-0.22, 0.05], [0.22, 0.05], [0, -0.14]]) hat.add(k.at(k.ball(0.27, '#fff8e8', { ...A, id: (hatId + 0.1) % 1 }), x, 0.5, z))
  k.at(hat, 0.05, 1.45, -0.05, 0, 0, -0.1)
  const g = k.group(body, hat)
  for (const s of [-1, 1]) {
    const foot = k.at(k.ball(0.2, '#7a4a2b', A), s * 0.3, 0.13, 0.12)
    foot.scale.set(1, 0.65, 1.35)
    g.add(foot, k.at(k.capsule(0.09, 0.28, '#d98148', A), s * 0.9, 0.8, 0.12, 0.3, 0, s * 0.7))
  }
  g.add(k.at(makeSpatula(k, 0.75), 1.05, 0.65, 0.22, -0.15, 0, -0.2))
  return { object: g, face }
}
/** Stands on its handle, blade up. */
export function makeSpatula(k: Kit, len: number) {
  return k.group(k.cyl(0.045, 0.055, len, '#c92fa0', A), k.at(k.box(0.42, 0.48, 0.07, '#fff8e8', A), 0, len + 0.2, 0))
}

/** Booked the wrong holiday. */
export function makePinko(k: Kit): Actor {
  const face = k.face(0.62, 'happy', { ...PINKO.face, cheeks: '#e9806e' }, 0.505)
  const tummy = k.at(k.ball(0.42, '#fff8e8', A), 0, -0.24, 0.17)
  tummy.scale.set(0.95, 1.05, 1)
  const mask = k.at(k.ball(0.47, '#fff8e8', A), 0, 0.24, 0.045)
  mask.scale.set(0.86, 0.8, 1)
  const body = k.group(k.capsule(0.48, 0.5, '#3a4a6b', { ...A, press: 0.2 }), tummy, mask, k.at(face, 0, 0.24, 0.02))
  body.add(k.at(k.cone(0.1, 0.24, '#f3a043', A), 0, 0.2, 0.47, Math.PI / 2, 0, 0))
  body.position.y = 0.72
  const g = k.group(body)
  for (const s of [-1, 1]) {
    const foot = k.at(k.ball(0.19, '#f3a043', A), s * 0.24, 0.12, 0.5, -0.5, s * 0.25, 0)
    foot.scale.set(0.9, 0.45, 1.4)
    const wing = k.at(k.ball(0.3, '#3a4a6b', { ...A, press: 0.2 }), s * 0.52, -0.12, 0, 0, 0, s * 0.45)
    wing.scale.set(0.3, 1.15, 0.7)
    g.add(foot)
    body.add(wing)
    const lens = k.at(k.ball(0.19, '#e9806e', A), s * 0.2, 0.68, 0.24, -0.75, 0, 0)
    lens.scale.set(1, 0.8, 0.3)
    body.add(lens)
  }
  body.add(k.at(k.capsule(0.035, 0.12, '#c92fa0', A), 0, 0.71, 0.3, 0, 0, Math.PI / 2))
  return { object: g, face }
}

/** Little volcano that puffs. */
export const makeVent = (k: Kit, color = '#f3a043') => k.lathe([[0.95, 0], [0.45, 0.45], [0.28, 0.45], [0.2, 0.1], [0, 0.1]], color, A)

export const SCOOPS = ['#e94fb0', '#fff8e8', '#e9806e']
/** Waffle cone, tip at y = 0. Scoops are listed from the bottom up. */
export function makeCone(k: Kit, size = 1) {
  const scoops = SCOOPS.map((c, i) => k.at(k.ball(0.36 - i * 0.03, c, { ...A, lumpy: 0.12, seed: i + 2 }), 0, 0.98 + i * 0.44, 0))
  const cone = k.cone(0.32, 0.9, '#d98148', A)
  cone.rotation.x = Math.PI
  cone.position.y = 0.9
  const object = k.group(cone, ...scoops)
  object.scale.setScalar(size)
  return { object, scoops }
}

export function makeCart(k: Kit) {
  const g = k.group(k.at(k.box(2.1, 0.95, 1.15, '#c92fa0', A), 0, 0.95, 0), k.at(k.box(2.3, 0.14, 1.35, '#fff8e8', A), 0, 1.48, 0))
  for (const s of [-1, 1]) {
    g.add(k.at(k.cyl(0.05, 0.05, 1.4, '#fff8e8', A), s * 0.95, 1.5, -0.4))
    const wheel = k.at(k.cyl(0.42, 0.42, 0.14, '#3f94d6', A), s * 0.62, 0.42, 0.52, Math.PI / 2, 0, 0)
    g.add(wheel, k.at(k.ball(0.13, '#ffd21f', A), s * 0.62, 0.42, 0.68))
  }
  for (let i = 0; i < 5; i++) g.add(k.at(k.box(0.52, 0.1, 1.5, i % 2 ? '#fff8e8' : '#e9806e', A), (i - 2) * 0.52, 2.95, 0.05, 0.22, 0, 0))
  const face = k.face(1, 'happy', { eyes: 'dot', cheeks: '#ff9db0', ink: '#fff8e8' })
  g.add(k.at(face, 0, 1.05, 0.59))
  const sign = makeCone(k, 1.25)
  g.add(k.at(sign.object, 0, 3.0, 0, 0, 0, 0.08))
  return { object: g, face }
}

/** Bakes the positions of several small meshes into one geometry, so `kit.many` can repeat it. */
export function bakeTogether(...parts: Mesh[]): BufferGeometry {
  return mergeGeometries(parts.map((m) => {
    m.updateMatrix()
    const g = m.geometry.clone().applyMatrix4(m.matrix)
    m.geometry.dispose()
    m.material = []
    return g.index ? g.toNonIndexed() : g
  }))
}
/** Copies the placement of scattered markers into kit.many. */
export const like = (spots: Object3D[]) => (i: number, o: Object3D) => {
  o.position.copy(spots[i].position)
  o.quaternion.copy(spots[i].quaternion)
  o.scale.copy(spots[i].scale)
}
