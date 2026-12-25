import { BoxGeometry, CapsuleGeometry, Euler, ExtrudeGeometry, Group, type Object3D } from 'three'
import { freshId } from '../../art/crayon'
import type { Face, FaceStyle } from '../../art/face'
import type { Kit } from '../../art/kit'
import type { Player, Tools } from '../../game/api'

export const C = {
  butter: '#f2d675', honey: '#e8b456', cream: '#fbeeb8', orange: '#f3a043', coral: '#e9806e', lilac: '#b99be0', magenta: '#c92fa0', blue: '#3f94d6',
  ice: '#cfe8f5', plum: '#6b4a8a', dark: '#2b2733', white: '#ffffff',
}
export const HOOPS = [C.magenta, C.blue, C.orange, C.lilac, C.coral]
const A = { always: true } as const
const HALF = Math.PI / 2

/** The dandy: a monocle on a chain and a tiny curled moustache above his smile. */
export const SATURN_FACE: FaceStyle = {
  lashes: true,
  cheeks: '#f59ab0',
  extra(g) {
    g.lineCap = g.lineJoin = 'round'
    g.strokeStyle = '#23202a'
    g.lineWidth = 9
    for (const s of [-1, 1]) {
      g.beginPath()
      g.moveTo(256, 200)
      g.bezierCurveTo(256 + s * 14, 184, 256 + s * 34, 214, 256 + s * 58, 200)
      g.bezierCurveTo(256 + s * 70, 192, 256 + s * 62, 176, 256 + s * 52, 184)
      g.stroke()
    }
    g.strokeStyle = '#a86a12'
    g.lineWidth = 10
    g.beginPath()
    g.ellipse(374, 165, 62, 84, 0, 0, 7)
    g.stroke()
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(420, 224)
    g.bezierCurveTo(452, 262, 426, 300, 458, 350)
    g.stroke()
  },
}

/** A hoop lying flat: its axis is +Y. */
export function hoop(k: Kit, color: string, r = 0.8, tube = 0.1): Group {
  return k.group(k.at(k.ring(r, tube, color, A), 0, 0, 0, HALF))
}

export function donut(k: Kit): Group {
  const g = k.group(k.ring(0.27, 0.145, C.butter, A), k.at(k.ring(0.27, 0.13, C.magenta, A), 0, 0, 0.045))
  const colors = ['#ffffff', '#ffd21f', '#8fd3f2']
  const sprinkles = k.many(new CapsuleGeometry(0.022, 0.06, 3, 6), 9, '#fff', (i, o) => {
    const a = (i / 9) * Math.PI * 2, r = 0.27 + (i % 2 ? 0.05 : -0.04)
    o.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.17)
    o.rotation.z = i * 1.7
    return colors[i % 3]
  }, A)
  sprinkles.frustumCulled = true
  g.add(sprinkles)
  return g
}

/** Rubber duck, about 1.3 tall, faces +Z. */
export function duck(k: Kit, color = '#ffd21f', hat = true): { object: Group; face: Face } {
  const id = freshId(), o = { ...A, id }
  const body = k.at(k.ball(0.5, color, o), 0, 0.42, 0)
  body.scale.set(1, 0.84, 1.25)
  const head = k.at(k.ball(0.35, color, o), 0, 1.02, 0.3)
  const tail = k.at(k.cone(0.2, 0.4, color, o), 0, 0.55, -0.5, -0.9)
  const beak = k.at(k.cone(0.17, 0.32, '#f08a24', A), 0, 0.92, 0.6, HALF)
  beak.scale.z = 0.55
  const face = k.at(k.face(0.62, 'happy', { eyes: 'dot', cheeks: '#f59a6a' }, 0.36), 0, 1.04, 0.3)
  const g = k.group(body, head, tail, beak, face)
  for (const s of [-1, 1]) {
    const wing = k.at(k.ball(0.26, color, A), s * 0.47, 0.5, -0.05, 0.3)
    wing.scale.set(0.35, 0.7, 1.15)
    g.add(wing)
  }
  if (hat) g.add(k.at(k.group(k.cyl(0.27, 0.21, 0.13, C.white, A), k.at(k.cyl(0.215, 0.215, 0.07, C.blue, A), 0, -0.05, 0)), 0, 1.34, 0.24, 0, 0, 0.12))
  return { object: g, face }
}

/** About 1.5 tall at size 1, spout towards +X. */
export function teapot(k: Kit, color = C.lilac, size = 1): { object: Group; face: Face } {
  const id = freshId()
  const body = k.at(k.ball(0.68, color, { ...A, id }), 0, 0.68, 0)
  body.scale.y = 0.92
  const face = k.at(k.face(0.95, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }, 0.7), 0, 0.7, 0)
  const g = k.group(
    body, face,
    k.at(k.cyl(0.4, 0.44, 0.1, C.butter, A), 0, 1.26, 0),
    k.at(k.ball(0.13, C.magenta, A), 0, 1.46, 0),
    k.tube([[0.5, 0.5, 0], [0.95, 0.65, 0], [1.05, 1.15, 0], [1.3, 1.5, 0]], 0.15, color, { ...A, id }),
    k.at(k.ring(0.34, 0.09, C.butter, A), -0.8, 0.75, 0),
  )
  g.scale.setScalar(size)
  return { object: g, face }
}

