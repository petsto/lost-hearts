import { CylinderGeometry, Group, type Object3D } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { clamp, damp, lerp, TAU } from '../core/math'
import { freshId } from './crayon'
import type { Face } from './face'
import { kit } from './kit'

const SKIN = '#ffd9b0', HAIR = '#6b4334', MAGENTA = '#c92fa0', BOOT = '#1f1d24', FLAME = '#f0533a'
const A = { always: true } as const

export type GirlPose = 'auto' | 'idle' | 'run' | 'fly' | 'sit' | 'cheer' | 'wave' | 'dance' | 'carry' | 'push'

/** Our explorer, straight from the drawing: braids, magenta dress, black rocket boots. Faces +Z, about 1.8 tall, origin at her feet. */
export class Girl extends Group {
  pose: GirlPose = 'auto'
  /** Walk speed for the run cycle (units/s) when pose is 'auto'. */
  speed = 0
  airborne = false
  /** 0..1 flame size. */
  thrust = 0
  readonly face: Face
  /** Attach held things here (above her head for 'carry'). */
  readonly hands = new Group()
  private body = new Group()
  private head = new Group()
  private arms: Group[] = []
  private legs: Group[] = []
  private flames: Group[] = []
  private braids: Object3D[][] = [[], []]
  private phase = 0
  private time = Math.random() * 9
  private swing = 0
  private lastY = 0

  constructor() {
    super()
    this.add(this.body)
    const dress = freshId()
    this.body.add(kit.at(kit.capsule(0.15, 0.34, MAGENTA, { ...A, id: dress }), 0, 0.93, 0))
    this.body.add(kit.at(kit.cyl(0.13, 0.36, 0.42, MAGENTA, { ...A, id: dress }), 0, 0.5, 0))
    this.body.add(kit.at(kit.cyl(0.065, 0.075, 0.14, SKIN, A), 0, 1.13, 0))
    for (const s of [-1, 1]) {
      const leg = new Group()
      leg.position.set(s * 0.13, 0.55, 0)
      leg.add(kit.at(kit.cyl(0.045, 0.045, 0.4, SKIN, A), 0, -0.42, 0))
      const boot = freshId()
      leg.add(kit.at(kit.capsule(0.085, 0.12, BOOT, { ...A, id: boot, press: 0.3 }), 0, -0.38, 0))
      const toe = kit.at(kit.ball(0.1, BOOT, { ...A, id: boot, press: 0.3 }), 0, -0.47, 0.07)
      toe.scale.set(1, 0.72, 1.35)
      leg.add(toe)
      const flame = new Group()
      const zig: [number, number][] = [[-0.11, 0], [-0.14, -0.26], [-0.06, -0.17], [-0.02, -0.42], [0.05, -0.18], [0.12, -0.3], [0.11, 0]]
      flame.add(kit.cutout(zig, 0.05, FLAME, { ...A, bevel: 0 }))
      flame.add(kit.at(kit.cutout(zig.map(([x, y]) => [x * 0.5, y * 0.55]), 0.09, '#ffc928', { ...A, bevel: 0 }), 0, 0, 0))
      flame.position.y = -0.54
      leg.add(flame)
      this.flames.push(flame)
      this.legs.push(leg)
      this.body.add(leg)

      const arm = new Group()
      arm.position.set(s * 0.17, 1.08, 0)
      const sleeve = kit.cyl(0.055, 0.075, 0.44, MAGENTA, A)
      sleeve.position.y = -0.44
      arm.add(sleeve, kit.at(kit.ball(0.085, SKIN, A), 0, -0.5, 0))
      this.arms.push(arm)
      this.body.add(arm)
    }
    this.head.position.y = 1.5
    const skull = kit.ball(0.34, SKIN, A)
    skull.scale.set(1, 1.14, 0.95)
    this.head.add(skull)
    const hair = freshId()
    const cap = kit.ball(0.365, HAIR, { ...A, id: hair })
    cap.scale.set(1.02, 1.06, 0.98)
    cap.position.set(0, 0.09, -0.075)
    this.head.add(cap)
    for (let i = -1; i <= 1; i++) {
      const f = kit.at(kit.ball(0.14, HAIR, { ...A, id: (hair + 0.12 * (i + 1)) % 1 }), i * 0.15, 0.3, 0.2, 0.5, 0, i * -0.3)
      f.scale.set(0.85, 0.6, 0.7)
      this.head.add(f)
    }
    this.face = kit.face(0.56, 'happy', { eyes: 'dot', cheeks: '#ff9db0' }, 0.345)
    this.face.scale.set(1, 1.1, 0.965)
    this.face.position.y = -0.05
    this.head.add(this.face)
    for (const s of [0, 1]) {
      const sx = s ? 1 : -1
      let parent: Object3D = this.head
      for (let i = 0; i < 4; i++) {
        const seg = new Group()
        seg.position.set(i ? sx * 0.135 : sx * 0.31, i ? 0 : 0.06, i ? 0 : -0.06)
        const knot = kit.at(kit.ball(0.1 - i * 0.008, HAIR, A), sx * 0.07, 0, 0)
        knot.scale.set(0.82, 1.05, 1)
        seg.add(knot)
        if (i === 3) seg.add(kit.at(kit.ball(0.05, MAGENTA, A), sx * 0.15, 0, 0))
        parent.add(seg)
        parent = seg
        this.braids[s].push(seg)
      }
    }
    this.body.add(this.head)
    this.hands.position.set(0, 2.05, 0)
    this.body.add(this.hands)
  }

