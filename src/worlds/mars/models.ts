import { type BufferGeometry, type ColorRepresentation, Group, type Mesh, type Object3D } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { CrayonOpts } from '../../art/crayon'
import type { Face, Mood } from '../../art/face'
import type { Kit } from '../../art/kit'
import { getLang, type L, t } from '../../core/i18n'

export const C = {
  coral: '#e9806e', deep: '#cf5f55', peach: '#f4ad8f', brown: '#d98148', pink: '#fbd3c4', magenta: '#c92fa0', yellow: '#ffd21f', green: '#9ccf4a',
}
const A = { always: true } as const

/** Melts several positioned shapes into one geometry: one draw call instead of many. */
export function melt(...parts: Mesh[]): BufferGeometry {
  return mergeGeometries(parts.map((m) => {
    m.updateMatrix()
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    g.deleteAttribute('uv')
    return g.applyMatrix4(m.matrix)
  }))
}
export const fuse = (kit: Kit, color: ColorRepresentation, o: CrayonOpts, ...parts: Mesh[]) => kit.mesh(melt(...parts), color, o)

/** Many copies of one geometry, standing where the (invisible) `spots` stand. */
export function crowd(kit: Kit, geo: BufferGeometry, color: ColorRepresentation, spots: Object3D[], o: CrayonOpts = {}, tint?: (i: number) => ColorRepresentation) {
  return kit.many(geo, spots.length, color, (i, d) => {
    d.position.copy(spots[i].position)
    d.quaternion.copy(spots[i].quaternion)
    d.scale.copy(spots[i].scale)
    return tint?.(i)
  }, o)
}

/** Small green Martian: 0.9 tall plus antennae. Origin between the boots, faces +Z. */
export class Martian extends Group {
  readonly face: Face
  constructor(kit: Kit, mood: Mood = 'happy') {
    super()
    const body = kit.at(kit.ball(0.36, C.green), 0, 0.5, 0)
    body.scale.set(1, 1.14, 0.95)
    this.add(fuse(kit, C.green, A, body, ...[-1, 1].flatMap((s) => [
      kit.tube([[s * 0.1, 0.8, 0], [s * 0.14, 1.1, 0], [s * 0.27, 1.42, 0.03]], 0.035, C.green),
      kit.at(kit.capsule(0.055, 0.16, C.green), s * 0.4, 0.48, 0.04, 0, 0, s * 0.9),
    ])))
    this.add(fuse(kit, C.yellow, A, ...[-1, 1].map((s) => kit.at(kit.ball(0.12, C.yellow), s * 0.28, 1.5, 0.03))))
    this.add(fuse(kit, C.magenta, A, ...[-1, 1].map((s) => {
      const b = kit.at(kit.ball(0.14, C.magenta), s * 0.17, 0.1, 0.07)
      b.scale.set(0.95, 0.75, 1.3)
      return b
    })))
    this.face = kit.face(0.72, mood, { eyes: 'dot', cheeks: '#ff8fae' }, 0.372)
    this.face.position.y = 0.52
    this.face.scale.y = 1.1
    this.add(this.face)
  }
}

/** A striped sock on a stick that pretends to be a Martian. Its twigs are brown and its bobbles orange. */
export function sockPuppet(kit: Kit) {
  const g = kit.group(sock(kit))
  g.add(fuse(kit, '#a4622f', A, ...[-1, 1].map((s) => kit.tube([[s * 0.06, 0.75, 0], [s * 0.2, 1.05, 0], [s * 0.12, 1.4, 0]], 0.03, C.brown))))
  g.add(fuse(kit, '#f08a24', A, ...[-1, 1].map((s) => kit.at(kit.box(0.2, 0.2, 0.2, C.brown), s * 0.12, 1.45, 0, 0.5, 0.4, s))))
  const face = kit.face(0.6, 'silly', { eyes: 'dot' }, 0.27)
  face.position.y = 0.68
  g.add(face)
  return g
}
function sock(kit: Kit) {
  const y = [0.12, 0.36, 0.6, 0.84]
  return kit.group(
    fuse(kit, '#fff3e6', A, kit.at(kit.cyl(0.25, 0.25, 0.82, '#fff'), 0, 0.08, 0), kit.at(kit.ball(0.25, '#fff'), 0, 0.9, 0)),
    fuse(kit, C.magenta, A, ...y.slice(0, 3).map((v) => kit.at(kit.cyl(0.265, 0.265, 0.11, '#fff'), 0, v, 0))),
  )
}

