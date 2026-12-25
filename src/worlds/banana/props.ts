import { type BufferGeometry, Group, InstancedMesh, type Material, Matrix4, Mesh, type Object3D, type ShaderMaterial, Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Face } from '../../art/face'
import type { Kit } from '../../art/kit'
import type { Player, Tools } from '../../game/api'
import type { Speaker } from '../../game/ui'
import { META } from '../meta'

export const YELLOW = '#ffd93b', DEEP = '#f5bd1f', CREAM = '#fff0a8', MAGENTA = '#c92fa0', STALK = '#a4622f', LEAF = '#7fb93e', FUR = '#d98148', CORAL = '#e9806e', WHITE = '#ffffff'
const A = { always: true } as const
type V3 = [number, number, number]

export const BANANA: Speaker = { name: META.banana.name, color: YELLOW, face: { eyes: 'dot' }, voice: 270 }
export const WORM: Speaker = { name: { en: 'Inspector Worm', bg: 'Инспектор Червей' }, color: LEAF, face: { eyes: 'dot' }, voice: 440 }
export const BOBO: Speaker = { name: { en: 'Kiko the monkey', bg: 'Маймунчето Кико' }, color: FUR, face: { eyes: 'dot' }, voice: 540 }

/** Draws `model` once per anchor, using one draw call for each part of the model. */
export function stamp(model: Object3D, anchors: Object3D[]): Group {
  const out = new Group(), m = new Matrix4(), one = new Matrix4()
  model.updateMatrixWorld(true)
  anchors.forEach((a) => a.updateMatrix())
  model.traverse((o) => {
    const part = o as Mesh
    if (!part.isMesh) return
    const inner = part instanceof InstancedMesh ? part : undefined, n = inner?.count ?? 1
    const copies = new InstancedMesh(part.geometry, part.material as Material, anchors.length * n)
    anchors.forEach((a, i) => {
      for (let j = 0; j < n; j++) {
        m.multiplyMatrices(a.matrix, part.matrixWorld)
        if (inner) m.multiply((inner.getMatrixAt(j, one), one))
        copies.setMatrixAt(i * n + j, m)
      }
    })
    copies.frustumCulled = false
    out.add(copies)
  })
  return out
}

/** Joins the still parts of a model that share a colour, so it needs fewer draw calls. Faces and instanced parts stay as they are. */
export function fuse(model: Object3D): Group {
  const out = new Group(), sets = new Map<string, { m: Material; list: BufferGeometry[] }>()
  model.updateMatrixWorld(true)
  const keep: Mesh[] = []
  model.traverse((o) => {
    const mesh = o as Mesh
    if (!mesh.isMesh) return
    const u = (mesh.material as ShaderMaterial).uniforms
    if (mesh instanceof Face || mesh instanceof InstancedMesh || !u.uColor || !mesh.geometry.attributes.uv) return void keep.push(mesh)
    const key = `${!!mesh.geometry.index}|${u.uColor.value.getHexString()}|${u.uAlways.value}|${u.uPress.value}|${(mesh.material as Material).side}`
    const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
    const set = sets.get(key)
    if (set) set.list.push(geo)
    else sets.set(key, { m: mesh.material as Material, list: [geo] })
  })
  for (const { m, list } of sets.values()) {
    const geo = mergeGeometries(list)
    if (geo) out.add(new Mesh(geo, m))
  }
  for (const o of keep) {
    o.matrixWorld.decompose(o.position, o.quaternion, o.scale)
    out.add(o)
  }
  return out
}

/** Fattens the middle and thins the ends of a kit tube, like a real banana. */
function plump(tube: Mesh, f: (s: number) => number) {
  const p = tube.geometry.attributes.position, rings = p.count / 11, c = new Vector3(), v = new Vector3()
  for (let i = 0; i < rings; i++) {
    c.set(0, 0, 0)
    for (let j = 0; j < 10; j++) c.add(v.fromBufferAttribute(p, i * 11 + j))
    c.divideScalar(10)
    const k = f((i / (rings - 1)) * 2 - 1)
    for (let j = 0; j <= 10; j++) {
      v.fromBufferAttribute(p, i * 11 + j).sub(c).multiplyScalar(k).add(c)
      p.setXYZ(i * 11 + j, v.x, v.y, v.z)
    }
  }
  return tube
}
const fat = (s: number) => 0.4 + 0.6 * Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 2.6))