  update(dt: number) {
    this.time += dt
    const T = this.time
    let pose = this.pose
    if (pose === 'auto') pose = this.airborne ? 'fly' : this.speed > 0.4 ? 'run' : 'idle'
    const moving = this.speed > 0.4
    this.phase += dt * (moving ? 5 + this.speed * 1.15 : 0)
    const sw = Math.sin(this.phase), k = damp(14, dt)
    const L = [0, 0], R = [0, 0], out = [0.22, 0.22]
    let bob = 0, lean = 0, twist = 0, headTilt = Math.sin(T * 1.3) * 0.05, hipDrop = 0
    const walk = () => {
      L[0] = sw * 0.95
      L[1] = -sw * 0.95
      bob = Math.abs(Math.cos(this.phase)) * 0.09
      lean = 0.13
    }
    switch (pose) {
      case 'run': walk(); R[0] = -sw * 0.9; R[1] = sw * 0.9; out[0] = out[1] = 0.35; break
      case 'fly': L[0] = 0.35; L[1] = -0.25; out[0] = out[1] = 1.35 + Math.sin(T * 16) * 0.12; lean = 0.1; break
      case 'sit': L[0] = L[1] = -1.45; R[0] = R[1] = -1.15; hipDrop = 0.32; break
      case 'cheer': R[0] = R[1] = -2.85; out[0] = out[1] = 0.35 + Math.sin(T * 13) * 0.2; bob = Math.abs(Math.sin(T * 8)) * 0.24; break
      case 'wave': R[1] = -2.6; out[1] = 0.4 + Math.sin(T * 11) * 0.4; headTilt = 0.14; break
      case 'dance': twist = Math.sin(T * 5) * 0.6; R[0] = -1.6 + Math.sin(T * 10); R[1] = -1.6 - Math.sin(T * 10); bob = Math.abs(Math.sin(T * 5)) * 0.14; L[0] = Math.max(0, Math.sin(T * 5)) * -0.6; L[1] = Math.max(0, -Math.sin(T * 5)) * -0.6; break
      case 'carry': if (moving) walk(); R[0] = R[1] = -2.95; out[0] = out[1] = 0.18; lean = 0; break
      case 'push': if (moving) walk(); R[0] = R[1] = -1.45; out[0] = out[1] = 0.1; lean = 0.25; break
      default: R[0] = Math.sin(T * 1.8) * 0.08; R[1] = -R[0]; bob = Math.sin(T * 2.2) * 0.012
    }
    for (const i of [0, 1]) {
      this.legs[i].rotation.x = lerp(this.legs[i].rotation.x, L[i], k)
      this.arms[i].rotation.x = lerp(this.arms[i].rotation.x, R[i], k)
      this.arms[i].rotation.z = lerp(this.arms[i].rotation.z, (i ? 1 : -1) * out[i], k)
    }
    this.body.position.y = lerp(this.body.position.y, bob - hipDrop, k)
    this.body.rotation.x = lerp(this.body.rotation.x, lean, k)
    this.body.rotation.y = lerp(this.body.rotation.y, twist, k)
    this.head.rotation.z = lerp(this.head.rotation.z, headTilt, k)
    const vy = (this.body.position.y - this.lastY) / Math.max(dt, 0.001)
    this.lastY = this.body.position.y
    const goal = pose === 'fly' ? 0.5 : pose === 'run' ? 0.12 - vy * 0.12 : Math.sin(T * 2) * 0.05 - 0.1 - vy * 0.1
    this.swing = lerp(this.swing, goal, damp(9, dt))
    this.braids.forEach((segs, s) => segs.forEach((g, i) => (g.rotation.z = (s ? 1 : -1) * (this.swing * (0.5 + i * 0.25) + Math.sin(this.phase * 2 + i) * 0.05))))
    const jet = Math.max(this.thrust, pose === 'fly' ? 0.45 : 0)
    this.flames.forEach((f, i) => {
      f.visible = jet > 0.05
      f.scale.set(1, jet * (1 + Math.sin(T * 38 + i * 2) * 0.28), 1)
      f.rotation.y = Math.floor(T * 11 + i) % 2 ? 0 : 1.57
    })
    this.face.update(dt)
  }
}