/** Mars's sign. Redraws itself when the language changes. */
export class Sign extends Group {
  private lang = ''
  private label?: Mesh
  constructor(private kit: Kit, private text: L, private w = 2.1, postH = 0.75, private heart = false) {
    super()
    const y = postH + 0.42
    this.add(kit.at(kit.cyl(0.07, 0.08, postH + 0.3, '#a4622f', A), 0, 0, 0))
    this.add(kit.at(kit.box(w, 0.86, 0.14, C.yellow, { ...A, lumpy: 0.05 }), 0, y, 0.04))
    this.userData.y = y
    this.refresh()
  }
  refresh() {
    if (this.lang === getLang()) return
    this.lang = getLang()
    this.label?.removeFromParent()
    this.label = this.kit.at(this.kit.sticker(this.w * 0.96, 0.8, (g, W, H) => {
      g.fillStyle = '#23202a'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const text = this.heart ? '♥' : t(this.text)
      let px = H * 0.62
      do g.font = `800 ${(px -= 2)}px 'Shantell Sans Variable', 'Comic Sans MS', cursive`
      while (g.measureText(text).width > W * 0.9)
      if (this.heart) g.fillStyle = '#e94f8b'
      g.fillText(text, W / 2, H * 0.54)
    }, 160), 0, this.userData.y, 0.15)
    this.add(this.label)
  }
}
export const WELCOME: L = { en: 'WELCOME!', bg: 'ДОБРЕ ДОШЛИ!' }

/** The lost things in the sand. Each stands on y = 0, faces +Z and is at most 0.35 deep on either side. */
export const LOST: ((kit: Kit) => Object3D)[] = [
  function stripySock(kit) {
    const f = kit.face(0.55, 'sleepy', { eyes: 'dot' }, 0.28)
    f.position.y = 0.86
    return kit.group(sock(kit), fuse(kit, C.magenta, A, kit.at(kit.capsule(0.22, 0.3, '#fff'), 0.22, 0.2, 0.02, 0, 0, 1.4)), f)
  },
  function duck(kit) {
    const body = kit.at(kit.ball(0.46, C.yellow, A), -0.06, 0.38, 0), id = body.material
    body.scale.set(1.15, 0.8, 0.72)
    const head = kit.at(kit.ball(0.32, C.yellow, A), 0.12, 0.92, 0.04), beak = kit.at(kit.ball(0.15, '#f08a24', A), 0.12, 0.84, 0.36)
    head.material = id
    beak.scale.set(1.3, 0.5, 0.9)
    const wing = kit.at(kit.ball(0.22, '#ffe777', A), -0.18, 0.4, 0.28)
    wing.scale.set(1.2, 0.8, 0.4)
    return kit.group(body, head, wing, kit.at(kit.face(0.6, 'happy', { eyes: 'dot' }, 0.33), 0.12, 0.98, 0.04), beak)
  },
  teapot,
  function boot(kit) {
    const blue = '#3f94d6'
    return kit.group(
      fuse(kit, blue, A, kit.at(kit.cyl(0.29, 0.25, 0.85, blue), -0.12, 0.2, 0), kit.at(kit.capsule(0.24, 0.45, blue), 0.12, 0.27, 0, 0, 0, Math.PI / 2)),
      kit.at(kit.cyl(0.35, 0.33, 0.16, '#fff3e6', A), -0.12, 1, 0), kit.at(kit.box(0.98, 0.1, 0.5, '#2a2730', A), 0.12, 0.05, 0),
      kit.at(kit.face(0.5, 'wink', { eyes: 'dot' }, 0.3), -0.12, 0.66, 0),
    )
  },
  function spoon(kit) {
    const bowl = kit.at(kit.ball(0.36, '#b9c3d6', A), 0, 1.02, 0)
    bowl.scale.set(0.9, 1.15, 0.4)
    return kit.group(kit.at(kit.capsule(0.075, 0.75, '#b9c3d6', A), 0, 0.42, 0), bowl, kit.at(kit.face(0.62, 'silly', { eyes: 'dot' }), 0, 1.04, 0.16))
  },
]
export function teapot(kit: Kit) {
  const c = '#8fd0ea'
  const f = kit.at(kit.face(0.62, 'happy', { eyes: 'dot', cheeks: '#ff8fae' }, 0.43), 0, 0.42, 0)
  return kit.group(
    fuse(kit, c, A, kit.lathe([[0, 0], [0.26, 0], [0.42, 0.24], [0.42, 0.46], [0.24, 0.72], [0, 0.74]], c),
      kit.tube([[0.34, 0.3, 0], [0.58, 0.42, 0], [0.68, 0.72, 0]], 0.08, c), kit.at(kit.ring(0.2, 0.055, c), -0.48, 0.42, 0)),
    fuse(kit, C.magenta, A, kit.at(kit.cyl(0.05, 0.27, 0.12, c), 0, 0.72, 0), kit.at(kit.ball(0.09, c), 0, 0.9, 0)), f,
  )
}
