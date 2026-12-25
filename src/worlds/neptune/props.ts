import { type BufferGeometry, type InstancedMesh, Matrix4, Object3D, Quaternion, Vector3 } from 'three'
import { freshId } from '../../art/crayon'
import type { FaceStyle } from '../../art/face'
import type { Kit } from '../../art/kit'
import { smooth, TAU } from '../../core/math'
import type { Surface } from '../../game/api'

export const C = {
  deep: '#3f63c9', navy: '#2d479b', blue: '#3f94d6', turq: '#5fd0d0', foam: '#eaf7ff', coral: '#e9806e', magenta: '#c92fa0', sun: '#ffd21f', sand: '#f6dfa0', wood: '#d98148',
}
const PINWHEEL = [C.magenta, C.sun, C.turq, C.coral]
const A = { always: true } as const

const m4 = new Matrix4(), X = new Vector3(), Z = new Vector3()
/** Points +Y along `up` and +Z along `forward` (made square to `up`). */
export function orient(q: Quaternion, up: Vector3, forward: Vector3) {
  Z.copy(forward).addScaledVector(up, -forward.dot(up)).normalize()
  X.crossVectors(up, Z)
  return q.setFromRotationMatrix(m4.makeBasis(X, up, Z))
}
/** East at a place on the planet (the wind always blows that way). */
export const eastAt = (up: Vector3, out: Vector3) => out.set(up.z, 0, -up.x).normalize()

/** Puts copy `o` at a spot in the local space of `spot`. */
function local(o: Object3D, spot: Object3D, x: number, y: number, z: number, s = 1) {
  o.position.set(x, y, z).multiplyScalar(spot.scale.x).applyQuaternion(spot.quaternion).add(spot.position)
  o.quaternion.copy(spot.quaternion)
  o.scale.setScalar(spot.scale.x * s)
}

const curlGeo = (kit: Kit) => kit.tube([[-0.95, -0.35, 0], [-0.75, 0.6, 0], [-0.1, 1.55, 0], [0.8, 1.75, 0], [1.25, 1.2, 0], [0.95, 0.72, 0], [0.55, 0.95, 0]], 0.52, C.blue, { taper: 0.72 }).geometry
const FOAM: [number, number, number, number][] = [[0.55, 0.98, 0.1, 0.24], [0.98, 0.66, 0.08, 0.2], [1.32, 1.15, 0.05, 0.22], [-1.25, 0.05, 0.25, 0.26], [-0.45, 0.02, 0.45, 0.22]]
/** Curled-over sea waves standing at the given spots. */
export function waveCurls(kit: Kit, spots: Object3D[]) {
  const ball = kit.ball(1, C.foam).geometry
  return kit.group(
    kit.many(curlGeo(kit), spots.length, '#ffffff', (i, o) => {
      local(o, spots[i], 0, 0, 0)
      return i % 3 ? C.blue : C.turq
    }),
    kit.many(ball, spots.length * FOAM.length, C.foam, (i, o) => {
      const [x, y, z, r] = FOAM[i % FOAM.length]
      local(o, spots[Math.floor(i / FOAM.length)], x, y, z, r)
    }),
  )
}

/** Paper windmills. Call `spin(angle)` every frame. */
export function pinwheels(kit: Kit, spots: Object3D[]) {
  const H = 1.9, blade: BufferGeometry = kit.cutout([[0, 0], [0.82, 0.02], [0.6, 0.6]], 0.07, '#fff', { bevel: 0.02 }).geometry
  const base = spots.map((s) => {
    const o = new Object3D()
    local(o, s, 0, H, 0.16)
    o.updateMatrix()
    return o.matrix.clone()
  })
  const blades = kit.many(blade, spots.length * 4, '#ffffff', (i) => PINWHEEL[i % 4], { always: false })
  const rot = new Matrix4(), out = new Matrix4()
  const spin = (angle: number) => {
    for (let i = 0; i < spots.length * 4; i++) {
      const n = Math.floor(i / 4)
      out.multiplyMatrices(base[n], rot.makeRotationZ(-angle * (n % 2 ? 1 : 1.25) + n + (i % 4) * (TAU / 4)))
      blades.setMatrixAt(i, out)
    }
    blades.instanceMatrix.needsUpdate = true
  }
  spin(0)
  const object = kit.group(
    kit.many(kit.cyl(0.05, 0.07, H + 0.1, '#fff').geometry, spots.length, C.foam, (i, o) => local(o, spots[i], 0, 0, 0)),
    kit.many(kit.ball(0.13, '#fff').geometry, spots.length, C.sun, (i, o) => local(o, spots[i], 0, H, 0.24)),
    blades,
  )
  return { object, spin }
}

