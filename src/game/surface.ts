import { Group, Matrix4, Mesh, Object3D, type PerspectiveCamera, Quaternion, SphereGeometry, Vector3 } from 'three'
import { BrickCar, Girl, type GirlPose, Whatsit } from '../art/actors'
import { clearReveals, crayonMap, G, setReveal, skyMaterial } from '../art/crayon'
import { Face, makeHeartling } from '../art/face'
import { disposeTree } from '../art/kit'
import { PlanetPainter } from '../art/painter'
import { ballShape, drape, northAt, shapeGeometry, type WorldShape } from '../art/shape'
import type { Audio } from '../core/audio'
import type { L } from '../core/i18n'
import type { Input } from '../core/input'
import { clamp, damp, ease, hashString, lerp } from '../core/math'
import { save, worldSave, writeSave } from '../core/save'
import type { Gem, Interactable, Npc, Player, Surface, WorldDef } from './api'
import { Scope } from './tools'
import { GIRL, type Line, type Speaker, type UI, WHATSIT } from './ui'

const TXT = {
  talk: { en: 'Talk', bg: 'Поговори' },
  car: { en: 'Fly away', bg: 'Отлитаме' },
  play: { en: 'Play', bg: 'Играй' },
  gem: { en: 'Treasure! {gem}', bg: 'Съкровище! {gem}' },
  allGems: { en: 'You found all three treasures here!', bg: 'Намери и трите съкровища тук!' },
  needHearts: { en: 'Follow the yellow arrows! Somebody there needs you.', bg: 'Следвай жълтите стрелки! Там някой има нужда от теб.' },
  allDone: { en: 'Everybody is happy here! Shall we fly on?', bg: 'Тук всички са щастливи! Летим ли нататък?' },
  hidden: { en: 'Psst! Something is still hidden here…', bg: 'Псст! Тук още има нещо скрито…' },
} satisfies Record<string, L>

const m4 = new Matrix4(), X = new Vector3(), Z = new Vector3(), tmp = new Vector3(), tmp2 = new Vector3(), q0 = new Quaternion()
function basis(q: Quaternion, up: Vector3, forward: Vector3) {
  Z.copy(forward).addScaledVector(up, -forward.dot(up))
  if (Z.lengthSq() < 1e-6) Z.set(up.y, up.z, up.x).addScaledVector(up, -(up.y * up.x + up.z * up.y + up.x * up.z))
  Z.normalize()
  X.crossVectors(up, Z)
  return q.setFromRotationMatrix(m4.makeBasis(X, up, Z))
}