export const CAR_PARTS = 5
/** The flying brick car. Faces +Z, about 3.4 long. */
export class BrickCar extends Group {
  readonly seat = new Group()
  thrust = 0
  steer = 0
  private flames: Group[] = []
  private wheels: Object3D[] = []
  private front: Object3D[] = []
  private parts: Group[] = []
  private spinner?: Object3D
  private t = 0

  constructor() {
    super()
    const brick = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, studs = true, parent: Object3D = this) => {
      const id = freshId()
      parent.add(kit.at(kit.box(w, h, d, color, { ...A, id }), x, y + h / 2, z))
      if (studs) {
        const nx = Math.max(1, Math.round(w / 0.42)), nz = Math.max(1, Math.round(d / 0.42))
        // One mesh for all studs of a brick keeps drawing cheap.
        const parts = Array.from({ length: nx * nz }, (_, n) => new CylinderGeometry(0.12, 0.12, 0.09, 12)
          .translate(x + (((n % nx) + 0.5) / nx - 0.5) * w, y + h + 0.045, z + ((Math.floor(n / nx) + 0.5) / nz - 0.5) * d))
        parent.add(kit.mesh(mergeGeometries(parts), color, { ...A, id: (id + 0.07) % 1 }))
        parts.forEach((g) => g.dispose())
      }
    }
    brick(1.7, 0.32, 3.3, 0, 0.2, 0, '#c92fa0')
    brick(1.7, 0.36, 0.85, 0, 0.52, 1.15, '#ffd21f')
    brick(1.7, 0.36, 0.8, 0, 0.52, -1.25, '#3b8fd1')
    brick(0.3, 0.4, 1.25, 0.7, 0.52, 0.05, '#6fae3a')
    brick(0.3, 0.4, 1.25, -0.7, 0.52, 0.05, '#6fae3a')
    brick(0.84, 0.75, 0.3, 0, 0.88, -1.0, '#f08a24')
    const screen = kit.at(kit.box(1.4, 0.42, 0.08, '#bfe6f5', { ...A, press: -0.1 }), 0, 1.08, 0.72, -0.35, 0, 0)
    this.add(screen)
    this.add(kit.at(kit.ring(0.2, 0.035, '#1f1d24', A), 0, 1.02, 0.5, -0.9, 0, 0))
    const face = kit.face(1.05, 'happy', { eyes: 'dot', cheeks: '#f0533a' })
    face.position.set(0, 0.62, 1.66)
    this.add(face)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const w = new Group()
      const tyre = kit.cyl(0.4, 0.4, 0.3, '#2a2730', { ...A, press: 0.25 })
      tyre.rotation.z = Math.PI / 2
      tyre.position.x = 0.15
      const hub = kit.cyl(0.17, 0.17, 0.4, '#ffd21f', { ...A, sides: 6 })
      hub.rotation.z = Math.PI / 2
      hub.position.x = 0.2
      w.add(tyre, hub)
      w.position.set(sx * 0.98, 0.32, sz * 1.08)
      this.add(w)
      this.wheels.push(w)
      if (sz > 0) this.front.push(w)
      const nozzle = kit.at(kit.cyl(0.24, 0.17, 0.4, '#8d8b95', A), sx * 0.45, 0.62, -1.6, -Math.PI / 2, 0, 0)
      if (sz > 0) {
        this.add(nozzle)
        const f = new Group()
        f.add(kit.cone(0.2, 1.1, FLAME, A), kit.at(kit.cone(0.11, 0.65, '#ffc928', A), 0, 0.02, 0.1))
        f.position.set(sx * 0.45, 0.62, -1.98)
        f.rotation.x = -Math.PI / 2
        this.add(f)
        this.flames.push(f)
      }
    }
    this.seat.position.set(0, 0.2, -0.45)
    this.add(this.seat)
    // Upgrades, revealed as hearts are collected.
    const p = Array.from({ length: CAR_PARTS }, () => new Group())
    const nana = kit.tube([[-0.75, 0.25, 0], [-0.4, 0, 0.1], [0, -0.08, 0.14], [0.4, 0, 0.1], [0.75, 0.25, 0]], 0.13, '#ffd21f', A)
    p[0].add(kit.at(nana, 0, 0.3, 1.85))
    for (const s of [-1, 1]) {
      p[1].add(kit.at(kit.ball(0.26, '#c2185b', A), s * 0.6, 1.2, 1.25), kit.at(kit.tube([[0, 0, 0], [0.04, 0.25, 0], [s * 0.15, 0.45, 0]], 0.03, '#5d9a34', A), s * 0.6, 1.4, 1.25))
      const wing = kit.heart(0.62, '#f58fb0', { ...A, face: false, string: false })
      p[2].add(kit.at(wing, s * 1.35, 0.95, -0.7, 0, 0, s * -1.2))
      const c = ['#e23b2e', '#f08a24', '#ffd21f', '#6fae3a', '#3b8fd1']
      p[3].add(kit.at(kit.box(0.09, 0.9, 0.5, c[s + 1], A), s * 0.75, 1.3, -1.5, 0.3, 0, 0), kit.at(kit.box(0.09, 0.5, 0.4, c[s + 2], A), s * 0.75, 1.85, -1.68, 0.3, 0, 0))
    }
    const star = kit.star(0.42, '#ffd21f', { ...A, glow: '#fff3a0' })
    this.spinner = kit.at(star, 0, 2.6, -1.25)
    p[4].add(kit.at(kit.cyl(0.03, 0.03, 1.4, '#8d8b95', A), 0, 0.9, -1.25), this.spinner)
    // The first one must be easy to see from behind.
    this.parts = [p[2], p[0], p[1], p[3], p[4]]
    p.forEach((g) => this.add(g))
    this.setLevel(0)
  }
  setLevel(n: number) {
    this.parts.forEach((g, i) => (g.visible = i < n))
  }
  update(dt: number) {
    this.t += dt
    this.flames.forEach((f, i) => f.scale.set(1, 0.25 + this.thrust * (0.9 + Math.sin(this.t * 41 + i) * 0.25), 1))
    this.wheels.forEach((w) => (w.rotation.x += dt * (1 + this.thrust * 12)))
    this.front.forEach((w) => (w.rotation.y = -this.steer * 0.4))
    if (this.spinner) this.spinner.rotation.y += dt * 2
  }
}