/** Snail-shell house with a round door and a face. Faces +Z. */
export function shellHouse(kit: Kit, color = C.coral, mood: 'happy' | 'sleepy' | 'wow' = 'happy') {
  const out: [number, number][] = [[0, 0]]
  let y = 0, r = 1.25
  while (r > 0.16) {
    const h = r * 0.62
    for (let i = 0; i <= 6; i++) out.push([r * (0.84 + 0.18 * Math.sin((i / 6) * Math.PI)), y + (h * i) / 6])
    y += h
    r *= 0.76
  }
  out.push([0, y + 0.1])
  const g = kit.group(kit.lathe(out, color, { doubleSide: false }))
  const door = kit.at(kit.cyl(0.42, 0.42, 0.14, C.sun), 0, 0.45, 1.16, Math.PI / 2)
  const face = kit.face(1.25, mood, { eyes: 'dot', cheeks: '#fff' })
  face.position.set(0, 1.18, 1.1)
  face.rotation.x = -0.22
  g.add(door, kit.at(kit.ball(0.06, C.navy), 0.2, 0.45, 1.33), face)
  g.add(kit.at(kit.ball(0.3, C.foam, { lumpy: 0.3 }), -0.85, 0.1, 1.05), kit.at(kit.ball(0.22, C.foam, { lumpy: 0.3 }), 0.85, 0.08, 1.05))
  return g
}

export function windsock(kit: Kit) {
  const g = kit.group(kit.cyl(0.07, 0.1, 3.6, C.foam), kit.at(kit.ball(0.16, C.sun), 0, 3.7, 0))
  const sock = kit.group()
  sock.position.y = 3.4
  const parts: Object3D[] = []
  let parent: Object3D = sock
  for (let i = 0; i < 4; i++) {
    const seg = kit.group(kit.at(kit.cyl(0.36 - i * 0.07, 0.43 - i * 0.07, 0.62, i % 2 ? C.foam : C.magenta), 0, 0, 0, Math.PI / 2))
    if (i) seg.position.z = 0.6
    parent.add(seg)
    parts.push(seg)
    parent = seg
  }
  g.add(sock)
  /** 0 = hangs down, 1 = stands straight in the wind. */
  const update = (level: number, t: number) => {
    parts.forEach((p, i) => (p.rotation.x = (i ? 0.28 : 0.75) * (1 - level) + Math.sin(t * (4 + level * 9) - i * 0.9) * (0.05 + level * 0.09)))
  }
  update(0, 0)
  return { object: g, update }
}

/** Diamond kite with a face, facing +Z, about 2.4 tall. */
export function makeKite(kit: Kit) {
  const w = 0.92, t = 0.85, b = -1.35
  const tri = (p: [number, number][], c: string) => kit.cutout(p, 0.07, c, { ...A, bevel: 0.02 })
  const face = kit.face(1.05, 'happy', { eyes: 'dot', cheeks: '#fff' })
  face.position.set(0, -0.12, 0.09)
  const g = kit.group(
    tri([[0, 0], [0, t], [-w, 0]], C.magenta), tri([[0, 0], [w, 0], [0, t]], C.sun),
    tri([[0, 0], [-w, 0], [0, b]], C.turq), tri([[0, 0], [0, b], [w, 0]], C.coral), face,
  )
  return { object: g, face }
}
/** One bow of a kite tail. */
export const bowGeometry = (kit: Kit) => kit.cutout([[0, 0.05], [0.32, 0.2], [0.32, -0.2], [0, -0.05], [-0.32, -0.2], [-0.32, 0.2]], 0.07, '#fff', { bevel: 0.02 }).geometry

export function lighthouse(kit: Kit) {
  const g = kit.group(kit.at(kit.rock(1.7, '#8fb0dc', { seed: 5 }), 0, -0.45, 0))
  const n = 5, R = (y: number) => 1.02 - y * 0.115
  for (let i = 0; i < n; i++) g.add(kit.at(kit.cyl(R(i + 1), R(i), 1, i % 2 ? C.coral : C.foam), 0, 0.2 + i, 0))
  const top = 0.2 + n
  g.add(kit.at(kit.cyl(0.72, 0.62, 0.2, C.navy), 0, top, 0), kit.at(kit.ball(0.42, C.sun, { glow: '#fff' }), 0, top + 0.6, 0), kit.at(kit.halo(3.4, '#ffd21f'), 0, top + 0.6, 0))
  g.add(kit.at(kit.cone(0.68, 0.75, C.magenta), 0, top + 1, 0), kit.at(kit.ball(0.1, C.sun), 0, top + 1.8, 0))
  const face = kit.face(1.35, 'happy', { eyes: 'dot', cheeks: '#f59ab0' })
  face.position.set(0, 2.7, 0.88)
  face.rotation.x = -0.1
  g.add(face, kit.at(kit.cyl(0.34, 0.34, 0.12, C.sun), 0, 0.75, 0.88, Math.PI / 2))
  return g
}