class Walker implements Player {
  readonly girl = new Girl()
  readonly position = new Vector3()
  readonly up = new Vector3(0, 1, 0)
  readonly forward = new Vector3(0, 0, 1)
  height = 0
  onGround = true
  enabled = true
  speed = 7
  jump = 9
  pose: GirlPose = 'auto'
  /** Camera heading, kept tangent to the ground. */
  readonly look = new Vector3(0, 0, 1)
  private vh = 0
  private fuel = 1
  private slide = new Vector3()
  private held?: Object3D
  private stepT = 0
  velocity = 0
  constructor(private w: World) {}
  teleport(lat: number, lon: number, heading = 0) {
    this.stand(this.w.shape.point(lat, lon), this.w.north(lat, lon, heading))
  }
  stand(at: Vector3, forward: Vector3) {
    this.w.shape.project(at, 0, this.position)
    this.w.shape.up(this.position, this.up)
    this.forward.copy(forward).addScaledVector(this.up, -forward.dot(this.up)).normalize()
    this.look.copy(this.forward)
    this.velocity = 0
    this.height = this.vh = 0
    this.apply(1)
    this.w.snapCamera()
  }
  launch(power: number) {
    this.vh = power
    this.height = Math.max(this.height, 0.05)
    this.onGround = false
    this.fuel = 1
  }
  shove(dir: Vector3, power: number) {
    this.slide.copy(dir).addScaledVector(this.up, -dir.dot(this.up)).normalize().multiplyScalar(power)
  }
  carry(o?: Object3D) {
    const was = this.held
    if (was) was.removeFromParent()
    this.held = o
    if (o) {
      this.girl.hands.add(o)
      o.position.set(0, 0, 0)
      o.quaternion.identity()
    }
    return was
  }
  private apply(k: number) {
    basis(q0, this.up, this.forward)
    this.girl.quaternion.slerp(q0, k)
    this.girl.position.copy(this.position)
  }
  update(dt: number) {
    const { input, shape } = this.w, ax = input.axis
    const on = this.enabled && !input.locked
    // steer relative to the camera
    this.look.addScaledVector(this.up, -this.look.dot(this.up)).normalize()
    const right = tmp2.crossVectors(this.look, this.up)
    const move = tmp.set(0, 0, 0)
    if (on) move.addScaledVector(this.look, ax.y).addScaledVector(right, ax.x)
    const want = Math.min(1, move.length())
    this.velocity = lerp(this.velocity, want * this.speed, damp(want ? 12 : 16, dt))
    if (want > 0.05) this.forward.lerp(move.normalize(), damp(13, dt)).addScaledVector(this.up, -this.forward.dot(this.up)).normalize()
    this.position.addScaledVector(this.forward, this.velocity * dt).addScaledVector(this.slide, dt)
    this.slide.multiplyScalar(Math.exp(-3 * dt))
    // turn the camera gently towards where she walks
    if (on && Math.abs(ax.x) > 0.05) this.look.applyAxisAngle(this.up, -ax.x * dt * (ax.y < -0.3 ? 0.9 : 1.5))
    // jump and hover
    let thrust = 0
    if (on && input.pressed('jump') && this.onGround) {
      this.launch(this.jump)
      this.w.audio.play('jump')
      this.w.puff(this.position, '#f0a36a', 6)
    } else if (on && this.jump > 0 && !this.onGround && this.vh < 1.5 && this.fuel > 0 && input.held('jump')) {
      this.fuel -= dt * 1.25
      this.vh = lerp(this.vh, 2.9, damp(9, dt))
      thrust = 1
      if (Math.random() < dt * 26) this.w.particles.emit(tmp.copy(this.girl.position).addScaledVector(this.up, -0.1), tmp2.copy(this.up).multiplyScalar(-4), Math.random() < 0.5 ? '#f0533a' : '#ffc928', 0.2, 0.35)
    }
    if (!this.onGround) {
      if (!thrust) this.vh -= 21 * dt
      this.height += this.vh * dt
      if (this.height <= 0) {
        this.height = 0
        this.onGround = true
        this.fuel = 1
        if (this.vh < -5) {
          this.w.audio.play('land')
          this.w.puff(this.position, undefined, 6, 0.22)
        }
        this.vh = 0
      }
    }
    this.w.collide(this.position, this.height)
    const oldUp = tmp.copy(this.up)
    shape.project(this.position, this.height, this.position)
    shape.up(this.position, tmp2)
    this.up.lerp(tmp2, damp(18, dt)).normalize()
    q0.setFromUnitVectors(oldUp, this.up)
    this.look.applyQuaternion(q0)
    this.forward.applyQuaternion(q0)
    this.apply(damp(16, dt))
    this.girl.speed = this.onGround ? this.velocity : 0
    this.girl.airborne = !this.onGround && this.height > 0.25
    this.girl.thrust = thrust
    this.girl.pose = this.pose !== 'auto' ? this.pose : this.held ? 'carry' : 'auto'
    this.girl.update(dt)
    if (this.onGround && this.velocity > 3) {
      this.stepT -= dt * this.velocity
      if (this.stepT < 0) {
        this.stepT = 2.2
        this.w.puff(this.position, undefined, 1, 0.18)
      }
    }
  }
}

interface Pickup {
  o: Object3D
  p: Vector3
  kind: 'heart' | 'treat' | 'gem'
  index: number
  on: boolean
  t: number
}

