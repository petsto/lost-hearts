import { type BufferGeometry, type Group, type Mesh, SphereGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { freshId } from '../../art/crayon'
import type { Face, FaceStyle } from '../../art/face'
import type { Kit, ShapeOpts } from '../../art/kit'

export const C = {
  apricot: '#f2a65a', peach: '#f7c08a', cream: '#fdf0d5', rose: '#f29ac0', magenta: '#c92fa0', lilac: '#b79be0', gold: '#ffd21f', coral: '#e9806e', glass: '#d6eef7',
}
export const FACE: FaceStyle = {
  lashes: true,
  cheeks: '#f06fa8',
  extra(g) {
    // Eyeshadow and a beauty dot: a diva is never without make-up.
    g.lineCap = 'round'
    for (const x of [138, 374]) {
      g.strokeStyle = '#a987dd'
      g.lineWidth = 15
      g.beginPath()
      g.arc(x, 150, 72, Math.PI * 1.2, Math.PI * 1.8)
      g.stroke()
    }
    g.fillStyle = '#23202a'
    g.beginPath()
    g.arc(316, 276, 8, 0, 7)
    g.fill()
  },
}

type Puff = [x: number, y: number, z: number, r: number]
/** Several balls melted into one shape: one ink outline, one draw call. */
export function puffGeometry(list: Puff[], flat = 1): BufferGeometry {
  return mergeGeometries(list.map(([x, y, z, r]) => new SphereGeometry(r, 20, 14).translate(x, y, z))).scale(1, flat, 1)
}
export const CLOUD: Puff[] = [[0, 0, 0, 0.55], [0.55, -0.06, 0.05, 0.4], [-0.55, -0.05, 0, 0.42], [0.22, 0.26, -0.05, 0.38], [-0.26, 0.22, 0.05, 0.34]]

/** Flat cloud about 1.6 in radius. Its fluffy top is at y = 0, so she can land on it. */
export function hopCloud(kit: Kit, color: string, o: ShapeOpts = {}): Mesh {
  const list: Puff[] = [[0, 0, 0, 1.05]]
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + Math.PI / 2
    list.push([Math.cos(a) * 1.02, -0.1 + (i % 2) * 0.12, Math.sin(a) * 1.02, 0.6 + (i % 3) * 0.05])
  }
  return kit.mesh(puffGeometry(list, 0.55).translate(0, -0.5, 0), color, { press: 0.12, always: true, ...o })
}

/** Venus herself as an actor: apricot ball, cloud hairdo, tiara. About 3 wide. */
export function venusHead(kit: Kit): { object: Group; face: Face } {
  const face = kit.face(2.3, 'happy', FACE, 1.44)
  const hair: Puff[] = []
  for (let i = 0; i < 9; i++) {
    const a = -0.35 + (i / 8) * (Math.PI + 0.7)
    hair.push([Math.cos(a) * 1.5, 0.25 + Math.sin(a) * 1.3, -0.35, 0.62 + (i % 2) * 0.12])
  }
  hair.push([-0.55, 1.75, -0.2, 0.7], [0.55, 1.75, -0.2, 0.7], [0, 2.2, -0.35, 0.72])
  const crown = tiara(kit, 0.75)
  crown.position.set(0, 1.42, 0.62)
  crown.rotation.x = -0.2
  return { object: kit.group(kit.ball(1.42, C.apricot, { always: true }), kit.mesh(puffGeometry(hair), C.cream, { always: true, press: 0.15 }), crown, face), face }
}

/** Gold zigzag tiara, `s` = half its width, facing +Z. */
export function tiara(kit: Kit, s: number): Group {
  const pts: [number, number][] = [[-1, 0], [-1.12, 0.62], [-0.6, 0.34], [-0.42, 0.88], [-0.2, 0.44], [0, 1.2], [0.2, 0.44], [0.42, 0.88], [0.6, 0.34], [1.12, 0.62], [1, 0]]
  const g = kit.group(kit.cutout(pts.map(([x, y]) => [x * s, y * s]), 0.2 * s, C.gold, { always: true }))
  for (const [x, y, c] of [[0, 0.62, '#ff7fc4'], [-0.52, 0.22, C.lilac], [0.52, 0.22, C.lilac]] as const) g.add(kit.at(kit.ball(0.17 * s, c, { always: true }), x * s, y * s, 0.14 * s))
  return g
}

export function volcano(kit: Kit, mood: 'happy' | 'sleepy' | 'wow' = 'happy', always = false): { object: Group; face: Face; foam: Mesh } {
  const o = { always }
  const face = kit.face(1.15, mood, { eyes: 'dot', cheeks: '#f7b0a0' })
  kit.at(face, 0, 1.42, 0.98, -0.34)
  const foam = kit.at(kit.mesh(puffGeometry([[0, 0, 0, 0.5], [0.42, -0.08, 0.1, 0.34], [-0.4, -0.06, 0.12, 0.36], [0.05, -0.05, -0.38, 0.36], [0.05, 0.4, 0, 0.34]]), C.cream, { ...o, press: 0.15 }), 0, 2.3, 0)
  const object = kit.group(
    kit.lathe([[1.6, 0], [1.28, 0.6], [0.92, 1.3], [0.66, 2], [0.76, 2.2], [0.56, 2.24], [0.4, 1.9]], C.coral, o),
    kit.at(kit.ring(1.46, 0.1, C.magenta, o), 0, 0.28, 0, Math.PI / 2), foam, face,
  )
  return { object, face, foam }
}