/** A standing banana, bending towards +X like the one in the drawing. Centred. */
export function nana(kit: Kit, len: number, opts: { r?: number; lines?: boolean; always?: boolean } = {}) {
  const r = opts.r ?? len * 0.2, R = len / 1.6, o = { always: opts.always ?? true }
  const at = (t: number, out = 0, z = 0): V3 => [R * (1 - Math.cos(t)) - len * 0.1 + Math.cos(t) * out, R * Math.sin(t) - Math.sin(t) * out, z]
  const steps = [-0.85, -0.6, -0.3, 0, 0.3, 0.6, 0.85]
  const g = kit.group(plump(kit.tube(steps.map((t) => at(t)), r, YELLOW, o), fat))
  for (const s of [-1, 1]) {
    const tip = kit.ball(r * 0.46, MAGENTA, o)
    tip.scale.set(1, 1.5, 1)
    tip.position.set(...at(s * 0.88))
    tip.rotation.z = -s * 0.85
    g.add(tip)
  }
  if (opts.lines) for (const s of [-1, 1]) g.add(kit.tube([-0.7, -0.4, 0, 0.4, 0.7].map((t) => {
    const q = r * fat(t / 0.85) * 1.0
    return at(t, s * q * 0.72, q * 0.7)
  }), r * 0.045, MAGENTA, o))
  return fuse(g)
}

/** Pants with magenta dots. The waist sits on y = 0 and the legs point up (that is how a monkey wears them). About 0.9 tall. */
export function pants(kit: Kit, always = true) {
  const o = { always }
  const g = kit.group(kit.cyl(0.4, 0.46, 0.36, WHITE, { ...o, id: 0.31 }), kit.at(kit.cyl(0.475, 0.475, 0.09, MAGENTA, o), 0, 0, 0))
  for (const s of [-1, 1]) g.add(kit.at(kit.cyl(0.21, 0.23, 0.46, WHITE, { ...o, id: 0.31 }), s * 0.2, 0.3, 0, 0, 0, -s * 0.28))
  g.add(kit.many(kit.ball(0.062, MAGENTA).geometry, 18, MAGENTA, (i, d) => {
    if (i < 10) {
      const a = (i / 10) * Math.PI * 2
      d.position.set(Math.sin(a) * 0.435, i % 2 ? 0.17 : 0.27, Math.cos(a) * 0.435)
    } else {
      const s = i % 2 ? 1 : -1, a = Math.floor((i - 10) / 2) * 1.57
      d.position.set(s * 0.3 + Math.sin(a) * 0.21, 0.6 + (a % 3) * 0.02, Math.cos(a) * 0.21)
    }
  }, o))
  return fuse(g)
}

export function sock(kit: Kit, color: string, stripe: string, always = false) {
  const id = 0.57
  return fuse(kit.group(
    kit.at(kit.capsule(0.17, 0.5, color, { always, id }), 0, -0.35, 0),
    kit.at(kit.capsule(0.17, 0.26, color, { always, id }), 0.14, -0.68, 0, 0, 0, 1.45),
    kit.at(kit.cyl(0.185, 0.185, 0.14, stripe, { always }), 0, -0.4, 0),
    kit.at(kit.cyl(0.195, 0.195, 0.12, stripe, { always }), 0, -0.12, 0),
  ))
}

/** Open banana peel lying on the ground: yellow flaps, pale inside. */
export function peel(kit: Kit, always = false) {
  const flap = kit.tube([[0.05, 0.05, 0], [0.35, 0.1, 0], [0.62, 0.07, 0.03], [0.86, 0.16, 0.05]], 0.24, YELLOW, { taper: 0.8 }).geometry.scale(1, 0.5, 1)
  const turn = (y: number, s: number) => (i: number, d: Object3D) => {
    d.rotation.y = (i / 4) * Math.PI * 2 + 0.3
    d.scale.set(s, s, s)
    d.position.y = y
  }
  return kit.group(
    kit.many(flap, 4, DEEP, turn(0, 1), { always, id: 0.42 }),
    kit.many(flap.clone(), 4, '#fffbe8', turn(0.06, 0.78), { always, press: 0.2 }),
    kit.at(kit.cyl(0.07, 0.1, 0.2, STALK, { always, sides: 8 }), 0, 0.08, 0, 0.2, 0, 0.25),
  )
}