export class World extends Scope implements Surface {
  readonly shape: WorldShape
  readonly radius: number
  readonly player: Walker
  readonly planetFace: Face
  readonly body: Mesh
  readonly sky: Mesh
  private heartling: Mesh
  private solids: { p: Vector3; r: number; h: number }[] = []
  private interacts: (Interactable & { at: Vector3 | Object3D; r: number; use: () => void })[] = []
  private pickups: Pickup[] = []
  private npcs: { npc: Npc; speaker: Speaker; object: Object3D; turn: boolean; home: Quaternion }[] = []
  private beacons: { id: string; at: Vector3; obj: Object3D }[] = []
  private speakerFaces = new Map<Speaker, Face>()
  readonly car = new BrickCar()
  readonly buddy = new Whatsit()
  private shadow
  private camPos = new Vector3()
  private camUp = new Vector3(0, 1, 0)
  private camAim = new Vector3()
  private pitch = 0
  colour: number
  /** Set while a mini-game runs: hides other prompts. */
  busy = false
  onActivity?: (id: string) => void
  onLeave?: () => void
  onChange?: () => void
  freeCamera = false

  constructor(readonly def: WorldDef, readonly camera: PerspectiveCamera, input: Input, audio: Audio, ui: UI) {
    super(input, audio, ui, hashString(def.id))
    this.shape = def.shape?.() ?? ballShape(def.radius)
    this.radius = def.radius
    const sv = worldSave(def.id)
    const painter = new PlanetPainter()
    def.paint(painter)
    this.body = new Mesh(shapeGeometry(this.shape), crayonMap(painter.bake(2048), this.shape.useUv))
    this.sky = new Mesh(new SphereGeometry(50, 24, 16), skyMaterial(def.sky.paper, def.sky.scribble, def.sky.amount))
    this.sky.frustumCulled = false
    this.sky.renderOrder = -10
    this.root.add(this.sky, this.body)
    this.particles.gravity = (p, out) => this.shape.up(p, out)

    const { at, width = 62, ...style } = def.face
    this.planetFace = new Face(1, sv.restored ? 'happy' : 'sad', { lashes: true, ...style })
    this.planetFace.geometry.dispose()
    this.planetFace.geometry = drape(this.shape, at, width, width * 0.75, 0)
    this.planetFace.frustumCulled = false
    this.heartling = makeHeartling(1, '#f58fb0', 0, !sv.restored)
    this.heartling.geometry.dispose()
    this.heartling.geometry = drape(this.shape, at, 15, 18.75, -width * 0.62)
    this.root.add(this.planetFace, this.heartling)
    this.speakerFaces.set(def.speaker, this.planetFace)

    this.player = new Walker(this)
    this.speakerFaces.set(GIRL, this.player.girl.face)
    this.speakerFaces.set(WHATSIT, this.buddy.face)
    this.shadow = this.kit.shadow(1.3)
    this.root.add(this.player.girl, this.buddy, this.shadow)
    this.colour = 11 + this.doneCount() * 7

    // car, parked
    this.car.scale.setScalar(0.9)
    this.place(this.car, def.land[0], def.land[1], { heading: 35 })
    this.solid(this.car.position, 1.75, 1.4)
    this.interact(this.car, 3.1, TXT.car, () => this.onLeave?.())
    const south = this.north(def.land[0], def.land[1], 180), side = this.north(def.land[0], def.land[1], 90)
    this.player.stand(this.car.position.clone().addScaledVector(side, 3.6).addScaledVector(south, 1.5), south)
    this.buddy.position.copy(this.player.position).addScaledVector(this.player.up, 2)

    // the planet itself can be talked to while standing on its face
    this.interact(this.shape.point(at[0], at[1]), this.radius * 0.33, TXT.talk, () => {
      const list = this.isRestored() ? def.chatter.after : def.chatter.before
      void this.say({ who: def.speaker, text: list[Math.floor(Math.random() * list.length)], mood: this.planetFace.mood })
    })

    for (const [i, a] of def.activities.entries()) {
      const p = this.point(a.at[0], a.at[1])
      const b = this.kit.group()
      b.add(this.kit.at(this.kit.cutout([[-0.28, 1], [0.28, 1], [0.28, 0.1], [0.68, 0.1], [0, -0.8], [-0.68, 0.1], [-0.28, 0.1]], 0.2, i ? '#f58fb0' : '#ffd21f', { always: true, glow: '#fff' }), 0, 4.6, 0))
      b.add(this.kit.at(this.kit.halo(3.6, i ? '#e94fb0' : '#f0b400'), 0, 4.7, 0))
      this.place(b, a.at[0], a.at[1])
      this.beacons.push({ id: a.id, at: p, obj: b })
      this.interact(p, 2.6, a.prompt ?? TXT.play, () => this.onActivity?.(a.id))
    }
    def.build(this)
    for (const g of [0, 1, 2] as const) if (!this.pickups.some((x) => x.kind === 'gem' && x.index === g)) this.gem(g, -40 + g * 25, 100 + g * 80)
    this.sprinkle()
    this.refreshBeacons()
  }

