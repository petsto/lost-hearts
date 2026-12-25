import { type BufferGeometry, ExtrudeGeometry, type Object3D } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Kit } from '../../art/kit'
import type { Speaker } from '../../game/ui'
import { META } from '../meta'

export const C = {
  magenta: '#c92fa0', pink: '#f58fb0', pale: '#ffd0e2', coral: '#e9806e', red: '#e2453a', yellow: '#ffd21f', ink: '#3a2f3a', leaf: '#7fb93e', cream: '#fff6e0',
}

export const HEART: Speaker = { name: META.heart.name, color: C.magenta, face: { lashes: true }, voice: 260 }
export const GRANNY: Speaker = { name: { en: 'Granny Yarn', bg: 'Баба Прежда' }, color: C.coral, face: { cheeks: '#ffb3c4' }, voice: 340 }
export const PRICKLES: Speaker = { name: { en: 'Prickles the cactus', bg: 'Кактусът Бодльо' }, color: C.leaf, face: { eyes: 'dot' }, voice: 200 }
export const MAILBOX: Speaker = { name: { en: 'The hug mailbox', bg: 'Пощата за гушки' }, color: C.magenta, face: { eyes: 'dot' }, voice: 420 }

/** Heart outline geometry, tip down, centred like kit.heart. */
export function heartGeo(kit: Kit, size: number, depth: number, bevel = 0.2 * size, curveSegments = 12): BufferGeometry {
  return new ExtrudeGeometry(kit.heartShape(size), { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: curveSegments < 6 ? 1 : 3, curveSegments }).translate(0, 0, -depth / 2)
}
/** Takes the geometry out of meshes and welds it together, so a decorated thing costs one draw call. */
export function weld(...parts: Object3D[]): BufferGeometry {
  const geos: BufferGeometry[] = []
  for (const p of parts) {
    p.updateMatrixWorld(true)
    p.traverse((o) => {
      const g = (o as unknown as { geometry?: BufferGeometry }).geometry
      if (!g) return
      const c = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(o.matrixWorld)
      for (const name of Object.keys(c.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'uv') c.deleteAttribute(name)
      if (!c.attributes.uv) c.setAttribute('uv', c.attributes.position.clone())
      if (c.attributes.uv.itemSize !== 2) c.deleteAttribute('uv')
      geos.push(c)
    })
  }
  if (geos.some((g) => !g.attributes.uv)) geos.forEach((g) => g.deleteAttribute('uv'))
  return mergeGeometries(geos)
}

/** A ball of wool. Granny's, and the runaway ones. */
export function yarnBall(kit: Kit, r: number, color: string, thread: string, tilts = [[0.3, 0.2, 1], [1.2, 0.5, 1], [0.7, 1.7, 1], [1.9, 1.1, 1]]) {
  const loops: Object3D[] = []
  for (const [x, y, s] of tilts) {
    loops.push(kit.at(kit.ring(r * 0.985 * s, r * 0.06, thread), 0, 0, 0, x, y, 0))
  }
  return kit.group(kit.ball(r, color, { always: true }), kit.mesh(weld(...loops), thread, { always: true }))
}

export function granny(kit: Kit) {
  const R = 1, g = kit.group(), body = yarnBall(kit, R, C.coral, '#f7b09c', [[0.25, 0, 1], [0.05, 0.2, 1], [1.05, 0.1, 1], [2.2, 0.15, 1]])
  body.position.y = R + 0.12
  const face = kit.face(1.25, 'happy', GRANNY.face, R * 1.09)
  face.position.y = R + 0.12
  const glasses = [-1, 1].map((s) => kit.at(kit.ring(0.235, 0.032, C.ink), Math.sin(s * 0.27) * 1.12, R + 0.18, Math.cos(0.27) * 1.12, 0, s * 0.27, 0))
  const nose = kit.at(kit.box(0.14, 0.05, 0.05, C.ink), 0, R + 0.2, 1.15)
  const needle = (s: number) => kit.group(kit.cyl(0.035, 0.035, 1.5, '#c98a4b', { always: true }), kit.at(kit.ball(0.11, C.yellow, { always: true }), 0, 1.52, 0))
  const needles = kit.group(kit.at(needle(1), -0.4, 1.75, -0.1, 0, 0, -0.55), kit.at(needle(-1), 0.4, 1.75, -0.1, 0, 0, 0.55))
  const feet = [-1, 1].map((s) => {
    const f = kit.at(kit.ball(0.24, C.magenta, { always: true }), s * 0.4, 0.14, 0.3)
    f.scale.set(1, 0.65, 1.4)
    return f
  })
  g.add(body, kit.mesh(weld(...glasses, nose), C.ink, { always: true }), needles, face, ...feet)
  return { object: g, face, needles }
}

// --- toys hidden inside the hearts of game 1, about 1 unit big, facing +Z ---
export const TOYS = ['banana', 'cherry', 'star', 'duck', 'sock'] as const
export type Toy = (typeof TOYS)[number]
export function toy(kit: Kit, kind: Toy): Object3D {
  if (kind === 'banana') {
    return kit.group(
      kit.tube([[0.28, 0.5, 0], [-0.12, 0.28, 0], [-0.26, -0.06, 0], [-0.06, -0.38, 0], [0.32, -0.5, 0]], 0.17, C.yellow),
      kit.at(kit.ball(0.12, '#8a5a2b'), 0.31, 0.53, 0), kit.at(kit.ball(0.12, '#8a5a2b'), 0.36, -0.52, 0),
    )
  }
  if (kind === 'cherry') {
    const leaf = kit.at(kit.ball(0.2, C.leaf), 0.26, 0.47, 0)
    leaf.scale.set(1.3, 0.6, 0.5)
    return kit.group(
      kit.at(kit.ball(0.29, C.red), -0.29, -0.25, 0), kit.at(kit.ball(0.29, C.red), 0.32, -0.32, 0),
      kit.mesh(weld(kit.tube([[-0.29, 0, 0], [-0.2, 0.28, 0], [0.04, 0.52, 0]], 0.045, C.leaf), kit.tube([[0.32, -0.06, 0], [0.24, 0.24, 0], [0.04, 0.52, 0]], 0.045, C.leaf)), '#5d9a34'), leaf,
    )
  }
  if (kind === 'star') return kit.star(0.58, '#3f94d6', { depth: 0.2 })
  if (kind === 'duck') {
    const body = kit.at(kit.ball(0.38, '#ffd93b'), 0.08, -0.22, 0)
    body.scale.set(1.2, 0.85, 0.8)
    const tail = kit.at(kit.cone(0.16, 0.3, '#ffd93b'), 0.42, -0.16, 0, 0, 0, -0.9)
    const beak = kit.at(kit.ball(0.15, '#f08a24'), -0.52, 0.2, 0.02)
    beak.scale.set(1.3, 0.55, 0.9)
    return kit.group(kit.mesh(weld(body, tail, kit.at(kit.ball(0.27, '#ffd93b'), -0.22, 0.26, 0)), '#ffd93b'), beak, kit.at(kit.ball(0.055, C.ink), -0.3, 0.33, 0.24))
  }
  return kit.group(
    kit.tube([[-0.14, 0.42, 0], [-0.14, 0, 0], [-0.08, -0.26, 0], [0.16, -0.36, 0], [0.38, -0.36, 0]], 0.2, '#8fd0a0'),
    kit.mesh(weld(kit.at(kit.ring(0.19, 0.05, C.coral), -0.14, 0.26, 0, 1.57), kit.at(kit.ring(0.19, 0.05, C.coral), -0.14, 0.05, 0, 1.57)), C.coral),
    kit.at(kit.ball(0.2, C.coral), 0.38, -0.36, 0), kit.at(kit.cyl(0.25, 0.25, 0.16, C.coral), -0.14, 0.42, 0),
  )
}
