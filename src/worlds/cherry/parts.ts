import { Group, type Mesh, type Object3D } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { freshId } from '../../art/crayon'
import type { Face, Mood } from '../../art/face'
import type { Kit, ShapeOpts } from '../../art/kit'
import type { L } from '../../core/i18n'
import type { Speaker } from '../../game/ui'

export const C = {
  skin: '#c92fa0', deep: '#96207a', light: '#f06ac4', blush: '#ffc4e6', leaf: '#7fb93e', darkLeaf: '#4f8a2a', stem: '#a4622f', yellow: '#ffd21f',
  white: '#fff6fb', pip: '#f3d9a4', blue: '#3f94d6', basket: '#d98148', jam: '#e0245e',
} as const
const A = { always: true } as const

/** "One half… – …other half": keeps the leading dots on the same line as their word. */
const glue = (s: string) => s.replace(/(^|\s)…(?=\S)/g, '$1…\u2060')
export const tr = (en: string, bg: string): L => ({ en: glue(en), bg: glue(bg) })

export const TWINS: Speaker = { name: tr('Cheri & Rosi', 'Чери и Роси'), color: C.skin, face: { eyes: 'dot', lashes: true, cheeks: '#ff8fc8' }, voice: 580 }
export const CHERI: Speaker = { name: tr('Cheri', 'Чери'), color: C.skin, face: { eyes: 'dot', lashes: true, cheeks: '#ffd21f' }, voice: 520 }
export const ROSI: Speaker = { name: tr('Rosi', 'Роси'), color: C.skin, face: { eyes: 'dot', lashes: true, cheeks: '#8fd0ef' }, voice: 640 }
export const GRANDPA: Speaker = { name: tr('Grandpa Pip', 'Дядо Костилко'), color: C.pip, face: { eyes: 'dot' }, voice: 230 }

/** Melts several shapes of one colour into a single draw call. */
export function fuse(kit: Kit, color: string, parts: Mesh[], o: ShapeOpts = {}) {
  const geo = mergeGeometries(parts.map((m) => {
    m.updateMatrix()
    const g = m.geometry.clone().applyMatrix4(m.matrix)
    m.geometry.dispose()
    return g
  }))
  return kit.mesh(geo, color, o)
}

/** A cherry tree in bloom. */
export function blossomTree(kit: Kit, h: number, color: string, seed: number) {
  const puffs = [[0, 0.74, 0, 0.27], [0.2, 0.6, 0.05, 0.18], [-0.19, 0.64, -0.04, 0.17]]
  return kit.group(
    kit.cyl(h * 0.045, h * 0.07, h * 0.6, C.stem),
    fuse(kit, color, puffs.map(([x, y, z, r], i) => kit.at(kit.ball(h * r, color, { lumpy: 0.3, seed: seed + i }), x * h, y * h, z * h))),
  )
}

/** Flat green leaf lying along +X, starting at the origin. */
export function leaf(kit: Kit, size: number, o: { always?: boolean } = {}) {
  const g = new Group(), blade = kit.at(kit.ball(size, C.leaf, o), size, 0, 0)
  blade.scale.set(1, 0.16, 0.5)
  g.add(blade, kit.tube([[0, size * 0.1, 0], [size, size * 0.18, 0], [size * 1.8, size * 0.08, 0]], size * 0.05, C.darkLeaf, o))
  return g
}

