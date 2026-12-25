import { ConeGeometry, Shape, type Object3D } from 'three'
import { type CrayonOpts, freshId } from '../../art/crayon'
import type { Face, Mood } from '../../art/face'
import type { Kit } from '../../art/kit'

export const C = {
  peach: '#ffb27a', orange: '#f3a043', lilac: '#b89ae6', mint: '#4fd0c4', coral: '#e9806e', cream: '#ffe6c4',
  magenta: '#c92fa0', yellow: '#ffd21f', red: '#e2453a', white: '#fffaf0', wood: '#c98a4b', ink: '#23202a', pink: '#f58fb0',
}
const ALWAYS: CrayonOpts = { always: true }

export function lolly(kit: Kit) {
  return kit.group(
    kit.at(kit.capsule(0.19, 0.16, C.pink, ALWAYS), 0, 0.18, 0),
    kit.at(kit.cyl(0.195, 0.2, 0.24, C.yellow, ALWAYS), 0, -0.14, 0),
    kit.at(kit.box(0.09, 0.3, 0.06, C.wood, ALWAYS), 0, -0.28, 0),
  )
}

export function bolt(kit: Kit) {
  return kit.cutout([[0.1, 0.56], [-0.3, -0.06], [-0.03, -0.06], [-0.13, -0.56], [0.31, 0.12], [0.04, 0.12], [0.3, 0.56]], 0.16, '#28c7b7', { always: true, glow: '#ffffff' })
}

/** Striped sunshade, open side down. Pole stands on y = 0. */
export function parasol(kit: Kit, a: string, b: string, h = 3, r = 1.5, o: CrayonOpts = {}) {
  const wedge = new ConeGeometry(r, r * 0.55, 3, 1, true, 0, Math.PI / 4)
  const top = kit.many(wedge, 8, '#ffffff', (i, d) => {
    d.rotation.y = (i * Math.PI) / 4
    return i % 2 ? a : b
  }, { doubleSide: true, ...o })
  top.position.y = h - r * 0.27
  return kit.group(kit.cyl(0.07, 0.07, h, C.white, o), top, kit.at(kit.ball(0.13, C.red, o), 0, h + 0.05, 0))
}

export function freezer(kit: Kit, o: CrayonOpts = {}) {
  const g = kit.group(
    kit.at(kit.box(1.7, 1, 1, C.mint, o), 0, 0.62, 0),
    kit.at(kit.box(1.84, 0.2, 1.12, C.white, o), 0, 1.2, 0),
    kit.many(kit.ball(0.14, '#fff').geometry, 4, C.ink, (i, d) => void d.position.set(i % 2 ? 0.62 : -0.62, 0.1, i > 1 ? 0.35 : -0.35), o),
  )
  const face = kit.face(1.05, 'happy', { eyes: 'dot', cheeks: '#ff7f9e' })
  face.position.set(0, 0.62, 0.52)
  g.add(face)
  const cone = kit.at(lolly(kit), 0, 1.85, 0)
  cone.scale.setScalar(1.35)
  g.add(cone)
  return { o: g, face }
}

/** Giant shoe, side view towards +Z, toe towards +X, about 2.3 tall. */
export function sneaker(kit: Kit, withFace: boolean, o: CrayonOpts = {}) {
  const s = new Shape()
  s.moveTo(-1.3, 0.3)
  s.bezierCurveTo(-1.5, 1, -1.35, 1.6, -1.3, 2.15)
  s.quadraticCurveTo(-0.9, 1.95, -0.4, 2.2)
  s.bezierCurveTo(-0.2, 1.5, 0.3, 1.25, 0.9, 1.15)
  s.bezierCurveTo(1.6, 1.05, 1.75, 0.7, 1.65, 0.3)
  const g = kit.group(
    kit.cutout(s, 0.85, C.magenta, { bevel: 0.16, ...o }),
    kit.at(kit.cutout([[-1.42, 0], [1.74, 0], [1.84, 0.36], [-1.5, 0.36]], 1.15, C.white, { bevel: 0.08, ...o }), 0, 0.06, 0),
    kit.at(kit.star(0.34, C.yellow, { depth: 0.08, ...o }), 0.98, 0.68, 0.58),
    kit.many(kit.capsule(0.075, 0.72, '#fff').geometry, 3, C.yellow, (i, d) => {
      d.position.set(-0.16 + i * 0.34, 1.86 - i * 0.29, 0)
      d.rotation.x = Math.PI / 2
    }, o),
  )
  let face: Face | undefined
  if (withFace) {
    face = kit.face(1.15, 'silly', { eyes: 'dot', cheeks: '#ff9db0' })
    face.position.set(-0.55, 1.12, 0.6)
    g.add(face)
  }
  return { o: g, face }
}

