import { Group, IcosahedronGeometry, InstancedMesh, Object3D, Color, Vector3 } from 'three'
import { crayon } from '../art/crayon'
import { kit } from '../art/kit'
import type { Audio } from '../core/audio'
import type { L } from '../core/i18n'
import type { Input } from '../core/input'
import { ease as EASE, makeRng } from '../core/math'
import type { Tools } from './api'
import type { Line, UI } from './ui'

interface Bit {
  p: Vector3
  v: Vector3
  life: number
  max: number
  size: number
  spin: number
  drag: number
}
/** Pooled crayon crumbs. */
export class Particles {
  private bits: Bit[] = []
  private free: number[] = []
  readonly mesh: InstancedMesh
  private d = new Object3D()
  private c = new Color()
  /** Direction things fall; undefined = float. */
  gravity?: (p: Vector3, out: Vector3) => Vector3
  private g = new Vector3()
  constructor(private max = 420) {
    this.mesh = new InstancedMesh(new IcosahedronGeometry(0.5, 0), crayon('#fff', { always: true }), max)
    this.mesh.frustumCulled = false
    this.d.scale.setScalar(0)
    this.d.updateMatrix()
    for (let i = 0; i < max; i++) {
      this.bits.push({ p: new Vector3(), v: new Vector3(), life: 0, max: 1, size: 0, spin: 0, drag: 1 })
      this.mesh.setMatrixAt(i, this.d.matrix)
      this.mesh.setColorAt(i, this.c.set('#fff'))
      this.free.push(i)
    }
  }
  emit(p: Vector3, v: Vector3, color: string, size: number, life: number, drag = 1.5) {
    const i = this.free.pop()
    if (i === undefined) return
    const b = this.bits[i]
    b.p.copy(p)
    b.v.copy(v)
    b.life = b.max = life
    b.size = size
    b.drag = drag
    b.spin = Math.random() * 9
    this.mesh.setColorAt(i, this.c.set(color))
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
  }
  update(dt: number) {
    if (this.free.length === this.max) return
    this.bits.forEach((b, i) => {
      if (b.life <= 0) return
      b.life -= dt
      if (this.gravity) b.v.addScaledVector(this.gravity(b.p, this.g), -9 * dt)
      b.v.multiplyScalar(Math.exp(-b.drag * dt))
      b.p.addScaledVector(b.v, dt)
      const k = Math.max(0, b.life / b.max)
      this.d.position.copy(b.p)
      this.d.rotation.set(b.spin + b.life * 5, b.spin * 2 + b.life * 4, 0)
      this.d.scale.set(1, 0.35, 0.8).multiplyScalar(b.size * Math.min(1, k * 2.2))
      this.d.updateMatrix()
      this.mesh.setMatrixAt(i, this.d.matrix)
      if (b.life <= 0) this.free.push(i)
    })
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

export const PARTY = ['#e94fb0', '#ffd21f', '#3b8fd1', '#6fae3a', '#f08a24', '#e23b2e']

/** Shared services with automatic clean-up; the base of worlds and mini-games. */
export class Scope implements Tools {
  readonly kit = kit
  readonly rng
  readonly root = new Group()
  readonly particles = new Particles()
  time = 0
  dead = false
  protected updaters = new Set<(dt: number, time: number) => void>()
  shakeAmount = 0
  constructor(readonly input: Input, readonly audio: Audio, readonly ui: UI, seed: number) {
    this.rng = makeRng(seed)
    this.root.add(this.particles.mesh)
  }
  onUpdate(fn: (dt: number, time: number) => void) {
    this.updaters.add(fn)
    return () => void this.updaters.delete(fn)
  }
  after(seconds: number, fn: () => void) {
    let left = seconds
    const stop = this.onUpdate((dt) => {
      left -= dt
      if (left <= 0) {
        stop()
        fn()
      }
    })
  }
  every(seconds: number, fn: () => void) {
    let left = seconds
    return this.onUpdate((dt) => {
      left -= dt
      if (left <= 0) {
        left += seconds
        fn()
      }
    })
  }
  tween(seconds: number, fn: (k: number) => void, ease: (k: number) => number = EASE.inOut) {
    return new Promise<void>((resolve) => {
      let k = 0
      fn(ease(0))
      const stop = this.onUpdate((dt) => {
        k = Math.min(1, k + dt / seconds)
        fn(ease(k))
        if (k >= 1) {
          stop()
          resolve()
        }
      })
    })
  }
  toast(text: L) {
    this.ui.toast(text)
  }
  protected talkHook(_line: Line): ((talking: boolean) => void) | undefined {
    return undefined
  }
  async say(...lines: Line[]) {
    for (const l of lines) {
      if (this.dead) return
      await this.ui.say(l, undefined, this.talkHook(l))
    }
  }
  ask(line: Line, options: L[]) {
    return this.ui.say(line, options, this.talkHook(line))
  }
  confetti(at: Vector3, colors = PARTY, count = 50, size = 1) {
    const v = new Vector3(), up = new Vector3(0, 1, 0)
    this.particles.gravity?.(at, up)
    for (let i = 0; i < count; i++) {
      v.randomDirection().multiplyScalar(3 + Math.random() * 6).addScaledVector(up, 5 + Math.random() * 5).multiplyScalar(Math.sqrt(size))
      this.particles.emit(at, v, colors[i % colors.length], (0.22 + Math.random() * 0.24) * size, 1.2 + Math.random() * 1.2, 1)
    }
  }
  puff(at: Vector3, color = '#e9e2d2', count = 8, size = 0.28) {
    const v = new Vector3()
    for (let i = 0; i < count; i++) this.particles.emit(at, v.randomDirection().multiplyScalar(1 + Math.random() * 2.5), color, size * (0.6 + Math.random() * 0.8), 0.4 + Math.random() * 0.4, 2.5)
  }
  /** Set by the game: lets the player feel a shake. */
  static buzz?: (amount: number) => void
  shake(amount = 0.4) {
    Scope.buzz?.(amount)
    this.shakeAmount = Math.max(this.shakeAmount, amount)
  }
  tick(dt: number) {
    this.time += dt
    this.shakeAmount = Math.max(0, this.shakeAmount - dt * 1.6)
    for (const fn of [...this.updaters]) if (this.updaters.has(fn)) fn(dt, this.time)
    this.particles.update(dt)
  }
}