/** One of the twin sisters: a round cherry with a bow. Stands on y = 0, faces +Z, about 2.2 tall. */
export function twin(kit: Kit, bow: string, side: 1 | -1, mood: Mood = 'happy') {
  const g = new Group(), r = 0.8
  const ball = kit.at(kit.ball(r, C.skin, A), 0, 0.95, 0)
  ball.scale.set(1.06, 0.96, 1)
  g.add(ball)
  const face = kit.face(1.3, mood, { eyes: 'dot', lashes: true, cheeks: '#ff8fc8' }, r * 1.04)
  face.position.y = 1.0
  face.scale.x = 1.04
  const heart = kit.at(kit.heartling(0.36, '#f7a3b5', r * 1.04), 0, 0.95, 0, 0.52, side * 0.42, 0)
  heart.scale.x = 1.04
  g.add(face, heart)
  g.add(kit.tube([[0, 1.62, 0], [side * 0.05, 2.0, 0], [side * 0.25, 2.35, 0]], 0.055, C.stem, A))
  g.add(kit.at(leaf(kit, 0.24, A), side * 0.08, 2.08, 0, 0, side > 0 ? 0.4 : Math.PI - 0.4, 0.3))
  const loops = [-1, 1].map((s) => {
    const loop = kit.at(kit.cone(0.17, 0.34, bow), side * -0.42 + s * 0.3, 1.63, 0.32, 0, 0, s * 1.35)
    loop.scale.z = 0.6
    return loop
  })
  const feet = [-1, 1].map((s) => {
    const foot = kit.at(kit.ball(0.2, bow), s * 0.34, 0.14, 0.2)
    foot.scale.set(0.9, 0.7, 1.35)
    return foot
  })
  g.add(fuse(kit, bow, loops, A), fuse(kit, '#1f1d24', feet, { ...A, press: 0.3 }))
  g.add(kit.at(kit.ball(0.12, bow, A), side * -0.42, 1.63, 0.34))
  return { group: g, face }
}

/** Grandpa Pip, a sleepy cherry stone. Standing on y = 0, about 2 tall with his hat. */
export function grandpa(kit: Kit) {
  const g = new Group(), body = kit.at(kit.ball(0.7, C.pip, A), 0, 0.82, 0)
  body.scale.set(0.86, 1.17, 0.86)
  const face = kit.face(1.0, 'sleepy', { eyes: 'dot', cheeks: '#f3a043' }, 0.7 * 1.03)
  face.scale.set(0.86, 1.17, 0.86)
  face.position.y = 0.86
  g.add(body, face)
  const id = freshId()
  for (const s of [-1, 1]) g.add(kit.tube([[0, 0.78, 0.66], [s * 0.2, 0.74, 0.7], [s * 0.46, 0.76, 0.56], [s * 0.66, 0.98, 0.48]], 0.12, '#ffffff', { ...A, id, taper: 0.7 }))
  const hat = new Group(), brim = freshId(), dome = kit.at(kit.ball(0.36, '#7a4a2b', { ...A, id: brim }), 0, 0.1, 0)
  hat.add(kit.cyl(0.56, 0.56, 0.08, '#7a4a2b', { ...A, id: brim }), dome, kit.cyl(0.38, 0.38, 0.15, C.yellow, A))
  hat.position.y = 1.54
  g.add(hat)
  return { group: g, face, hat }
}