  // --- placing --------------------------------------------------------------
  north(lat: number, lon: number, heading: number, out = new Vector3()) {
    return northAt(this.shape, lat, lon, heading, out)
  }
  point(lat: number, lon: number, h = 0) {
    return this.shape.point(lat, lon, h)
  }
  place<T extends Object3D>(o: T, lat: number, lon: number, opts: { h?: number; heading?: number; scale?: number; solid?: number } = {}): T {
    this.shape.point(lat, lon, opts.h ?? 0, o.position)
    basis(o.quaternion, this.shape.up(o.position), this.north(lat, lon, opts.heading ?? 0, new Vector3()))
    if (opts.scale) o.scale.setScalar(opts.scale)
    if (opts.solid) this.solid(o.position, opts.solid)
    if (!o.parent) this.root.add(o)
    return o
  }
  stand<T extends Object3D>(o: T, at: Vector3, opts: { h?: number; face?: Vector3 } = {}): T {
    this.shape.project(at, opts.h ?? 0, o.position)
    const up = this.shape.up(o.position)
    const f = opts.face ? new Vector3().subVectors(opts.face, o.position) : new Vector3(0, 0, 1).applyQuaternion(o.quaternion)
    basis(o.quaternion, up, f)
    if (!o.parent) this.root.add(o)
    return o
  }
  private clearOf(lat: number, lon: number, avoid: [number, number, number][]) {
    const p = this.shape.point(lat, lon)
    const near = (a: number, b: number, deg: number) => this.shape.point(a, b).distanceTo(p) < (deg * Math.PI * this.radius) / 180
    if (near(this.def.land[0], this.def.land[1], 17)) return false
    if (this.def.activities.some((a) => near(a.at[0], a.at[1], 12))) return false
    return !avoid.some(([a, b, r]) => near(a, b, r))
  }
  scatter(count: number, make: (i: number) => Object3D, o: { avoid?: [number, number, number][]; solid?: number; minScale?: number; maxScale?: number; latRange?: [number, number] } = {}) {
    const out: Object3D[] = [], [lo, hi] = o.latRange ?? [-85, 85]
    const s0 = Math.sin((lo * Math.PI) / 180), s1 = Math.sin((hi * Math.PI) / 180)
    const faceZone: [number, number, number] = [this.def.face.at[0], this.def.face.at[1], (this.def.face.width ?? 62) * 0.42]
    for (let i = 0, tries = 0; i < count && tries < count * 12; tries++) {
      const lat = (Math.asin(lerp(s0, s1, this.rng())) * 180) / Math.PI, lon = this.rng() * 360 - 180
      if (!this.clearOf(lat, lon, [faceZone, ...(o.avoid ?? [])])) continue
      const scale = lerp(o.minScale ?? 0.8, o.maxScale ?? 1.25, this.rng())
      out.push(this.place(make(i), lat, lon, { heading: this.rng() * 360, scale, solid: o.solid && o.solid * scale }))
      i++
    }
    return out
  }
  solid(at: Vector3, radius: number, height = 2.4) {
    const s = { p: at.clone(), r: radius, h: height }
    this.solids.push(s)
    return () => {
      const i = this.solids.indexOf(s)
      if (i >= 0) this.solids.splice(i, 1)
    }
  }
  collide(p: Vector3, height: number) {
    for (const s of this.solids) {
      if (height > s.h) continue
      tmp2.subVectors(p, s.p)
      const up = this.shape.up(p)
      tmp2.addScaledVector(up, -tmp2.dot(up))
      const d = tmp2.length(), r = s.r + 0.32
      if (d < r && p.distanceTo(s.p) < r + height + 1) p.addScaledVector(tmp2.normalize(), r - d)
    }
  }
  private where(at: Vector3 | Object3D) {
    return at instanceof Object3D ? at.getWorldPosition(tmp) : tmp.copy(at)
  }
  interact(at: Vector3 | Object3D, radius: number, label: L, use: () => void): Interactable {
    const list = this.interacts
    const it = {
      at, r: radius, label, use, enabled: true,
      remove: () => {
        const i = list.indexOf(it)
        if (i >= 0) list.splice(i, 1)
      },
    }
    list.push(it)
    return it
  }
  trigger(at: Vector3 | Object3D, radius: number, fn: () => void) {
    let inside = false
    return this.onUpdate(() => {
      const near = this.where(at).distanceTo(this.player.position) < radius
      if (near && !inside) fn()
      inside = near
    })
  }
  npc(o: Parameters<Surface['npc']>[0]): Npc {
    this.place(o.object, o.at[0], o.at[1], { heading: o.heading ?? 180, solid: o.solid ?? 0.6 })
    const npc: Npc = { object: o.object, face: o.face, lines: o.lines, setMood: (m) => o.face?.setMood(m) }
    if (o.face) this.speakerFaces.set(o.speaker, o.face)
    this.npcs.push({ npc, speaker: o.speaker, object: o.object, turn: o.turn ?? true, home: o.object.quaternion.clone() })
    this.interact(o.object, 2.7, o.label ?? TXT.talk, async () => {
      const lines = typeof npc.lines === 'function' ? npc.lines() : npc.lines
      if (Array.isArray(lines)) await this.say(...lines)
      else await lines
    })
    return npc
  }

