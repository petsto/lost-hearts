import { Group } from 'three'
import { freshId } from '../../art/crayon'
import type { Kit } from '../../art/kit'
import type { Speaker } from '../../game/ui'

export const C = {
  base: '#7fd4d2', pale: '#c9f1ef', deep: '#3aa9b0', ice: '#e4fbfa', snow: '#fdfcf7', lilac: '#b9a7e8', scarf: '#c92fa0', carrot: '#f3a043', coal: '#3a2f3a',
  wood: '#e2ab6b', brown: '#a4622f',
}
export const URANUS: Speaker = { name: { en: 'Uranus', bg: 'Уран' }, color: '#2f9e9e', voice: 170, face: {} }
export const BOBO: Speaker = { name: { en: 'Bobo the snowman', bg: 'Снежният човек Бобо' }, color: '#8a76c9', voice: 320, face: { eyes: 'dot', cheeks: '#f59ab0' } }
export const PENKA: Speaker = { name: { en: 'Coach Donka', bg: 'Треньорката Донка' }, color: '#3aa9b0', voice: 520, face: { eyes: 'dot', cheeks: '#f3a043' } }

/** The pond is a painted circle around this spot. Sizes in units. */
export const POND = { lat: 0, lon: 90, r: 6.7, edge: 6.4 }
const A = { always: true } as const

/** Three snowballs in a row along X, head at +X, proudly "standing". */
export function snowman(kit: Kit) {
  const o = new Group(), head = new Group(), id = freshId()
  o.add(kit.at(kit.ball(0.74, C.snow, { ...A, id, lumpy: 0.06 }), -1.15, 0.68, 0), kit.at(kit.ball(0.58, C.snow, { ...A, id: (id + 0.1) % 1, lumpy: 0.06 }), -0.05, 0.56, 0))
  for (const [x, z] of [[-1.3, 0.72], [-0.95, 0.72], [-0.12, 0.58]]) o.add(kit.at(kit.ball(0.075, C.coal, A), x, 0.72, z))
  // twig arms: one waves at the sky, one pokes the ground
  o.add(kit.tube([[0, 1.05, 0.05], [0.05, 1.5, 0.1], [0.28, 1.85, 0.12]], 0.05, C.brown, A), kit.tube([[0.04, 1.5, 0.1], [-0.15, 1.75, 0.12]], 0.04, C.brown, A))
  o.add(kit.tube([[-0.1, 0.4, 0.5], [0.05, 0.2, 0.95], [0.2, 0.06, 1.2]], 0.05, C.brown, A))
  const scarf = kit.at(kit.ring(0.43, 0.13, C.scarf, A), 0.46, 0.56, 0, 0, Math.PI / 2, 0)
  o.add(scarf, kit.tube([[0.46, 0.75, 0.42], [0.5, 0.5, 0.72], [0.4, 0.2, 0.85], [0.5, 0.08, 1.1]], 0.12, C.scarf, A))
  head.position.set(0.92, 0.58, 0)
  head.add(kit.ball(0.47, C.snow, { ...A, id: (id + 0.2) % 1 }))
  // his "up" points along the ground
  const front = new Group()
  front.rotation.z = -Math.PI / 2
  const face = kit.face(0.78, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }, 0.485)
  face.position.y = -0.03
  const nose = kit.at(kit.cone(0.08, 0.36, C.carrot, A), 0, 0.06, 0.44, Math.PI / 2)
  const hat = kit.at(kit.group(kit.cyl(0.25, 0.31, 0.4, C.lilac, A), kit.cyl(0.46, 0.46, 0.06, C.lilac, A)), 0, 0.4, -0.05, -0.2, 0, 0.1)
  front.add(face, nose, hat)
  head.add(front)
  o.add(head)
  return { o, face, nose, head }
}

/** Round penguin. `lie(1)` = on her tummy, `lie(0)` = standing up. */
export function penguin(kit: Kit) {
  const o = new Group(), body = new Group(), head = new Group()
  const belly = kit.at(kit.ball(0.52, C.snow, A), 0, -0.06, 0.2)
  const coat = kit.ball(0.6, '#4a4152', A)
  coat.scale.set(1, 1.12, 0.95)
  belly.scale.set(0.88, 1.05, 0.95)
  body.add(coat, belly)
  for (const s of [-1, 1]) {
    const wing = kit.at(kit.ball(0.3, '#4a4152', A), s * 0.66, 0.02, 0, 0, 0, s * 0.55)
    wing.scale.set(0.38, 1.25, 0.7)
    const foot = kit.at(kit.ball(0.2, C.carrot, A), s * 0.24, -0.66, 0.16)
    foot.scale.set(0.9, 0.4, 1.4)
    body.add(wing, foot)
    head.add(kit.at(kit.ball(0.15, C.lilac, A), s * 0.42, 0.02, 0))
  }
  head.position.set(0, 0.76, 0.06)
  head.add(kit.ball(0.42, '#4a4152', A), kit.at(kit.ring(0.43, 0.045, C.lilac, A), 0, 0.02, 0))
  const mask = kit.at(kit.ball(0.37, C.snow, A), 0, -0.03, 0.1)
  head.add(mask)
  const face = kit.face(0.62, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }, 0.385)
  face.position.set(0, -0.01, 0.1)
  head.add(face, kit.at(kit.cone(0.1, 0.26, C.carrot, A), 0, 0.03, 0.44, Math.PI / 2))
  body.add(head)
  o.add(body)
  const lie = (k: number) => {
    body.rotation.x = k * 1.42
    body.position.y = 0.72 - k * 0.14
    head.rotation.x = -k * 1.25
  }
  lie(1)
  return { o, face, body, lie }
}