/** The mystery sidekick. Nobody knows what it is. */
export class Whatsit extends Group {
  readonly face: Face
  private t = Math.random() * TAU
  private inner = new Group()
  constructor() {
    super()
    this.add(this.inner)
    const radius = (y: number) => 0.355 * Math.sin(Math.PI * clamp((y + 0.62) / 1.14) ** 1.5) ** 0.75
    const outline = Array.from({ length: 19 }, (_, i): [number, number] => {
      const y = -0.62 + (i / 18) * 1.14
      return [Math.max(0.001, radius(y)), y]
    })
    this.inner.add(kit.lathe(outline, '#c9399f', { ...A, doubleSide: false }))
    this.inner.add(kit.at(kit.cyl(0.15, 0.09, 0.16, '#e86cba', A), 0, 0.46, 0))
    const tail: [number, number][] = [[-0.07, 0], [-0.2, -0.32], [-0.05, -0.24], [0.02, -0.36], [0.08, -0.24], [0.22, -0.3], [0.07, 0]]
    this.inner.add(kit.at(kit.cutout(tail, 0.07, BOOT, { ...A, bevel: 0, press: 0.3 }), 0, -0.54, 0))
    const id = freshId()
    for (let i = 0; i < 26; i++) {
      const y = -0.36 + ((i * 7) % 26) * 0.029, a = i * 2.4 + 0.9
      if (Math.cos(a) > 0.5 && y > -0.04) continue
      this.inner.add(kit.at(kit.ball(0.02, '#3b1030', { ...A, id }), Math.sin(a) * radius(y), y, Math.cos(a) * radius(y)))
    }
    this.face = kit.face(0.5, 'happy', { eyes: 'dot' }, 0.36)
    this.face.position.y = 0.16
    this.inner.add(this.face)
    this.inner.add(kit.at(kit.heartling(0.17, '#f58fb0'), 0.09, -0.16, 0.315, 0.35, 0.25, 0))
    this.scale.setScalar(1.1)
  }
  update(dt: number) {
    this.t += dt
    this.inner.position.y = Math.sin(this.t * 2.6) * 0.12
    this.inner.rotation.z = Math.sin(this.t * 1.9) * 0.16
    this.inner.rotation.y = Math.sin(this.t * 0.9) * 0.3
    this.face.update(dt)
  }
}