/** Giant bottle with a letter, leaning in the sand. */
export function messageBottle(kit: Kit) {
  const b = kit.group(kit.lathe([[0, 0], [0.62, 0], [0.72, 0.15], [0.72, 1.35], [0.6, 1.65], [0.26, 1.95], [0.24, 2.4], [0.32, 2.42], [0.32, 2.55], [0, 2.55]], '#9fe6d8', { press: -0.12, doubleSide: false }))
  b.add(kit.at(kit.cyl(0.24, 0.2, 0.35, C.wood), 0, 2.5, 0))
  const label = kit.sticker(1, 0.8, (g, W, H) => {
    g.fillStyle = '#fffdf6'
    g.strokeStyle = '#23202a'
    g.lineWidth = 6
    g.beginPath()
    g.roundRect(6, 6, W - 12, H - 12, 12)
    g.fill()
    g.stroke()
    g.lineWidth = 4
    g.strokeStyle = C.deep
    for (let y = 26; y < H - 40; y += 16) {
      g.beginPath()
      g.moveTo(20, y)
      for (let x = 20; x < W - 20; x += 9) g.lineTo(x, y + Math.sin(x * 0.7 + y) * 4)
      g.stroke()
    }
    g.fillStyle = '#e9577f'
    g.beginPath()
    g.moveTo(W / 2, H - 12)
    g.bezierCurveTo(W / 2 - 30, H - 34, W / 2 - 12, H - 48, W / 2, H - 34)
    g.bezierCurveTo(W / 2 + 12, H - 48, W / 2 + 30, H - 34, W / 2, H - 12)
    g.fill()
  })
  label.position.set(0, 0.75, 0.74)
  b.add(label)
  b.position.y = -0.1
  b.rotation.set(-0.25, 0, 0.42)
  return kit.group(b, kit.at(kit.ball(0.4, C.foam, { lumpy: 0.3 }), -0.8, 0.05, 0.3), kit.at(kit.ball(0.55, C.sand, { lumpy: 0.3 }), 0.5, -0.1, 0.6))
}

/** Where everybody goes fishing. The rod points along +Z. */
export function pier(kit: Kit) {
  const g = kit.group()
  g.add(kit.many(kit.box(1.9, 0.14, 0.5, '#fff').geometry, 6, C.wood, (i, o) => {
    o.position.set(Math.sin(i * 7) * 0.08, 0.42 + Math.sin(i * 3) * 0.02, -1.4 + i * 0.56)
    o.rotation.y = Math.sin(i * 5) * 0.06
  }))
  g.add(kit.many(kit.cyl(0.11, 0.13, 1, '#fff').geometry, 6, '#a4622f', (i, o) => void o.position.set(i % 2 ? 0.95 : -0.95, -0.3, -1.3 + Math.floor(i / 2) * 1.35)))
  const line = kit.tube([[0, 2.3, 2.9], [0.02, 1.4, 2.95], [0, 0.75, 2.9]], 0.02, C.navy)
  g.add(kit.tube([[0.3, 0.45, 0.4], [0.25, 1.35, 1.2], [0.05, 2.1, 2.2], [0, 2.3, 2.9]], 0.06, C.sun, { taper: 0.6 }), line, kit.at(kit.ball(0.17, C.magenta), 0, 0.66, 2.9))
  g.add(kit.at(bucket(kit), -0.55, 0.48, -0.3, 0, Math.PI))
  return g
}
export function bucket(kit: Kit) {
  const face = kit.face(0.55, 'happy', { eyes: 'dot' })
  face.position.set(0, 0.3, 0.42)
  face.rotation.x = 0.14
  return kit.group(kit.lathe([[0, 0], [0.32, 0], [0.42, 0.6], [0.47, 0.62], [0.42, 0.55], [0.3, 0.08], [0, 0.08]], C.sun, A), kit.at(kit.cyl(0.37, 0.37, 0.04, C.blue, A), 0, 0.42, 0), face)
}