  // --- collectibles -----------------------------------------------------------
  private addPickup(o: Object3D, p: Vector3, kind: Pickup['kind'], index = 0, on = true) {
    o.visible = on
    this.stand(o, p, { h: 0 })
    o.position.copy(p)
    const x: Pickup = { o, p: p.clone(), kind, index, on, t: Math.random() * 6 }
    this.pickups.push(x)
    return x
  }
  heart(lat: number, lon: number, h = 0) {
    const g = this.kit.group(this.kit.heart(0.33, '#f0668d', { always: true }), this.kit.halo(1.35, '#ffb03a'))
    this.addPickup(g, this.point(lat, lon, 1 + h), 'heart')
  }
  treat(lat: number, lon: number, h = 0) {
    const o = this.def.treat.build(this.kit)
    this.addPickup(this.kit.group(o, this.kit.halo(1.6, '#ffd21f')), this.point(lat, lon, 1 + h), 'treat')
  }
  gem(index: 0 | 1 | 2, lat: number, lon: number, opts: { h?: number; hidden?: boolean; hint?: L } = {}): Gem {
    const sv = worldSave(this.def.id), had = sv.gems[index]
    const o = this.def.gem.build?.(this.kit) ?? this.kit.gem(0.42, this.def.gem.color, { always: true, glow: '#ffffff' })
    const x = this.addPickup(this.kit.group(o, this.kit.halo(1.9, this.def.gem.color)), this.point(lat, lon, 1 + (opts.h ?? 0)), 'gem', index, !opts.hidden && !had)
    if (opts.hint) this.gemHints[index] = opts.hint
    return {
      object: x.o,
      get found() {
        return sv.gems[index]
      },
      reveal: () => {
        if (x.on || sv.gems[index]) return
        x.on = x.o.visible = true
        this.audio.play('sparkle')
        this.puff(x.p, this.def.gem.color, 14)
      },
    }
  }
  private gemHints: Partial<Record<number, L>> = {}
  private sprinkle() {
    const spots = (n: number, fn: (lat: number, lon: number, h: number) => void) => {
      for (let i = 0; i < n; i++) {
        // little trails of three: flat, or an arc to jump for; never inside the car or scenery
        let trail: [number, number][] = []
        for (let tries = 0; tries < 12; tries++) {
          const lat = (Math.asin(this.rng() * 1.8 - 0.9) * 180) / Math.PI, lon = this.rng() * 360
          trail = [-1, 0, 1].map((k) => [lat, lon + (k * 8) / Math.max(0.3, Math.cos((lat * Math.PI) / 180))])
          if (trail.every(([a, b]) => { const p = this.point(a, b); return this.solids.every((s) => s.p.distanceTo(p) > s.r + 0.5) })) break
        }
        const kind = this.rng()
        trail.forEach(([a, b], k) => fn(a, b, kind < 0.4 && k === 1 ? 1.7 : 0))
      }
    }
    spots(6, (a, b, h) => this.heart(a, b, h))
    spots(4, (a, b, h) => this.treat(a, b, h))
  }
  private collect(x: Pickup) {
    x.on = false
    const from = x.o.position.clone(), start = x.o.scale.x
    if (x.kind === 'gem') {
      const sv = worldSave(this.def.id)
      sv.gems[x.index] = true
      this.audio.play('gem')
      this.confetti(from, [this.def.gem.color, '#ffffff', '#ffd21f'], 36)
      this.ui.toast(TXT.gem, 'gem', { gem: this.gemName() })
      if (sv.gems.every(Boolean)) this.after(1.4, () => this.ui.toast(TXT.allGems, 'gem'))
      this.player.pose = 'cheer'
      this.after(1, () => (this.player.pose = 'auto'))
    } else {
      if (x.kind === 'heart') save.hearts++
      else save.fruit++
      this.audio.play(x.kind === 'heart' ? 'collect' : 'fruit', 1 + (save.hearts % 5) * 0.06)
      this.puff(from, x.kind === 'heart' ? '#f0668d' : this.def.gem.color, 5, 0.2)
    }
    writeSave()
    this.ui.bump()
    this.onChange?.()
    void this.tween(0.28, (k) => {
      x.o.position.lerpVectors(from, tmp.copy(this.player.position).addScaledVector(this.player.up, 1.3), k)
      x.o.scale.setScalar(start * (1 - k))
    }).then(() => (x.o.visible = false))
  }
  gemName = () => ''