/** The moving parts of a mailbox; post and box are drawn for all of them at once. */
export function mailbox(kit: Kit) {
  const flag = kit.at(kit.cutout([[-0.04, 0], [0.04, 0], [0.04, 0.36], [0.36, 0.48], [0.04, 0.62], [-0.04, 0.62]], 0.05, C.yellow), 0.5, 1.45, 0)
  const face = kit.at(kit.face(0.72, 'happy', { eyes: 'dot' }), 0, 1.55, 0.52)
  return { o: kit.group(flag, face), flag, face }
}
export function mailboxBody(kit: Kit) {
  const s = new Shape()
  s.moveTo(-0.42, 0)
  s.lineTo(0.42, 0)
  s.lineTo(0.42, 0.55)
  s.bezierCurveTo(0.42, 1.12, -0.42, 1.12, -0.42, 0.55)
  return kit.cutout(s, 0.8, '#fff', { bevel: 0.09 })
}

/** Four sails and a hub, 2.4 above the ground. */
export function pinwheel(kit: Kit) {
  const cols = [C.magenta, C.yellow, C.mint, C.orange]
  const blade = kit.cutout([[0, 0], [1, 0.02], [0.62, 0.6]], 0.07, '#fff', { bevel: 0.02 }).geometry
  const wheel = kit.many(blade, 4, '#ffffff', (i, d) => {
    d.rotation.z = (i * Math.PI) / 2
    return cols[i]
  })
  wheel.position.set(0, 2.4, 0.16)
  return { o: kit.group(wheel), wheel }
}

/** Alarm clock. Hops inside its group, so the group itself can stand still. */
export function alarmClock(kit: Kit) {
  const body = kit.group(), id = freshId()
  const disc = kit.at(kit.cyl(0.78, 0.78, 0.5, C.yellow, { ...ALWAYS, id }), 0, 1.05, -0.25, Math.PI / 2)
  const dial = kit.at(kit.cyl(0.63, 0.63, 0.06, C.white, ALWAYS), 0, 1.05, 0.23, Math.PI / 2)
  const ticks = kit.at(kit.sticker(1.26, 1.26, (g, W) => {
    g.translate(W / 2, W / 2)
    g.strokeStyle = C.ink
    g.lineCap = 'round'
    for (let i = 0; i < 12; i++) {
      g.lineWidth = i % 3 ? 4 : 8
      g.beginPath()
      g.moveTo(0, -W * 0.45)
      g.lineTo(0, -W * (i % 3 ? 0.41 : 0.37))
      g.stroke()
      g.rotate(Math.PI / 6)
    }
  }), 0, 1.05, 0.31)
  const face = kit.at(kit.face(1.0, 'happy', { eyes: 'dot', cheeks: '#ff9db0' }), 0, 1.05, 0.33)
  const bells = kit.many(kit.ball(0.27, '#fff').geometry, 2, C.red, (i, d) => void d.position.set(i ? 0.47 : -0.47, 1.83, 0), ALWAYS)
  const hammer = kit.group(kit.cyl(0.035, 0.035, 0.36, C.ink, ALWAYS), kit.at(kit.ball(0.09, C.ink, ALWAYS), 0, 0.38, 0))
  hammer.position.y = 1.75
  const feet = kit.many(kit.capsule(0.13, 0.2, '#fff').geometry, 2, C.ink, (i, d) => {
    d.position.set(i ? 0.33 : -0.33, 0.14, 0.08)
    d.rotation.x = Math.PI / 2
  }, ALWAYS)
  const legs = kit.many(kit.cyl(0.05, 0.05, 0.3, '#fff').geometry, 2, C.ink, (i, d) => void d.position.set(i ? 0.33 : -0.33, 0.14, 0), ALWAYS)
  body.add(disc, dial, ticks, face, bells, hammer, legs, feet)
  return { o: kit.group(body), body, face, hammer }
}