/** Kiko. Faces +Z, feet on y = 0, about 1.8 tall without his hat. */
export class Kiko extends Group {
  readonly face: Face
  readonly pants: Object3D
  readonly sock: Object3D
  speed = 0
  mode: 'stand' | 'giggle' | 'air' | 'flop' = 'stand'
  private rig = new Group()
  private legs: Group[] = []
  private arms: Group[] = []
  private tail: Object3D
  private t = 0
  private phase = 0
  constructor(kit: Kit) {
    super()
    this.add(this.rig)
    const rig = this.rig, still = new Group(), skin = '#ffe3b8'
    for (const s of [-1, 1]) {
      const leg = kit.group(kit.at(kit.capsule(0.1, 0.24, FUR, A), 0, -0.2, 0))
      const foot = kit.at(kit.ball(0.14, skin, A), 0, -0.38, 0.08)
      foot.scale.set(1, 0.6, 1.5)
      leg.add(foot)
      leg.position.set(s * 0.18, 0.46, 0)
      const arm = kit.group(kit.at(kit.capsule(0.085, 0.42, FUR, A), 0, -0.26, 0), kit.at(kit.ball(0.12, skin, A), 0, -0.54, 0))
      arm.position.set(s * 0.27, 0.95, 0)
      this.legs.push(leg)
      this.arms.push(arm)
      rig.add(leg, arm)
      still.add(kit.at(kit.ball(0.2, FUR, A), s * 0.46, 1.44, -0.02))
      const inner = kit.at(kit.ball(0.12, skin, A), s * 0.48, 1.44, 0.12)
      inner.scale.z = 0.6
      still.add(inner)
    }
    still.add(kit.at(kit.capsule(0.28, 0.3, FUR, A), 0, 0.72, 0))
    const belly = kit.at(kit.ball(0.22, skin, A), 0, 0.68, 0.13)
    belly.scale.y = 1.25
    still.add(belly)
    const head = kit.at(kit.ball(0.44, FUR, A), 0, 1.42, 0)
    const mask = kit.at(kit.ball(0.36, skin, A), 0, 1.38, 0.13)
    mask.scale.set(1.08, 0.95, 1)
    this.face = kit.face(0.74, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }, 0.375)
    this.face.position.copy(mask.position)
    this.face.scale.set(1.06, 0.98, 1)
    this.tail = kit.at(kit.tube([[0, 0, 0], [0, 0.02, -0.4], [0, 0.32, -0.72], [0, 0.72, -0.68], [0, 0.82, -0.4], [0, 0.6, -0.34], [0, 0.55, -0.5]], 0.075, FUR, { ...A, taper: 0.35 }), 0, 0.55, -0.2)
    this.pants = kit.at(pants(kit), 0, 1.6, -0.06, -0.16)
    this.sock = kit.group(sock(kit, YELLOW, MAGENTA, true))
    this.sock.position.set(0.06, 1.72, 0)
    this.sock.rotation.z = Math.PI - 0.25
    this.sock.scale.set(1.5, 1, 1.5)
    this.sock.visible = false
    still.add(head, mask)
    rig.add(fuse(still), this.face, this.tail, this.pants, this.sock)
  }
  update(dt: number) {
    this.t += dt
    this.phase += dt * (this.speed > 0.2 ? 6 + this.speed * 1.6 : 0)
    const T = this.t, run = this.speed > 0.2, s = Math.sin(this.phase)
    let hop = run ? Math.abs(s) * 0.2 : Math.abs(Math.sin(T * 2.2)) * 0.03, tilt = run ? 0.18 : 0, sway = 0
    let leg = run ? s * 1.1 : 0, armX = run ? s * 1.2 : Math.sin(T * 2) * 0.12, armZ = 0.35
    if (this.mode === 'giggle') {
      hop = Math.abs(Math.sin(T * 11)) * 0.18
      sway = Math.sin(T * 14) * 0.2
      leg = 0
      armX = 0
      armZ = 2.5 + Math.sin(T * 18) * 0.35
      tilt = -0.1
    } else if (this.mode === 'air') {
      hop = 0
      leg = 0.7
      armX = 0
      armZ = 2.2 + Math.sin(T * 20) * 0.3
    } else if (this.mode === 'flop') {
      hop = 0.05
      tilt = -1.4
      leg = Math.sin(T * 9) * 0.5 - 0.7
      armX = 0
      armZ = 1.4 + Math.sin(T * 9) * 0.3
    }
    this.rig.position.y = hop
    this.rig.rotation.set(tilt, 0, sway)
    for (const i of [0, 1]) {
      const d = i ? 1 : -1
      this.legs[i].rotation.x = this.mode === 'stand' ? leg * d : leg
      this.arms[i].rotation.set(-armX * d, 0, d * armZ)
    }
    this.tail.rotation.y = Math.sin(T * (run ? 9 : 3)) * 0.3
  }
}