/** A sleeping baby moon in a nightcap. */
export function babyMoon(k: Kit): { object: Group; face: Face } {
  const face = k.at(k.face(0.95, 'sleepy', { eyes: 'dot', cheeks: '#f59ab0' }, 0.64), 0, 0.6, 0)
  const cap = k.group(k.cone(0.5, 0.85, C.lilac, A), k.at(k.ring(0.47, 0.11, C.white, A), 0, 0.03, 0, HALF), k.at(k.ball(0.15, C.white, A), 0, 0.9, 0))
  return { object: k.group(k.at(k.ball(0.62, '#f6e7b4', A), 0, 0.6, 0), face, k.at(cap, 0.12, 1.02, -0.06, -0.15, 0, -0.35)), face }
}

export function topHat(k: Kit, size: number, ribbon = C.magenta): Group {
  const id = freshId()
  return k.group(k.cyl(size * 0.78, size * 0.66, size * 1.05, C.plum, { id }), k.cyl(size * 1.15, size * 1.15, size * 0.14, C.plum, { id }), k.at(k.cyl(size * 0.725, size * 0.7, size * 0.26, ribbon), 0, size * 0.14, 0))
}

export function hoopTree(k: Kit, i: number, h = 1.7): { object: Group; ring: Object3D } {
  const ring = k.at(k.ring(0.8, 0.17, HOOPS[i % HOOPS.length]), 0, h + 0.85, 0)
  return { object: k.group(k.cyl(0.09, 0.14, h, '#a4622f'), ring), ring }
}

/** Saturn's famous rings. `radii` are multiples of the planet's radius. */
export function saturnRings(k: Kit, r: number, radii: [number, number, string][], extras: boolean): { object: Group; spin: Group } {
  const spin = new Group(), object = k.group(spin)
  object.rotation.set(0.42, 0, 0.18)
  for (const [R, tube, color] of radii) {
    const m = k.at(k.ring(R * r, tube * r, color, { press: 0.1 }), 0, 0, 0, HALF)
    m.scale.z = 0.3
    spin.add(m)
  }
  if (!extras) return { object, spin }
  const around = (a: number, R: number, o: Object3D) => o.position.set(Math.cos(a) * R * r, 0.045 * r, Math.sin(a) * R * r)
  spin.add(k.many(new BoxGeometry(1, 1, 1), 14, '#fff', (i, o) => {
    around(i * 0.449 + (i % 3) * 0.1, [1.36, 1.68, 1.52, 1.86][i % 4], o)
    o.rotation.set(i, i * 2, i * 0.7)
    o.scale.setScalar(r * (0.065 + (i % 3) * 0.018))
    return i % 2 ? '#ffffff' : C.ice
  }))
  const heart = new ExtrudeGeometry(k.heartShape(1), { depth: 0.4, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 2, curveSegments: 10 })
  spin.add(k.many(heart, 6, '#f0668d', (i, o) => {
    around(i * 1.047 + 0.3, i % 2 ? 1.5 : 1.8, o)
    o.position.y += r * 0.07
    o.rotation.y = -i * 1.047 + 1.2
    o.scale.setScalar(r * 0.075)
  }))
  const d = duck(k)
  d.object.scale.setScalar(r * 0.17)
  around(1.25, 1.68, d.object)
  d.object.rotation.y = 0.3
  spin.add(d.object)
  return { object, spin }
}

/** She spins a hoop around her waist. Returns a function that stops it at once. */
export function hula(tools: Tools, player: Player, color: string, seconds = 2.2): () => void {
  const h = hoop(tools.kit, color, 0.72, 0.075), girl = player.girl
  girl.add(h)
  player.pose = 'dance'
  tools.audio.play('whoosh', 1.3)
  let on = true
  const stop = () => {
    if (!on) return
    on = false
    h.removeFromParent()
    player.pose = 'auto'
  }
  const e = new Euler()
  void tools.tween(seconds, (k) => {
    if (!on) return
    const a = k * seconds * 9
    h.position.set(Math.cos(a) * 0.26, 0.78 - Math.max(0, k - 0.8) * 3.6, Math.sin(a) * 0.26)
    h.quaternion.setFromEuler(e.set(Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16))
  }, (k) => k).then(() => {
    if (on) tools.puff(player.position.clone().addScaledVector(player.up, 0.1), color, 6)
    stop()
  })
  return stop
}