  // --- story state --------------------------------------------------------------
  isDone(id: string) {
    return (worldSave(this.def.id).stars[id] ?? 0) > 0
  }
  isRestored() {
    return worldSave(this.def.id).restored
  }
  doneCount() {
    return this.def.activities.filter((a) => this.isDone(a.id)).length
  }
  refreshBeacons() {
    for (const b of this.beacons) b.obj.visible = !this.busy && !this.isDone(b.id)
  }
  hintLine(): Line {
    if (this.beacons.some((b) => !this.isDone(b.id))) return { who: WHATSIT, text: TXT.needHearts }
    const sv = worldSave(this.def.id), missing = sv.gems.findIndex((g) => !g)
    if (missing >= 0) return { who: WHATSIT, text: this.gemHints[missing] ?? TXT.hidden, mood: 'wink' }
    return { who: WHATSIT, text: TXT.allDone, mood: 'joy' }
  }
  /** The big moment: the heart goes back in and colour floods the planet. */
  async restore() {
    const sv = worldSave(this.def.id)
    this.input.locks++
    this.freeCamera = true
    this.player.pose = 'cheer'
    const [lat, lon] = this.def.face.at, w = this.def.face.width ?? 62
    const c = this.shape.point(lat, lon), up = this.shape.up(c), north = this.north(lat, lon, 0, new Vector3())
    const target = this.shape.project(tmp.copy(c).addScaledVector(north, -this.radius * Math.sin((w * 0.62 * Math.PI) / 180)), 0.2, new Vector3())
    const heart = this.kit.heart(1.3, '#f0668d', { always: true, glow: '#ffffff' })
    heart.add(this.kit.halo(5.5, '#ffd21f'))
    this.root.add(heart)
    const from = this.player.position.clone().addScaledVector(this.player.up, 2.6)
    const camFrom = this.camera.position.clone(), aimFrom = this.camAim.clone(), upFrom = this.camUp.clone()
    const camTo = c.clone().addScaledVector(up, this.radius * 2.5).addScaledVector(north, -this.radius * 0.9)
    this.audio.play('magic')
    await this.tween(2.6, (k) => {
      const lift = Math.sin(k * Math.PI)
      heart.position.lerpVectors(from, target, k)
      this.shape.project(heart.position, 2.4 * (1 - k) + lift * this.radius * 0.55, heart.position)
      this.shape.up(heart.position, tmp2)
      basis(heart.quaternion, north, up)
      heart.rotateY(k * 12.566)
      this.camera.position.lerpVectors(camFrom, camTo, ease.inOut(k))
      this.camUp.lerpVectors(upFrom, north, k).normalize()
      this.camAim.lerpVectors(aimFrom, c, k)
    })
    disposeTree(heart)
    this.heartling.removeFromParent()
    const geo = this.heartling.geometry
    this.heartling = makeHeartling(1, '#f58fb0')
    this.heartling.geometry = geo
    this.root.add(this.heartling)
    this.audio.play('fanfare')
    this.shake(0.5)
    this.planetFace.setMood('joy')
    this.confetti(target, undefined, 120, 3.5)
    sv.restored = true
    writeSave()
    this.onChange?.()
    const r0 = this.colour
    await this.tween(2.4, (k) => {
      this.colour = lerp(r0, this.radius * 5, k)
      this.colourAt.copy(target)
      this.colourMix = 1
      this.camera.position.copy(camTo).addScaledVector(north, Math.sin(k * 9) * 0.5)
    })
    this.confetti(c.clone().addScaledVector(up, 3), undefined, 90, 3.5)
    await this.wait(0.8)
    this.input.locks--
    await this.say(...this.def.restored)
    this.planetFace.setMood('happy')
    this.player.pose = 'auto'
    this.freeCamera = false
    this.refreshBeacons()
  }
  wait(s: number) {
    return new Promise<void>((r) => this.after(s, r))
  }
  private colourAt = new Vector3()
  private colourMix = 0