/** A striped sock. Opening at the top, toe towards +X, sole at y = 0, about 2.6 tall. */
export function sock(kit: Kit, face = true) {
  const o = new Group(), r = 0.46
  o.add(kit.tube([[-0.1, 2.5, 0], [0, 1.6, 0], [0, 0.85, 0], [0.35, 0.5, 0], [1.05, 0.46, 0]], r, C.scarf, A))
  for (const [y, h] of [[1, 0.2], [1.42, 0.62], [2.18, 0.16]]) o.add(kit.at(kit.cyl(r * 1.13, r * 1.13, h, C.snow, A), -(y - 1) * 0.05, y, 0, 0, 0, 0.05))
  o.add(kit.at(kit.ring(r, 0.13, C.lilac, A), -0.1, 2.5, 0, Math.PI / 2), kit.at(kit.ball(r * 1.03, C.lilac, A), 1.08, 0.46, 0), kit.at(kit.ball(r * 1.04, C.lilac, A), -0.02, 0.55, 0))
  if (face) o.add(kit.at(kit.face(0.8, 'silly', { eyes: 'dot' }, 0.57), -0.02, 1.76, 0, 0, 0.35, 0))
  return o
}

/** Uranus' pillow: soft, magenta, asleep, and very bouncy. */
export function pillow(kit: Kit) {
  const o = new Group(), cloth = kit.box(2, 0.7, 1.5, '#f58fb0', { lumpy: 0.12, ...A })
  o.add(kit.at(cloth, 0, 0.3, 0))
  for (const x of [-1, 1]) for (const z of [-0.75, 0.75]) o.add(kit.at(kit.ball(0.17, C.scarf, A), x, 0.32, z))
  const face = kit.face(1.3, 'sleepy', { eyes: 'dot', cheeks: '#fff' })
  o.add(kit.at(face, 0, 0.7, 0.05, -Math.PI / 2, 0, 0))
  return { o, face }
}

/** Uranus' sleepy nightcap. */
export function nightcap(kit: Kit) {
  const o = new Group()
  o.add(kit.tube([[0, 0, 0], [0, 0.9, 0], [0.35, 1.9, 0], [1.2, 2.35, 0], [2.05, 1.9, 0], [2.35, 1.1, 0]], 1.15, C.lilac, { taper: 0.84 }))
  o.add(kit.at(kit.ring(1.15, 0.34, C.snow, { lumpy: 0 }), 0, 0.25, 0, Math.PI / 2), kit.at(kit.ball(0.46, C.snow, { lumpy: 0.25 }), 2.38, 0.9, 0))
  return o
}

export function igloo(kit: Kit) {
  const o = new Group(), dome = new Group(), R = 0.95
  dome.add(kit.lathe(Array.from({ length: 9 }, (_, i): [number, number] => [Math.max(0.001, Math.cos((i / 8) * 1.5708) * R), Math.sin((i / 8) * 1.5708) * R]), '#8fd0ef', A))
  dome.add(kit.at(kit.ring(R * 0.9, 0.03, C.snow, A), 0, R * 0.44, 0, Math.PI / 2))
  const door = kit.at(kit.cyl(0.42, 0.42, 0.5, '#3f63c9', A), 0, 0.06, 0.62, Math.PI / 2)
  dome.add(door)
  const face = kit.face(0.95, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }, R * 1.02)
  face.rotation.x = -0.95
  dome.add(face)
  const feet = [-1, 1].map((s) => {
    const f = kit.at(kit.group(kit.cyl(0.07, 0.07, 0.4, C.carrot, A), kit.at(kit.ball(0.2, C.carrot, A), 0, 0.02, 0.1)), s * 0.4, 0, 0.5)
    f.visible = false
    return f
  })
  o.add(dome, ...feet, kit.at(kit.halo(3.4, '#ffd21f'), 0, 0.5, 0))
  return { o, dome, face, feet }
}

/** A tree that is very sure it grows upwards. */
export function lazyTree(kit: Kit, seed: number, leaf: string) {
  const t = kit.tree({ h: 3, style: 'pine', seed, leaf })
  t.position.set(-1.1, 0.86, 0)
  t.rotation.z = -Math.PI / 2
  const snow = kit.at(kit.ball(0.5, C.snow, { lumpy: 0.25, seed }), -1.1, 0.05, 0)
  return kit.group(kit.at(kit.cyl(0.2, 0.26, 1.05, C.brown), -1.1, 0, 0), snow, t)
}

export function lolly(kit: Kit, i: number) {
  const g = new Group(), c = [C.base, C.lilac, '#f58fb0', '#ffd21f'][i % 4]
  const top = kit.group(kit.capsule(0.55, 1.1, c, { press: 0.1 }), kit.at(kit.face(0.72, i % 3 ? 'sleepy' : 'happy', { eyes: 'dot', cheeks: '#fff' }, 0.6), 0, 0.2, 0))
  top.position.y = 2
  g.add(kit.cyl(0.1, 0.1, 1.3, C.wood), top)
  g.rotation.z = i % 2 ? 0.5 : -0.5
  return kit.group(g, kit.at(kit.ball(0.45, C.snow, { lumpy: 0.3, seed: i + 1 }), 0, 0, 0))
}