/** The very serious Official Measurer of Bendiness. Faces +Z. */
export function worm(kit: Kit) {
  const parts: [number, number, number][] = [[0.2, 0.2, -1.05], [0.26, 0.26, -0.68], [0.31, 0.42, -0.28], [0.34, 0.78, 0]]
  const balls = parts.map(([r, y, z], i) => kit.at(kit.ball(r, i % 2 ? '#97cc55' : LEAF, A), 0, y, z))
  const head = new Group()
  head.position.set(0, 1.26, 0.1)
  const face = kit.face(0.78, 'happy', { eyes: 'dot' }, 0.415)
  const tash = kit.at(kit.tube([[-0.24, -0.02, 0], [-0.1, 0.05, 0.03], [0, 0, 0.04], [0.1, 0.05, 0.03], [0.24, -0.02, 0]], 0.045, STALK, A), 0, -0.2, 0.4)
  head.add(kit.ball(0.4, LEAF, A), face, tash)
  head.add(kit.at(kit.cyl(0.3, 0.3, 0.05, '#2a2730', { ...A, press: 0.3 }), 0, 0.33, 0, -0.08), kit.at(kit.cyl(0.2, 0.19, 0.3, '#2a2730', { ...A, press: 0.3 }), 0, 0.35, 0, -0.08), kit.at(kit.cyl(0.205, 0.205, 0.07, MAGENTA, A), 0, 0.38, 0, -0.08))
  const ruler = kit.group(kit.at(kit.box(0.24, 1.7, 0.06, '#ffd21f', A), 0, 0.85, 0), kit.many(kit.box(0.1, 0.035, 0.02, '#23202a').geometry, 8, '#23202a', (i, d) => void d.position.set(-0.06, 0.18 + i * 0.19, 0.035), A))
  ruler.position.set(0.62, 0, 0.15)
  ruler.rotation.z = -0.08
  const g = kit.group(...balls, head, ruler)
  let t = 0
  return {
    object: g, face,
    update(dt: number) {
      t += dt
      balls.forEach((b, i) => (b.position.y = parts[i][1] + Math.max(0, Math.sin(t * 2.4 - i * 0.9)) * (i < 3 ? 0.12 : 0.03)))
      head.rotation.z = Math.sin(t * 1.2) * 0.07
    },
  }
}

/** She slides along on a peel, spinning once. Harmless and very stylish. */
export function slip(s: Tools, p: Player) {
  if (!p.enabled || !p.onGround) return false
  p.enabled = false
  p.pose = 'fly'
  p.shove(p.forward, 10)
  s.audio.play('slide')
  s.puff(p.position, YELLOW, 10)
  let was = 0
  void s.tween(0.8, (k) => {
    p.forward.applyAxisAngle(p.up, (k - was) * Math.PI * 2)
    was = k
    if (k < 1) return
    p.enabled = true
    p.pose = 'auto'
  })
  return true
}