  protected override talkHook(line: Line) {
    const f = this.speakerFaces.get(line.who)
    if (!f) return undefined
    const was = f.mood
    if (line.mood) f.setMood(line.mood)
    return (talking: boolean) => {
      f.talking = talking
      if (!talking && line.mood && line.who !== this.def.speaker) this.after(1.5, () => f.mood === line.mood && f.setMood(was))
    }
  }

  // --- frame -----------------------------------------------------------------------
  snapCamera() {
    this.camUp.copy(this.player.up)
    this.cameraGoal(this.camPos, this.camAim)
  }
  private cameraGoal(pos: Vector3, aim: Vector3) {
    const p = this.player, dist = 8.4, h = 6 + this.pitch * 3
    tmp.copy(p.position)
    pos.copy(tmp).addScaledVector(p.look, -dist).addScaledVector(p.up, h)
    // never under the ground on small or curvy worlds
    this.shape.project(pos, 0, tmp2)
    const up = this.shape.up(pos)
    const clear = Z.subVectors(pos, tmp2).dot(up)
    if (clear < 2.6) pos.addScaledVector(p.up, 2.6 - clear)
    aim.copy(p.position).addScaledVector(p.up, 1.35).addScaledVector(p.look, 1.6)
  }
  private aimGoal = new Vector3()
  private posGoal = new Vector3()