/** Perfume bottle that grew like a tree. */
export function bottleTree(kit: Kit, i: number): Group {
  const body = kit.at(kit.ball(0.85, [C.rose, C.lilac, '#f7c4d9'][i % 3]), 0, 0.78, 0)
  body.scale.set(1, 1, 0.75)
  const cap = kit.mesh(puffGeometry([[0, 2.05, 0, 0.3], [0.62, 1.78, 0, 0.26]]), C.magenta)
  return kit.group(body, kit.at(kit.cyl(0.2, 0.26, 0.4, C.gold), 0, 1.5, 0), cap, kit.tube([[0.1, 1.72, 0], [0.35, 1.74, 0], [0.6, 1.78, 0]], 0.05, C.gold))
}

export function lipstick(kit: Kit): Group {
  const stick = kit.cyl(0.36, 0.36, 1.2, C.magenta, { press: 0.2 })
  const tip = kit.at(kit.ball(0.36, C.magenta, { id: idOf(stick), press: 0.2 }), 0, 2.45, 0)
  tip.scale.set(1, 1.5, 1)
  tip.rotation.z = 0.5
  stick.position.y = 1.25
  return kit.group(kit.cyl(0.6, 0.62, 0.8, '#8a5fc0'), kit.at(kit.cyl(0.46, 0.46, 0.6, C.gold), 0, 0.75, 0), stick, tip)
}
const idOf = (m: Mesh) => (m.material as unknown as { uniforms: { uId: { value: number } } }).uniforms.uId.value

/** Fifi, the cloud poodle. Faces +Z, about 1.7 tall. */
export function poodle(kit: Kit): { object: Group; face: Face; tail: Group; head: Group } {
  const W = '#fffdf8', o = { always: true, press: 0.2 }
  const face = kit.face(0.72, 'happy', { eyes: 'dot', cheeks: '#f7a8c8' }, 0.4)
  face.position.set(0, 0, 0.12)
  const curls = puffGeometry([[0, 0.42, -0.05, 0.36], [-0.42, 0, -0.06, 0.25], [0.42, 0, -0.06, 0.25], [-0.47, -0.27, -0.06, 0.21], [0.47, -0.27, -0.06, 0.21]])
  const snout = kit.at(kit.ball(0.07, '#23202a', { always: true }), 0, 0.02, 0.53)
  const bow = kit.mesh(puffGeometry([[-0.17, 0, 0, 0.15], [0.17, 0, 0, 0.15], [0, 0, 0.05, 0.08]]), C.magenta, { always: true })
  kit.at(bow, 0.2, 0.62, 0.2, 0, 0, -0.35)
  const head = kit.at(kit.group(kit.at(kit.ball(0.4, W, o), 0, 0, 0.1), kit.mesh(curls, '#fbd9e6', o), snout, bow, face), 0, 1.28, 0.45)
  const legs = puffGeometry([-0.27, 0.27].flatMap((x) => [0.36, -0.42].map((z): Puff => [x, 0.17, z, 0.19])))
  const body = puffGeometry([[0, 0.68, 0.22, 0.46], [0, 0.66, -0.3, 0.42]])
  const tail = kit.at(kit.group(kit.tube([[0, 0, 0], [0, 0.28, -0.12], [0, 0.42, -0.16]], 0.06, W, o), kit.at(kit.ball(0.2, '#fbd9e6', o), 0, 0.52, -0.18)), 0, 0.85, -0.66)
  return { object: kit.group(kit.mesh(body, '#fbd9e6', o), kit.mesh(legs, W, o), head, tail), face, tail, head }
}

export function handMirror(kit: Kit): Group {
  const disc = kit.at(kit.cyl(1.55, 1.55, 0.12, C.glass, { press: -0.1 }), 0, 3.4, -0.06, Math.PI / 2)
  const shine = kit.sticker(1.7, 1.7, (g, W, H) => {
    g.strokeStyle = 'rgba(255,255,255,.95)'
    g.lineCap = 'round'
    for (const [x, w] of [[0.35, 16], [0.52, 8]]) {
      g.lineWidth = w
      g.beginPath()
      g.moveTo(W * x, H * 0.65)
      g.lineTo(W * (x + 0.25), H * 0.2)
      g.stroke()
    }
  })
  const id = freshId()
  return kit.group(kit.at(kit.ring(1.65, 0.24, C.gold, { id }), 0, 3.4, 0), disc, kit.at(shine, -0.2, 3.7, 0.12), kit.cyl(0.2, 0.26, 1.7, C.gold, { id }), kit.at(kit.heart(0.34, C.magenta, { face: false, string: false }), 0, 5.35, 0.1))
}