/** The post with the stuck kite. */
export function kitePost(kit: Kit) {
  const k = makeKite(kit)
  k.object.scale.setScalar(0.85)
  k.object.position.set(0.1, 2.5, 0.16)
  k.object.rotation.z = 0.45
  k.face.setMood('wow')
  const tail = kit.tube([[0.6, 1.5, 0.2], [0.9, 1.1, 0.25], [0.65, 0.75, 0.3], [0.95, 0.4, 0.3]], 0.035, C.navy, A)
  const bows = kit.many(bowGeometry(kit), 3, '#ffffff', (i, o) => {
    o.position.set([0.86, 0.68, 0.9][i], [1.15, 0.8, 0.45][i], 0.3)
    o.rotation.z = i
    return PINWHEEL[i]
  }, A)
  return kit.group(kit.cyl(0.11, 0.15, 3.1, '#a4622f'), kit.at(kit.box(1.3, 0.16, 0.12, C.wood), 0, 2.2, 0, 0, 0, 0.1), k.object, tail, bows)
}

/** The mouth stays on the shell, the eyes sit on stalks. */
const crabFace: FaceStyle = { eyes: 'dot', cheeks: '#ffc0b0', extra: (g) => g.clearRect(0, 0, 512, 194) }
export function rhymond(kit: Kit) {
  const inner = kit.group()
  inner.position.y = 0.55
  const body = kit.at(kit.ball(0.72, C.coral, A), 0, 0.55, 0)
  body.scale.set(1.12, 0.82, 0.9)
  const face = kit.face(1.05, 'happy', crabFace)
  face.position.set(0, 0.68, 0.67)
  face.rotation.x = -0.1
  inner.add(body, face)
  for (const s of [-1, 1]) {
    inner.add(kit.at(kit.cyl(0.05, 0.06, 0.45, C.coral, A), s * 0.26, 1, 0.2, 0.1, 0, -s * 0.15))
    inner.add(kit.at(kit.ball(0.18, '#ffffff', A), s * 0.33, 1.5, 0.26), kit.at(kit.ball(0.09, '#23202a', { ...A, press: 0.3 }), s * 0.32, 1.5, 0.4))
  }
  const claws = [-1, 1].map((s) => {
    const arm = kit.group(kit.tube([[0, 0, 0], [s * 0.3, 0.02, 0.12], [s * 0.42, 0.3, 0.25]], 0.09, C.coral, A))
    arm.add(kit.at(kit.heart(0.36, '#d95a4a', { ...A, face: false, string: false }), s * 0.46, 0.68, 0.28, 0, s * 0.3, -s * 0.2))
    arm.position.set(s * 0.72, 0.55, 0.1)
    inner.add(arm)
    return arm
  })
  inner.add(kit.many(kit.capsule(0.06, 0.38, '#fff').geometry, 6, C.coral, (i, o) => {
    const s = i % 2 ? 1 : -1, k = Math.floor(i / 2) - 1
    o.position.set(s * (0.72 + Math.abs(k) * -0.06), 0.12, k * 0.3)
    o.rotation.set(k * 0.3, 0, s * 0.6)
  }, A))
  const beret = kit.at(kit.ball(0.36, C.sun, A), -0.05, 1.18, -0.02, 0.1, 0, 0.22)
  beret.scale.y = 0.42
  inner.add(beret, kit.at(kit.cyl(0.03, 0.04, 0.14, C.sun, A), -0.09, 1.3, -0.02, 0, 0, 0.22))
  const update = (t: number) => {
    const clap = Math.sin(t * 0.9) > 0.2 ? Math.max(0, Math.sin(t * 11)) : 0
    claws.forEach((c, i) => {
      c.rotation.y = (i ? -1 : 1) * clap * 0.75
      c.rotation.z = Math.sin(t * 2 + i * 2) * 0.08
    })
    inner.position.y = 0.55 + Math.abs(Math.sin(t * 3)) * 0.05
    beret.rotation.z = 0.22 + clap * 0.1
  }
  return { object: kit.group(inner), face, update }
}