  update(dt: number) {
    this.tick(dt)
    if (this.dead) return
    this.player.update(dt)
    const p = this.player, ptr = this.input.pointer, look = this.input.look
    if (!this.input.locked && ptr.down) {
      p.look.applyAxisAngle(p.up, -ptr.dx * 0.006)
      this.pitch = clamp(this.pitch + ptr.dy * 0.004, -0.8, 1.6)
    } else if (!this.input.locked && look.lengthSq() > 0) {
      p.look.applyAxisAngle(p.up, -look.x * 2.4 * dt)
      this.pitch = clamp(this.pitch - look.y * 1.5 * dt, -0.8, 1.6)
    }
    if (!this.freeCamera) {
      this.cameraGoal(this.posGoal, this.aimGoal)
      this.camPos.lerp(this.posGoal, damp(9, dt))
      this.camAim.lerp(this.aimGoal, damp(12, dt))
      this.camUp.lerp(p.up, damp(8, dt)).normalize()
      this.camera.position.copy(this.camPos)
    } else this.camPos.copy(this.camera.position)
    this.camera.up.copy(this.camUp)
    this.camera.lookAt(this.camAim)
    if (this.shakeAmount > 0) this.camera.position.addScaledVector(tmp.randomDirection(), this.shakeAmount * 0.3)

    this.shape.project(p.position, 0.05, this.shadow.position)
    basis(this.shadow.quaternion, p.up, p.look)
    this.shadow.scale.setScalar(1 / (1 + p.height * 0.35))

    // sidekick floats at her shoulder
    tmp.crossVectors(p.look, p.up)
    tmp2.copy(p.position).addScaledVector(p.up, 2.1).addScaledVector(tmp, 1.25).addScaledVector(p.look, 0.2)
    this.buddy.position.lerp(tmp2, damp(3.5, dt))
    basis(q0, p.up, tmp.subVectors(this.camera.position, this.buddy.position))
    this.buddy.quaternion.slerp(q0, damp(5, dt))
    this.buddy.update(dt)
    this.car.update(dt * 0.0001)
    this.planetFace.update(dt)

    for (const n of this.npcs) {
      n.npc.face?.update(dt)
      if (!n.turn) continue
      const d = n.object.position.distanceTo(p.position)
      if (d < 6) basis(q0, this.shape.up(n.object.position), tmp.subVectors(p.position, n.object.position))
      n.object.quaternion.slerp(d < 6 ? q0 : n.home, damp(5, dt))
    }
    const chest = this.aimGoal.copy(p.position).addScaledVector(p.up, 0.9)
    for (const x of this.pickups) {
      if (!x.on) continue
      x.t += dt
      x.o.children[0].rotation.y += dt * 1.8
      x.o.children[0].position.y = Math.sin(x.t * 2.5) * 0.14
      if (!this.busy && x.p.distanceTo(chest) < (x.kind === 'gem' ? 1.35 : 1.5)) this.collect(x)
    }
    for (const b of this.beacons) if (b.obj.visible) b.obj.position.copy(b.at).addScaledVector(this.shape.up(b.at), Math.abs(Math.sin(this.time * 3)) * 0.6)

    // what can she do here?
    let best: (typeof this.interacts)[number] | undefined, bd = Infinity
    if (!this.busy && !this.input.locked) for (const it of this.interacts) {
      if (!it.enabled) continue
      const d = this.where(it.at).distanceTo(p.position)
      if (d < it.r && d < bd) {
        bd = d
        best = it
      }
    }
    this.ui.prompt(best?.label)
    if (best && this.input.pressed('use')) best.use()

    // colour: a circle around her, growing with every good deed
    if (this.isRestored() && this.colourMix === 0) this.colour = this.radius * 5
    setReveal(0, p.position.x, p.position.y, p.position.z, this.isRestored() && this.colourMix ? 11 : this.colour)
    if (this.colourMix) setReveal(1, this.colourAt.x, this.colourAt.y, this.colourAt.z, this.colour)
  }
  /** Things worth pointing arrows at. */
  targets() {
    return this.busy ? [] : this.beacons.filter((b) => !this.isDone(b.id)).map((b, i) => ({ p: tmp.copy(b.at).addScaledVector(this.shape.up(b.at), 2.5).clone(), color: i ? '#f58fb0' : '#ffd21f' }))
  }
  grow() {
    if (this.isRestored()) return
    const from = this.colour, to = 11 + this.doneCount() * 7
    void this.tween(1.5, (k) => (this.colour = lerp(from, to, k)))
  }
  dispose() {
    this.dead = true
    clearReveals()
    G.uRevealAll.value = 0
    this.updaters.clear()
    const map = (this.body.material as unknown as { uniforms: { uMap: { value: { dispose(): void } } } }).uniforms.uMap.value
    map.dispose()
    disposeTree(this.root)
  }
}