export function envelope(kit: Kit, w: number, o: CrayonOpts = ALWAYS) {
  const h = w * 0.66
  const flap = kit.sticker(w, h, (g, W, H) => {
    g.strokeStyle = C.ink
    g.lineWidth = W * 0.022
    g.lineCap = g.lineJoin = 'round'
    g.beginPath()
    g.moveTo(W * 0.04, H * 0.05)
    g.lineTo(W * 0.5, H * 0.58)
    g.lineTo(W * 0.96, H * 0.05)
    g.stroke()
  })
  flap.position.z = w * 0.055
  return kit.group(kit.box(w, h, w * 0.1, C.white, o), flap, kit.at(kit.heart(w * 0.11, '#f0668d', { ...o, face: false, string: false }), 0, -h * 0.1, w * 0.06))
}

export function tortoise(kit: Kit) {
  const skin = '#ffcf9e', id = freshId()
  const shell = kit.at(kit.ball(0.85, '#7fb93e', ALWAYS), 0, 0.62, -0.1)
  shell.scale.set(1, 0.82, 1.15)
  const spots = kit.many(kit.ball(0.2, '#fff').geometry, 7, '#5d9a34', (i, d) => {
    const a = (i / 6) * Math.PI * 2, up = i === 6 ? 0.98 : 0.55, k = Math.sqrt(1 - up * up)
    d.position.set(Math.cos(a) * k * 0.82, 0.62 + up * 0.67, -0.1 + Math.sin(a) * k * 0.94)
    d.scale.set(1, 0.55, 1)
  }, ALWAYS)
  const legs = kit.many(kit.capsule(0.2, 0.2, '#fff').geometry, 4, skin, (i, d) => void d.position.set(i % 2 ? 0.56 : -0.56, 0.26, i > 1 ? 0.5 : -0.65), ALWAYS)
  const head = kit.group(
    kit.at(kit.capsule(0.2, 0.4, skin, { ...ALWAYS, id }), 0, -0.3, -0.1, 0.4),
    kit.ball(0.42, skin, { ...ALWAYS, id }),
  )
  const face = kit.face(0.78, 'happy', { eyes: 'dot', cheeks: '#ff9db0' }, 0.43)
  const cap = freshId()
  const visor = kit.at(kit.cyl(0.36, 0.36, 0.06, '#3b8fd1', { ...ALWAYS, id: cap }), 0, 0.27, 0.16, 0.15)
  head.add(face, visor, kit.at(kit.cyl(0.4, 0.34, 0.26, '#3b8fd1', { ...ALWAYS, id: cap }), 0, 0.28, -0.04), kit.at(kit.ball(0.08, C.yellow, ALWAYS), 0, 0.42, 0.33))
  head.position.set(0, 1.12, 1.02)
  const post = kit.at(envelope(kit, 1.5), 0, 1.78, -0.35, -0.25)
  return { o: kit.group(shell, spots, legs, head, post), face, head, post }
}

/** Fluffy sleeping slippers, a pair. */
export function slippers(kit: Kit) {
  const body = kit.many(kit.capsule(0.27, 0.5, '#fff').geometry, 2, '#ff9ccb', (i, d) => {
    d.position.set(i ? 0.34 : -0.34, 0.24, 0)
    d.rotation.x = Math.PI / 2
  }, ALWAYS)
  const fluff = kit.many(kit.ball(0.2, '#fff', { lumpy: 0.5 }).geometry, 6, C.white, (i, d) => void d.position.set((i < 3 ? -0.34 : 0.34) + ((i % 3) - 1) * 0.17, 0.45, -0.12), ALWAYS)
  const faces: Object3D[] = [-0.34, 0.34].map((x) => kit.at(kit.face(0.5, 'sleepy' as Mood, { eyes: 'dot', cheeks: '#e94fb0' }, 0), x, 0.36, 0.53, -0.35))
  return kit.group(body, fluff, ...faces)
}

export function letters(kit: Kit, text: string, size: number, color: string) {
  return kit.sticker(size * Math.max(1, text.length * 0.62), size, (g, W, H) => {
    g.font = `800 ${H * 0.82}px "Shantell Sans Variable", sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    g.lineWidth = H * 0.13
    g.strokeStyle = C.ink
    g.strokeText(text, W / 2, H * 0.54)
    g.fillStyle = color
    g.fillText(text, W / 2, H * 0.54)
  })
}