export function jamJar(kit: Kit, withFace = false, jam: string = C.light) {
  const g = new Group()
  g.add(kit.lathe([[0, 0], [0.8, 0], [0.95, 0.15], [0.95, 1.2], [0.7, 1.45], [0.7, 1.6], [0, 1.6]], jam))
  g.add(kit.at(kit.cyl(0.82, 0.82, 0.3, C.yellow), 0, 1.55, 0))
  const cap = kit.at(kit.cyl(0.6, 1.02, 0.16, '#ffffff'), 0, 1.84, 0)
  const top = kit.at(kit.sticker(1.2, 1.2, (c, W, H) => gingham(c, W, H)), 0, 2.02, 0, -Math.PI / 2)
  g.add(cap, top)
  if (withFace) {
    const f = kit.face(1.25, 'happy', { eyes: 'dot', cheeks: '#fff' })
    f.position.set(0, 0.72, 0.99)
    g.add(f)
  } else g.add(kit.at(kit.sticker(0.9, 0.7, (c, W, H) => label(c, W, H)), 0, 0.7, 1.0))
  return g
}
export function gingham(c: CanvasRenderingContext2D, W: number, H: number) {
  c.beginPath()
  c.arc(W / 2, H / 2, W * 0.49, 0, 7)
  c.clip()
  c.fillStyle = '#fffdf6'
  c.fillRect(0, 0, W, H)
  c.fillStyle = 'rgba(224,36,94,.5)'
  for (let i = 0; i < 7; i += 2) {
    c.fillRect((i / 7) * W, 0, W / 7, H)
    c.fillRect(0, (i / 7) * H, W, H / 7)
  }
}
function label(c: CanvasRenderingContext2D, W: number, H: number) {
  c.fillStyle = '#fffdf6'
  c.strokeStyle = '#23202a'
  c.lineWidth = 5
  c.beginPath()
  c.rect(5, 6, W - 10, H - 12)
  c.fill()
  c.stroke()
  c.fillStyle = C.skin
  for (const [x, y] of [[0.36, 0.64], [0.62, 0.68]]) {
    c.beginPath()
    c.arc(W * x, H * y, H * 0.17, 0, 7)
    c.fill()
    c.beginPath()
    c.moveTo(W * x, H * (y - 0.15))
    c.quadraticCurveTo(W * x, H * 0.3, W * 0.6, H * 0.18)
    c.stroke()
  }
}

/** The giant cherry of The Big Roll. Centred on the origin. */
export const BIG = 1.6
export function giantCherry(kit: Kit) {
  const g = new Group()
  g.add(kit.ball(BIG, C.skin, A))
  const face: Face = kit.face(2.3, 'happy', { eyes: 'dot', cheeks: '#ff8fc8' }, BIG * 1.02)
  g.add(face, kit.at(kit.heartling(0.65, '#f7a3b5', BIG * 1.02), 0, 0, 0, 0.55, 0.4, 0))
  const shine = kit.at(kit.ball(0.36, C.blush, A), -0.75, 1.02, 0.86, 0, 0, 0.7)
  shine.scale.set(1.2, 0.6, 0.35)
  shine.lookAt(-3, 4.1, 3.4)
  g.add(shine)
  g.add(kit.tube([[0, 1.5, 0], [0.06, 1.95, 0], [0.3, 2.35, 0]], 0.1, C.stem, A), kit.at(leaf(kit, 0.4, A), 0.12, 2.05, 0, 0, 0.3, 0.2))
  return { group: g, face }
}

/** Two small cherries on one stem, about 0.7 tall. */
export function twinCherries(kit: Kit): Object3D {
  const pair = [-1, 1], blade = kit.at(kit.ball(0.15, C.leaf, A), 0.15, 0.46, 0, 0, 0, 0.35)
  blade.scale.set(1, 0.2, 0.55)
  return kit.group(
    fuse(kit, C.skin, pair.map((s) => kit.at(kit.ball(0.21, C.skin), s * 0.22, -0.2, 0)), { ...A, glow: '#ffd0ee' }),
    fuse(kit, C.darkLeaf, pair.map((s) => kit.tube([[s * 0.22, -0.02, 0], [s * 0.16, 0.2, 0], [0, 0.42, 0]], 0.028, C.leaf)), A),
    blade,
  )
}

export function jamBasket(kit: Kit) {
  const g = new Group()
  g.add(kit.lathe([[0, 0.05], [1.65, 0.05], [2.1, 1.25], [1.9, 1.25], [1.5, 0.25], [0, 0.25]], C.basket, A))
  const rim = kit.at(kit.ring(2.0, 0.2, '#f7a3cf', A), 0, 1.28, 0, Math.PI / 2)
  g.add(rim)
  g.add(kit.at(kit.ring(1.9, 0.07, '#a4622f', A), 0, 0.72, 0, Math.PI / 2))
  g.add(kit.at(kit.heart(0.42, C.yellow, { ...A, string: false }), 0, 0.72, 2.0, -0.35))
  return g
}