/** Whale whose head (with face), back and tail stick out of the sea. Head at the origin, facing +Z, blowhole at z = -2.9. */
export const BLOWHOLE = 2.9
export function whale(kit: Kit) {
  const id = freshId(), blue = '#4fb2dc'
  const head = kit.at(kit.ball(1.65, blue, { ...A, id }), 0, 0.55, 0)
  head.scale.set(1.05, 0.88, 1)
  const belly = kit.at(kit.ball(1.5, '#ffffff', A), 0, 0.02, 0.36)
  belly.scale.set(1.03, 0.6, 1)
  const face = kit.face(2.1, 'sleepy', { eyes: 'dot', cheeks: '#f59ab0' }, 1.69)
  face.position.y = 0.72
  face.scale.y = 0.95
  const back = kit.at(kit.ball(1.7, blue, { ...A, id }), 0, -1.45, -BLOWHOLE)
  back.scale.set(1, 1, 1.15)
  const stalk = kit.tube([[0, -0.5, -5.1], [0, 0.5, -5.4], [0, 1.35, -5.5]], 0.42, blue, { ...A, id, taper: 0.45 })
  const flukes = kit.at(kit.heart(0.85, blue, { ...A, face: false, string: false, id, depth: 0.25 }), 0, 1.9, -5.5, -0.2)
  flukes.scale.set(1.35, 0.8, 1)
  const tail = kit.group(stalk, flukes)
  const foam = kit.many(kit.ball(0.3, '#fff').geometry, 26, C.foam, (i, o) => {
    if (i < 13) o.position.set(Math.cos((i / 13) * TAU) * 1.8, 0, Math.sin((i / 13) * TAU) * 1.75)
    else if (i < 21) o.position.set(Math.cos(((i - 13) / 8) * TAU) * 0.5, 0.2, -BLOWHOLE + Math.sin(((i - 13) / 8) * TAU) * 0.5)
    else o.position.set(Math.cos(((i - 21) / 5) * TAU) * 0.6, 0, -5.2 + Math.sin(((i - 21) / 5) * TAU) * 0.6)
    o.scale.setScalar(i > 12 && i < 21 ? 0.55 : 0.8 + (i % 3) * 0.25)
  }, A)
  const N = 22, spout = kit.many(kit.ball(0.26, '#fff').geometry, N, '#ffffff', () => {}, A), d = new Object3D()
  /** Water column, 0 = off, 1 = full height. */
  const blow = (k: number, t: number) => {
    spout.visible = k > 0.02
    if (!spout.visible) return
    for (let i = 0; i < N; i++) {
      const p = (t * 1.5 + i / N) % 1, a = i * 2.4, spread = p < 0.7 ? 0.12 + p * 0.15 : 0.22 + (p - 0.7) * 4.2
      d.position.set(Math.cos(a) * spread, (p < 0.7 ? p / 0.7 : 1 - ((p - 0.7) / 0.3) ** 2 * 0.35) * 4.2 * k, -BLOWHOLE + Math.sin(a) * spread)
      d.scale.setScalar(0.7 + p * 0.9)
      d.updateMatrix()
      spout.setMatrixAt(i, d.matrix)
    }
    spout.instanceMatrix.needsUpdate = true
  }
  blow(0, 0)
  const object = kit.group(head, belly, face, back, tail, foam, spout)
  for (const s of [-1, 1]) object.add(kit.at(kit.capsule(0.3, 0.8, blue, { ...A, id }), s * 1.75, 0.35, -0.2, 0.3, 0, s * 1.05))
  return { object, face, tail, blow }
}

/** White curly wind lines that race past her during a gust. */
export function windLines(w: Surface) {
  const geo = w.kit.tube([[-2.2, 0, 0], [-1.1, 0.12, 0], [0, 0, 0], [0.95, 0.06, 0], [1.4, 0.42, 0], [1.08, 0.82, 0], [0.68, 0.6, 0], [0.88, 0.38, 0]], 0.1, '#fff').geometry
  const N = 9, mesh: InstancedMesh = w.kit.many(geo, N, '#ffffff', () => {}, { always: true, press: 0.3 })
  const seed = Array.from({ length: N }, (_, i) => ({ x: w.rng() * 26, n: -7 + ((i * 5) % N) * 1.9, h: 1.9 + w.rng() * 3.2, v: 13 + w.rng() * 6 }))
  const d = new Object3D(), east = new Vector3(), north = new Vector3(), toSky = new Vector3()
  return {
    object: mesh,
    update(level: number, t: number) {
      mesh.visible = level > 0.12
      if (!mesh.visible) return
      const { position, up } = w.player
      eastAt(up, east)
      north.crossVectors(up, east)
      seed.forEach((s, i) => {
        const x = ((s.x + t * s.v) % 26) - 13
        d.position.copy(position).addScaledVector(east, x).addScaledVector(north, s.n)
        w.shape.project(d.position, s.h, d.position)
        w.shape.up(d.position, toSky)
        // +X = downwind, so +Z = the side the curl shows.
        eastAt(toSky, east)
        orient(d.quaternion, toSky, north.crossVectors(east, toSky))
        eastAt(up, east)
        north.crossVectors(up, east)
        const size = level * Math.sin(((x + 13) / 26) * Math.PI) * smooth(7, 12, d.position.distanceTo(w.camera.position))
        d.scale.setScalar(size < 0.3 ? 0 : size)
        d.updateMatrix()
        mesh.setMatrixAt(i, d.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}
