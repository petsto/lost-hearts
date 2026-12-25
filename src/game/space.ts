import { Group, IcosahedronGeometry, Mesh, Object3D, type PerspectiveCamera, Scene, SphereGeometry, Vector3 } from 'three'
import drawing from '../assets/drawing.jpg'
import { BrickCar, Girl, Whatsit } from '../art/actors'
import { clearReveals, crayonMap, G, setReveal, skyMaterial } from '../art/crayon'
import { Face, makeHeartling } from '../art/face'
import type { Focus } from '../art/post'
import { disposeTree, kit } from '../art/kit'
import { PlanetPainter } from '../art/painter'
import { ballShape, drape, shapeGeometry } from '../art/shape'
import type { Audio, Tune } from '../core/audio'
import type { L } from '../core/i18n'
import { t } from '../core/i18n'
import type { Input } from '../core/input'
import { clamp, damp, lerp, makeRng, smooth, TAU } from '../core/math'
import { save, writeSave } from '../core/save'
import { META, SPREAD, WORLD_IDS, type WorldId } from '../worlds/meta'
import { worlds } from '../worlds/registry'
import { Scope } from './tools'
import { GIRL, type UI, WHATSIT } from './ui'

export const SPACE_TUNE: Tune = {
  bpm: 112, root: 60, scale: 'major', lead: 'toybox', drums: 'bouncy',
  melody: '4 . 2 4 . 7 . 4  5 . 4 2 - . . .  4 . 2 4 . 7 . 9  8 . 7 5 - . . .  9 . 7 9 . 8 7 .  5 . 7 5 4 . 2 .  1 . 2 4 . 5 . 4  2 . 1 . 0 - . .',
  bass: '0 3 0 4 5 3 4 0',
}
const TXT = {
  land: { en: 'Land here', bg: 'Кацни тук' },
  auto: { en: 'Hold tight! The car knows the way.', bg: 'Дръж се! Колата знае пътя.' },
  part: { en: 'Your car got something new!', bg: 'Колата ти има нещо ново!' },
  keys: { en: 'Arrows steer · Space up · Shift down · M map', bg: 'Стрелките завиват · Интервал нагоре · Shift надолу · M карта' },
  padKeys: { en: '{L} steer · {A} up · {B} down · {X} land · {Y} map · {M} menu', bg: '{L} завиване · {A} нагоре · {B} надолу · {X} кацане · {Y} карта · {M} меню' },
} satisfies Record<string, L>

/** Hearts needed for each new car part. */
export const PART_AT = [20, 50, 90, 140, 200]
export const carLevel = (hearts: number) => PART_AT.filter((n) => hearts >= n).length

const QUIPS: { build: () => Object3D; text: L }[] = [
  {
    build: () => {
      const g = new Group()
      g.add(kit.tube([[0, 1.1, 0], [0, 0.2, 0], [0.15, -0.35, 0], [0.9, -0.5, 0]], 0.36, '#7fd4d2', { always: true }), kit.at(kit.ring(0.37, 0.09, '#e23b2e', { always: true }), 0, 1.05, 0, 1.57))
      g.add(kit.at(kit.ball(0.37, '#e23b2e', { always: true }), 0.92, -0.5, 0))
      return g
    },
    text: { en: 'So THIS is where all the lost socks go!', bg: 'Значи ЕТО къде отиват всички изгубени чорапи!' },
  },
  {
    build: () => {
      const g = new Group(), y = '#ffd21f'
      const b = kit.ball(0.8, y, { always: true })
      b.scale.set(0.9, 0.75, 1.2)
      g.add(b, kit.at(kit.ball(0.5, y, { always: true }), 0, 0.85, 0.65), kit.at(kit.cone(0.2, 0.4, '#f08a24', { always: true }), 0, 0.78, 1.08, 1.57), kit.at(kit.face(0.7, 'silly', { eyes: 'dot' }, 0.52), 0, 0.95, 0.65))
      return g
    },
    text: { en: 'Quack. That is all it says. Quack.', bg: 'Кряк. Само това казва. Кряк.' },
  },
  {
    build: () => {
      const g = new Group(), c = '#fffdf6'
      g.add(kit.at(kit.capsule(0.55, 0.8, c, { always: true }), 0, 0, 0, 1.57), kit.at(kit.ball(0.42, c, { always: true }), 0, 0.4, 1.05), kit.at(kit.ball(0.27, '#f5a9b8', { always: true }), 0, 0.27, 1.36))
      for (const s of [-1, 1]) {
        g.add(kit.at(kit.cone(0.09, 0.3, '#e8c66a', { always: true }), s * 0.25, 0.72, 1, 0, 0, s * -0.4), kit.at(kit.ball(0.24, '#3b3540', { always: true }), s * 0.4, 0.2, s * 0.3))
        for (const z of [-0.5, 0.5]) g.add(kit.at(kit.cyl(0.1, 0.12, 0.6, c, { always: true }), s * 0.3, -1, z))
      }
      const helmet = kit.at(kit.ring(0.62, 0.06, '#3b8fd1', { always: true }), 0, 0.35, 0.85)
      g.add(helmet, kit.at(kit.face(0.6, 'happy', { eyes: 'dot' }, 0.44), 0, 0.52, 1.05))
      return g
    },
    text: { en: 'A cow in space! She is on her way to the Milky Way.', bg: 'Крава в космоса! Отива на Млечния път.' },
  },
  {
    build: () => {
      const g = new Group(), c = '#fffdf6'
      const roll = kit.at(kit.cyl(0.6, 0.6, 1.1, c, { always: true }), -0.55, 0, 0, 0, 0, -1.57)
      g.add(roll, kit.at(kit.cyl(0.22, 0.22, 1.14, '#c9a27c', { always: true }), -0.57, 0, 0, 0, 0, -1.57))
      g.add(kit.tube([[0, -0.1, 0.6], [0.1, -0.7, 0.7], [-0.1, -1.4, 0.3], [0.1, -2.2, 0.6], [0, -3, 0.1]], 0.12, c, { always: true }))
      return g
    },
    text: { en: 'Toilet paper! Even aliens need it.', bg: 'Тоалетна хартия! И на извънземните им трябва.' },
  },
  {
    build: () => {
      const g = new Group()
      g.add(kit.lathe([[0, -0.6], [0.45, -0.6], [0.75, -0.2], [0.7, 0.3], [0.35, 0.6], [0, 0.62]], '#e94fb0', { always: true }), kit.at(kit.ball(0.12, '#ffd21f', { always: true }), 0, 0.7, 0))
      g.add(kit.tube([[0.7, 0, 0], [1.1, 0.1, 0], [1.3, 0.55, 0]], 0.12, '#e94fb0', { always: true }), kit.at(kit.ring(0.32, 0.08, '#e94fb0', { always: true }), -0.85, 0.05, 0))
      g.add(kit.at(kit.face(0.9, 'happy', { eyes: 'dot', cheeks: '#fff' }, 0.79), 0, 0, 0))
      return g
    },
    text: { en: 'A teapot! Tea-riffic!', bg: 'Чайник! Чай-ната на космоса е разкрита!' },
  },
]

interface Planet {
  id: WorldId
  g: Group
  spin: Group
  face: Face
  heart: Mesh
  pos: Vector3
  size: number
  bob: number
  update?: (dt: number, t: number) => void
  hop: number
}
const v1 = new Vector3(), v2 = new Vector3()
/** The car cannot fly further out than this. */
const EDGE = 235 * SPREAD

export class Space extends Scope {
  readonly scene = new Scene()
  readonly planets: Planet[] = []
  readonly car = new BrickCar()
  readonly girl = new Girl()
  readonly buddy = new Whatsit()
  readonly pos = new Vector3()
  yaw = 0
  speed = 0
  private vy = 0
  private bank = 0
  private boost = 0
  private camYaw = 0
  private camPitch = 0
  private items: { o: Object3D; on: boolean; kind: 'heart' | 'treat'; t: number }[] = []
  private loot = new Group()
  private rings: { o: Object3D; cool: number }[] = []
  private silly: { o: Object3D; cool: number; text: L; v: Vector3 }[] = []
  private target?: WorldId
  near?: WorldId
  /** 'fly' = player drives; 'free' = something else moves camera and car. */
  mode: 'fly' | 'free' = 'free'
  /** Everything in colour, for the intro and the finale. */
  allColour = 0
  dance = 0
  /** What stays sharp on screen. */
  readonly focus: Focus = { blur: 0, a: new Vector3(), ra: 1, b: new Vector3(), rb: 0, fall: 60 }
  /** Story scenes: rest the eye on this planet. */
  private look?: { id: WorldId; blur: number }
  private watch?: WorldId
  private watchK = 0
  onLand?: (id: WorldId) => void
  onHeart?: () => void

  constructor(readonly camera: PerspectiveCamera, input: Input, audio: Audio, ui: UI) {
    super(input, audio, ui, 77)
    const sky = new Mesh(new SphereGeometry(50, 24, 16), skyMaterial('#cbd9eb', '#86a9d2', 0.5))
    sky.frustumCulled = false
    sky.renderOrder = -10
    this.scene.add(sky, this.root)
    for (const id of WORLD_IDS) this.addPlanet(id)
    this.car.seat.add(this.girl)
    this.girl.pose = 'sit'
    this.girl.position.y = 0.05
    this.root.add(this.car, this.buddy, this.loot)
    this.decorate()
    this.restock()
    const e = META.earth
    this.pos.set(e.pos[0] + 6, e.pos[1] + 4, e.pos[2] + 34)
    this.yaw = Math.PI
    this.camYaw = this.yaw
    this.refresh()
  }

  private addPlanet(id: WorldId) {
    const def = worlds[id], m = META[id], shape = def.shape?.() ?? ballShape(def.radius)
    const g = new Group(), spin = new Group(), k = m.size / shape.radius
    const painter = new PlanetPainter()
    def.paint(painter)
    const body = new Mesh(shapeGeometry(shape, 72), crayonMap(painter.bake(512), shape.useUv))
    const { at, width = 62, ...style } = def.face
    const face = new Face(1, 'sad', { lashes: true, ...style })
    face.geometry.dispose()
    face.geometry = drape(shape, at, width, width * 0.75, 0, 0.14)
    const heart = makeHeartling(1, '#f58fb0')
    heart.geometry.dispose()
    heart.geometry = drape(shape, at, 19, 23.75, -width * 0.64, 0.14)
    const inner = new Group()
    inner.add(body, face, heart)
    let update: Planet['update']
    try {
      const x = def.spaceExtras?.(kit, shape.radius)
      if (x) {
        inner.add(x.object)
        update = x.update
      }
    } catch (e) {
      console.error(`spaceExtras of "${id}" failed`, e)
    }
    inner.scale.setScalar(k)
    // Turn the group so the face looks along +Z.
    inner.rotation.y = (-at[1] * Math.PI) / 180
    spin.add(inner)
    g.add(spin)
    g.position.set(...m.pos)
    this.root.add(g)
    this.planets.push({ id, g, spin, face, heart, pos: new Vector3(...m.pos), size: id === 'banana' ? m.size * 1.7 : m.size, bob: Math.random() * TAU, update, hop: 0 })
  }

  private decorate() {
    const r = makeRng(42)
    const spot = (o: Object3D, min = 40, max = 260, flat = 0.5) => {
      const a = r() * TAU, d = lerp(min, max, Math.sqrt(r())) * SPREAD
      o.position.set(Math.cos(a) * d, ((r() - 0.5) * 2 * d * flat) / SPREAD, Math.sin(a) * d)
      return !this.planets.some((p) => p.pos.distanceTo(o.position) < p.size * 1.7 + 4)
    }
    const starGeo = kit.star(1, '#fff', { depth: 0.3 }).geometry
    const cols = ['#ffd21f', '#ffd21f', '#f58fb0', '#8fd0ef', '#f3a043']
    this.root.add(kit.many(starGeo, 170, '#ffffff', (_i, o) => {
      while (!spot(o, 50, 330, 0.75));
      o.rotation.set(r() * 6, r() * 6, r() * 6)
      o.scale.setScalar(0.5 + r() * 1.5)
      return cols[Math.floor(r() * cols.length)]
    }, { always: true }))
    this.root.add(kit.many(new IcosahedronGeometry(1, 0), 130, '#ffffff', (_i, o) => {
      const a = r() * TAU, d = (84 + r() * 12) * SPREAD
      o.position.set(Math.cos(a) * d - 8, (r() - 0.5) * 12 - 20, Math.sin(a) * d)
      o.rotation.set(r() * 6, r() * 6, 0)
      o.scale.set(0.5 + r() * 1.4, 0.5 + r(), 0.5 + r() * 1.4)
      return ['#d8b48c', '#c3a0cf', '#f0cf7a'][Math.floor(r() * 3)]
    }, { always: true }))
    for (let i = 0; i < 9; i++) {
      const o = kit.group(kit.ring(4, 0.28, '#ffd21f', { always: true }), kit.ring(3.3, 0.13, '#f0668d', { always: true }))
      while (!spot(o, 45, 170, 0.06));
      o.lookAt(0, o.position.y, 0)
      o.rotateY(r() * 1.2)
      this.root.add(o)
      this.rings.push({ o, cool: 0 })
    }
    for (let i = 0; i < QUIPS.length * 2; i++) {
      const q = QUIPS[i % QUIPS.length], o = q.build()
      while (!spot(o, 40, 185, 0.05));
      o.scale.setScalar(1.5)
      this.root.add(o)
      this.silly.push({ o, cool: 0, text: q.text, v: new Vector3() })
    }
  }

  /** Lays out fresh hearts and fruit between the planets. */
  restock() {
    disposeTree(this.loot)
    this.loot = new Group()
    this.root.add(this.loot)
    this.items = []
    const add = (p: Vector3, kind: 'heart' | 'treat', o?: Object3D) => {
      if (this.planets.some((q) => q.pos.distanceTo(p) < q.size * 1.25)) return
      const g = kit.group(o ?? kit.heart(0.6, '#f0668d', { always: true, face: false, string: false }), kit.halo(kind === 'heart' ? 2.6 : 3, '#ffb03a'))
      g.position.copy(p)
      this.loot.add(g)
      this.items.push({ o: g, on: true, kind, t: Math.random() * 6 })
    }
    const path: WorldId[] = ['earth', 'heart', 'banana', 'jupiter', 'cherry', 'neptune', 'uranus', 'saturn', 'mars', 'earth', 'venus', 'sun', 'mercury', 'mars']
    for (let i = 1; i < path.length; i++) {
      const a = new Vector3(...META[path[i - 1]].pos), b = new Vector3(...META[path[i]].pos), side = new Vector3().subVectors(b, a).cross(new Vector3(0, 1, 0)).normalize()
      const n = Math.floor(a.distanceTo(b) / (9 * SPREAD))
      for (let k = 1; k < n; k++) {
        const q = k / n
        v1.lerpVectors(a, b, q).addScaledVector(side, Math.sin(q * Math.PI) * 9 * (i % 2 ? 1 : -1))
        v1.y += Math.sin(q * 9) * 2.5
        add(v1, 'heart')
      }
    }
    // Every world is circled by its own little treats, like the cherry and the heart in the drawing.
    for (const p of this.planets) for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + p.bob
      try {
        const o = worlds[p.id].treat.build(kit)
        o.scale.multiplyScalar(1.7)
        add(v1.set(p.pos.x + Math.cos(a) * p.size * 1.75, p.pos.y + Math.sin(a * 2) * 2, p.pos.z + Math.sin(a) * p.size * 1.75), 'treat', o)
      } catch (e) {
        console.error(`treat of "${p.id}" failed`, e)
      }
    }
  }

  /** Moods and hearts according to the save. */
  refresh() {
    for (const p of this.planets) {
      const ok = !!save.worlds[p.id]?.restored || this.allColour > 0
      p.face.setMood(ok ? 'happy' : 'sad')
      p.heart.visible = ok
    }
    this.car.setLevel(carLevel(save.hearts))
    clearReveals()
  }
  planet(id: WorldId) {
    return this.planets.find((p) => p.id === id)!
  }
  /** The planet she just took off from: no need to point back at it. */
  private left?: WorldId
  /** The closest planet that still needs its heart, with nothing in the way. */
  private nextFrom(id: WorldId) {
    const from = this.planet(id).pos, dir = new Vector3(), rel = new Vector3()
    return this.planets
      .filter((p) => p.id !== id && !save.worlds[p.id]?.restored)
      .sort((a, b) => a.pos.distanceTo(from) - b.pos.distanceTo(from))
      .find((p) => {
        const far = dir.subVectors(p.pos, from).length()
        dir.divideScalar(far)
        return this.planets.every((q) => {
          if (q === p || q.id === id) return true
          const along = rel.subVectors(q.pos, from).dot(dir)
          return along < 0 || along > far || rel.addScaledVector(dir, -along).length() > q.size + 5
        })
      })
  }
  /** Put the car just off a planet, facing the next one that needs help. */
  leaveFrom(id: WorldId, next: { pos: Vector3 } | null | undefined = this.nextFrom(id)) {
    const p = this.planet(id)
    this.left = next ? id : undefined
    if (next) v1.subVectors(next.pos, p.pos).setY(0).normalize()
    else v1.copy(p.pos).setY(0).normalize()
    if (v1.lengthSq() < 0.1) v1.set(0.4, 0, 1).normalize()
    this.pos.copy(p.pos).addScaledVector(v1, p.size + 11)
    this.yaw = this.camYaw = Math.atan2(v1.x, v1.z)
    this.speed = 24
    this.mode = 'fly'
    this.target = undefined
    this.snap()
  }
  /** Parked a little way off, looking at a planet with the Sun behind it. */
  startAt(id: WorldId) {
    this.leaveFrom(id, null)
    const p = this.planet(id)
    this.pos.addScaledVector(v1.copy(this.pos).sub(p.pos).setY(0).normalize(), 26)
    this.pos.y = p.pos.y + 3
    this.yaw = this.camYaw = Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z)
    this.speed = 0
    this.snap()
  }
  goTo(id: WorldId) {
    this.target = id
    this.ui.toast(TXT.auto)
  }
  get position() {
    return this.pos
  }

  private drive(dt: number) {
    const { axis } = this.input, i = this.input
    let steer = axis.x, gas = axis.y, lift = (i.held('jump') ? 1 : 0) - (i.held('sink') ? 1 : 0)
    if (this.target) {
      if (Math.abs(axis.x) + Math.abs(axis.y) > 0.3 || lift) this.target = undefined
      else {
        const p = this.planet(this.target)
        v1.subVectors(p.pos, this.pos)
        const dist = Math.hypot(v1.x, v1.z), dirX = v1.x / dist, dirZ = v1.z / dist
        const d = Math.atan2(Math.sin(Math.atan2(v1.x, v1.z) - this.yaw), Math.cos(Math.atan2(v1.x, v1.z) - this.yaw))
        // fly over anything in the way
        let height = p.pos.y, wait = false
        for (const o of this.planets) {
          if (o === p) continue
          v2.subVectors(o.pos, this.pos)
          const along = v2.x * dirX + v2.z * dirZ, side = Math.abs(v2.x * dirZ - v2.z * dirX)
          if (along < -o.size - 6 || along > Math.min(dist, 75) || side > o.size + 8) continue
          const top = o.pos.y + o.size + 7
          height = Math.max(height, top)
          if (this.pos.y < top - 3 && along < o.size + 14) wait = true
        }
        steer = clamp(-d * 2.2, -1, 1)
        gas = wait || dist < p.size + 5 ? 0 : Math.abs(d) > 1.2 ? 0.3 : 1
        lift = clamp((height - this.pos.y) / 6, -1, 1)
        if (this.pos.distanceTo(p.pos) < p.size + 10) this.target = undefined
      }
    }
    this.boost = Math.max(0, this.boost - dt)
    const top = this.boost > 0 ? 74 : 36
    const goal = gas > 0 ? gas * top : gas < 0 ? gas * 12 : this.boost > 0 ? top : 0
    this.speed = lerp(this.speed, goal, damp(gas ? 2.4 : 1.1, dt))
    this.yaw -= steer * dt * 1.75
    this.vy = lerp(this.vy, lift * 17, damp(5, dt))
    this.bank = lerp(this.bank, steer * 0.42, damp(6, dt))
    this.pos.x += Math.sin(this.yaw) * this.speed * dt
    this.pos.z += Math.cos(this.yaw) * this.speed * dt
    this.pos.y = clamp(this.pos.y + this.vy * dt, -48, 58)
    // soft edge of the paper
    const far = Math.hypot(this.pos.x, this.pos.z)
    if (far > EDGE) {
      this.pos.x *= EDGE / far
      this.pos.z *= EDGE / far
    }
    this.car.steer = steer
    this.car.thrust = clamp(Math.abs(this.speed) / 40 + (this.boost > 0 ? 0.6 : 0), 0, 1.7)
    // planets are squishy: slide around them
    let near: WorldId | undefined
    let nd = Infinity
    for (const p of this.planets) {
      v1.subVectors(this.pos, p.pos)
      const d = v1.length(), r = p.size + 3
      if (d < r) {
        this.pos.addScaledVector(v1.normalize(), r - d)
        if (p.hop <= 0 && Math.abs(this.speed) > 20) {
          p.hop = 1
          this.audio.play('boing', 0.8)
          this.speed *= 0.5
        }
      }
      if (d < p.size + 13 && d - p.size < nd) {
        nd = d - p.size
        near = p.id
      }
    }
    this.near = near
    this.ui.prompt(near && !this.input.locked ? { en: `${TXT.land.en}: ${META[near].name.en}`, bg: `${TXT.land.bg}: ${META[near].name.bg}` } : undefined)
    if (near && i.pressed('use')) this.onLand?.(near)

    for (const x of this.rings) {
      x.cool -= dt
      if (x.cool < 0 && x.o.position.distanceTo(this.pos) < 4.6) {
        x.cool = 3
        this.boost = 2.2
        this.audio.play('whoosh')
        this.audio.play('star')
        this.confetti(x.o.position, ['#ffd21f', '#f0668d', '#fff'], 26)
      }
    }
    for (const s of this.silly) {
      s.cool -= dt
      if (s.cool < 0 && s.o.position.distanceTo(this.pos) < 5) {
        s.cool = 9
        s.v.subVectors(s.o.position, this.pos).setY(0).normalize().multiplyScalar(16)
        this.audio.play('boing')
        this.puff(s.o.position, '#ffd21f', 10, 0.5)
        this.ui.toast(s.text)
      }
    }
  }

  snap() {
    this.camera.up.set(0, 1, 0)
    this.camGoal(this.camera.position)
  }
  private camGoal(out: Vector3) {
    const y = this.camYaw
    return out.set(this.pos.x - Math.sin(y) * 11.5, this.pos.y + 5.2 + this.camPitch * 6, this.pos.z - Math.cos(y) * 11.5)
  }

  /** Keep the car and the planet she is heading for sharp; let the rest go soft. */
  private updateFocus(dt: number) {
    const f = this.focus, gap = (p: Planet) => p.pos.distanceTo(this.pos) - p.size
    const ball = (p: Planet) => p.size * (p.id === 'saturn' ? 2.6 : 1.6)
    if (this.look) {
      const p = this.planet(this.look.id)
      f.a.copy(p.g.position)
      f.b.copy(p.g.position)
      f.ra = f.rb = ball(p)
      f.fall = 45
      f.blur = this.look.blur
      return
    }
    f.blur = lerp(f.blur, this.mode === 'fly' ? lerp(0.55, 1, this.watchK) : 0, damp(2.5, dt))
    if (this.mode !== 'fly') return
    // The autopilot's goal, else the planet right here, else the one straight ahead.
    let want = this.target && this.planet(this.target), best = Infinity
    if (!want) for (const p of this.planets) {
      const g = gap(p), x = p.pos.x - this.pos.x, z = p.pos.z - this.pos.z, mine = p.id === this.watch
      const ahead = (x * Math.sin(this.yaw) + z * Math.cos(this.yaw)) / Math.hypot(x, z)
      // close by: anywhere in view. Further off: only when she steers towards it.
      if (ahead < (g < (mine ? 56 : 48) ? (mine ? 0.3 : 0.4) : mine ? 0.78 : 0.86) || g > 280) continue
      // stick with the current one unless another is clearly closer
      const score = g - (mine ? 14 : 0)
      if (score < best) {
        best = score
        want = p
      }
    }
    if (want?.id === this.watch) this.watchK = Math.min(1, this.watchK + dt * 0.9)
    else if ((this.watchK -= dt * 1.2) <= 0) {
      this.watchK = 0
      this.watch = want?.id
    }
    f.a.copy(this.pos)
    f.ra = 22
    f.fall = lerp(120, 70, this.watchK)
    if (this.watch) {
      const p = this.planet(this.watch)
      f.b.copy(p.g.position)
      f.rb = lerp(-f.fall, ball(p), smooth(0, 1, this.watchK))
    } else f.rb = -999
  }

  update(dt: number) {
    this.tick(dt)
    if (this.mode === 'fly') {
      this.drive(dt)
      const ptr = this.input.pointer, look = this.input.look
      if (ptr.down && !this.input.locked) {
        this.camYaw -= ptr.dx * 0.006
        this.camPitch = clamp(this.camPitch + ptr.dy * 0.004, -0.9, 1.5)
      } else if (look.lengthSq() > 0) {
        this.camYaw -= look.x * 2.4 * dt
        this.camPitch = clamp(this.camPitch - look.y * 1.5 * dt, -0.9, 1.5)
      } else this.camYaw += Math.atan2(Math.sin(this.yaw - this.camYaw), Math.cos(this.yaw - this.camYaw)) * damp(2.8, dt)
      this.camera.position.lerp(this.camGoal(v1), damp(8, dt))
      this.camera.up.set(0, 1, 0)
      this.camera.lookAt(v1.set(this.pos.x + Math.sin(this.camYaw) * 7, this.pos.y + 1.4, this.pos.z + Math.cos(this.camYaw) * 7))
      this.camera.fov = lerp(this.camera.fov, this.boost > 0 ? 68 : 52, damp(4, dt))
      this.camera.updateProjectionMatrix()
    }
    this.car.position.copy(this.pos)
    this.car.position.y += Math.sin(this.time * 2.1) * 0.14
    this.car.rotation.set(-this.vy * 0.022, this.yaw, 0, 'YXZ')
    this.car.rotateZ(this.bank)
    this.car.update(dt)
    this.girl.update(dt)
    v1.set(Math.cos(this.yaw) * -2.6, 1.9, Math.sin(this.yaw) * 2.6).add(this.pos)
    this.buddy.position.lerp(v1, damp(4, dt))
    if (this.buddy.position.distanceTo(this.pos) > 30) this.buddy.position.copy(v1)
    this.buddy.lookAt(this.camera.position)
    this.buddy.update(dt)
    if (this.speed > 8 && Math.random() < dt * (this.boost > 0 ? 60 : 24)) {
      const c = carLevel(save.hearts) >= 4 || this.boost > 0 ? ['#e23b2e', '#f08a24', '#ffd21f', '#6fae3a', '#3b8fd1', '#c92fa0'][Math.floor(this.time * 12) % 6] : Math.random() < 0.5 ? '#f0533a' : '#ffc928'
      v1.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)).multiplyScalar(-2.4).add(this.pos)
      v1.y += 0.7
      this.particles.emit(v1, v2.randomDirection().multiplyScalar(0.8), c, 0.5, 0.9, 1)
    }
    for (const s of this.silly) {
      s.o.rotation.x += dt * 0.25
      s.o.rotation.y += dt * 0.4
      s.o.position.addScaledVector(s.v, dt)
      s.v.multiplyScalar(Math.exp(-0.9 * dt))
    }
    for (const x of this.rings) x.o.children[1].rotation.z += dt
    for (const p of this.planets) {
      p.hop = Math.max(0, p.hop - dt * 1.4)
      const beat = Math.sin(this.time * 7 + p.bob)
      const squash = Math.sin(p.hop * 14) * p.hop * 0.09 + this.dance * beat * 0.07
      p.g.scale.set(1 + squash, 1 - squash, 1 + squash)
      p.g.position.copy(p.pos)
      p.g.position.y += Math.sin(this.time * 0.8 + p.bob) * 0.6 + this.dance * Math.abs(beat) * p.size * 0.28
      // Planets keep an eye on her.
      v1.subVectors(this.mode === 'fly' ? this.pos : this.camera.position, p.g.position)
      const want = Math.atan2(v1.x, v1.z)
      p.spin.rotation.y += Math.atan2(Math.sin(want - p.spin.rotation.y), Math.cos(want - p.spin.rotation.y)) * damp(1.6, dt)
      p.spin.rotation.z = this.dance * Math.sin(this.time * 3.5 + p.bob) * 0.2
      if (p.g.position.distanceTo(this.pos) < 130 || this.dance) p.update?.(dt, this.time)
      p.face.update(dt)
    }
    for (const x of this.items) {
      if (!x.on) continue
      const d = x.o.position.distanceTo(this.pos)
      x.o.visible = d < 120
      if (d > 120) continue
      x.t += dt
      x.o.children[0].rotation.y += dt * 2
      if (d < 7 && this.mode === 'fly') x.o.position.lerp(this.pos, damp(7, dt))
      if (d < 2.4 && this.mode === 'fly') {
        x.on = x.o.visible = false
        const before = carLevel(save.hearts)
        if (x.kind === 'heart') save.hearts++
        else save.fruit++
        writeSave()
        this.audio.play(x.kind === 'heart' ? 'collect' : 'fruit', 1 + (save.hearts % 8) * 0.05)
        this.puff(x.o.position, '#f0668d', 6, 0.4)
        this.onHeart?.()
        if (carLevel(save.hearts) > before) {
          this.car.setLevel(carLevel(save.hearts))
          this.audio.play('fanfare')
          this.confetti(this.pos, undefined, 70)
          this.ui.toast(TXT.part, 'star')
        }
      }
    }
    this.updateFocus(dt)
    // Colour: around the car, and around every planet that has its heart back.
    G.uRevealAll.value = this.allColour
    setReveal(0, this.pos.x, this.pos.y, this.pos.z, 26)
    this.planets.forEach((p, i) => setReveal(i + 1, p.g.position.x, p.g.position.y, p.g.position.z, save.worlds[p.id]?.restored ? p.size * 3.2 : 0))
  }
  targets() {
    const open = this.planets.filter((p) => !save.worlds[p.id]?.restored && p.id !== this.left)
    const list = this.target ? [this.planet(this.target)] : open.sort((a, b) => a.pos.distanceTo(this.pos) - a.size - b.pos.distanceTo(this.pos) + b.size).slice(0, 3)
    return list.map((p) => ({ p: v1.copy(p.g.position).setY(p.g.position.y + p.size * 1.25).clone(), color: META[p.id].color, label: t(META[p.id].name) }))
  }
  controls = TXT.keys
  padControls = TXT.padKeys

  // --- story scenes ------------------------------------------------------------
  /** The Sun sneezes and everybody loses their heart. */
  async intro() {
    const sun = { ...worlds.sun.speaker }, p = this.planet('sun')
    this.mode = 'free'
    this.allColour = 1
    this.refresh()
    this.dance = 0.35
    this.input.locks++
    const from = new Vector3(20, 34, 150), to = new Vector3(6, 14, 92)
    const shot = this.tween(4.5, (k) => {
      this.camera.position.lerpVectors(from, to, k)
      this.camera.lookAt(0, 2, 0)
      this.look = { id: 'sun', blur: smooth(0.45, 1, k) }
    })
    await shot
    await this.say({ who: sun, text: { en: 'Good morning, everybody! What a lovely day to be… to be… ah…', bg: 'Добро утро на всички! Какъв прекрасен ден да бъдем… да бъдем… а…' }, mood: 'happy' })
    p.face.setMood('wow')
    await this.say({ who: sun, text: { en: 'Aah… AAAH…', bg: 'Аа… АААА…' }, mood: 'wow' })
    this.audio.play('sneeze')
    await this.tween(0.45, (k) => p.g.scale.setScalar(1 + k * 0.2))
    p.face.setMood('sneeze')
    this.after(1.3, () => p.face.setMood('wow'))
    this.shake(1)
    this.dance = 0
    const hearts = this.planets.map((q) => {
      const h = kit.heart(q.size * 0.32, '#f0668d', { always: true })
      h.position.copy(q.pos)
      this.root.add(h)
      return { h, a: q.pos.clone(), b: q.pos.clone().normalize().multiplyScalar(150).add(new Vector3((Math.random() - 0.5) * 160, 70 + Math.random() * 60, (Math.random() - 0.5) * 60)) }
    })
    this.planets.forEach((q) => {
      q.heart.visible = false
      q.hop = 1
      if (q !== p) q.face.setMood('wow')
    })
    this.confetti(v1.set(0, -5, 32), ['#ffffff', '#ffe98a'], 160, 4)
    void this.tween(3.4, (k) => (this.allColour = 1 - smooth(0.1, 0.8, k)))
    await this.tween(3.4, (k) => {
      hearts.forEach(({ h, a, b }, i) => {
        h.position.lerpVectors(a, b, k)
        h.rotation.set(k * 5 + i, k * 9, 0)
      })
      // the lost hearts are the story now: sharpen while they fly away
      this.look = { id: 'sun', blur: 1 - 0.75 * Math.sin(smooth(0, 0.35, k) * Math.PI * 0.5) * (1 - smooth(0.8, 1, k)) }
      const s = this.shakeAmount
      this.camera.position.set(to.x + (Math.random() - 0.5) * s * 2, to.y + (Math.random() - 0.5) * s * 2, to.z + k * 6)
    })
    hearts.forEach(({ h }) => disposeTree(h))
    this.refresh()
    await this.say(
      { who: sun, text: { en: 'ACHOO! Oh dear. I sneezed everybody’s hearts away. And all the colours too!', bg: 'АПЧИХУ! Олеле. Издухах сърцата на всички. И всички цветове!' }, mood: 'sad' },
    )
    const cam0 = this.camera.position.clone()
    this.look = undefined
    this.startAt('earth')
    this.mode = 'free'
    this.camera.position.copy(cam0)
    const camA = this.camera.position.clone(), camB = this.camGoal(new Vector3()).clone()
    await this.tween(2.2, (k) => {
      this.camera.position.lerpVectors(camA, camB, k)
      this.camera.lookAt(v1.copy(this.pos).multiplyScalar(k))
    })
    this.input.locks--
    await this.say(
      { who: GIRL, text: { en: 'Don’t worry, Sun! I have a flying car and rocket boots. I’ll find them!', bg: 'Не се тревожи, Слънчо! Имам летяща кола и ракетни ботуши. Ще ги намеря!' }, mood: 'joy' },
      { who: WHATSIT, text: { en: 'And you have me! I’m… hmm. A fish? A radish? Nobody knows. Call me Whatsit!', bg: 'И мен имаш! Аз съм… хм. Риба? Репичка? Никой не знае. Викай ми Каквосъм!' }, mood: 'silly' },
      { who: WHATSIT, text: { en: 'Every heart broke in two halves. Land on a planet, help its friends, and we’ll fix it!', bg: 'Всяко сърце се е счупило на две половинки. Кацни на планета, помогни на жителите ѝ и ще го поправим!' } },
      { who: WHATSIT, text: { en: 'Pink hearts make our car fancier. Earth is right ahead. Or open the map!', bg: 'Розовите сърца правят колата ни по-шик. Земята е точно пред нас. Или отвори картата!' }, mood: 'wink' },
    )
    this.mode = 'fly'
  }

  /** All twelve hearts are home: party around the Sun. */
  async finale() {
    const sun = worlds.sun.speaker
    this.mode = 'free'
    this.input.locks++
    const home = this.planets.map((p) => p.pos.clone())
    const ring = this.planets.filter((p) => p.id !== 'sun')
    this.planets.forEach((p) => p.face.setMood('joy'))
    this.allColour = 1
    const goals = new Map(ring.map((p, i) => [p, new Vector3(Math.cos((i / ring.length) * TAU) * 74, 0, Math.sin((i / ring.length) * TAU) * 74)]))
    const starts = new Map(ring.map((p) => [p, p.pos.clone()]))
    const cam = (time: number) => {
      const a = time * 0.16 + 1.2
      this.camera.up.set(0, 1, 0)
      this.camera.position.set(Math.cos(a) * 158, 74, Math.sin(a) * 158)
      this.camera.lookAt(0, 0, 0)
    }
    const stop = this.onUpdate((_dt, time) => cam(time))
    const pop = this.every(0.5, () => this.confetti(v1.set((Math.random() - 0.5) * 120, 24 + Math.random() * 20, (Math.random() - 0.5) * 120), undefined, 34, 5))
    this.pos.set(0, 38, 0)
    await this.tween(4, (k) => {
      ring.forEach((p) => p.pos.lerpVectors(starts.get(p)!, goals.get(p)!, k))
      this.dance = k
    })
    const spin = this.onUpdate((dt, time) => {
      ring.forEach((p) => p.pos.applyAxisAngle(new Vector3(0, 1, 0), dt * 0.3))
      this.yaw = time * 1.2
      this.pos.set(Math.sin(time) * 8, 40 + Math.sin(time * 2) * 2, Math.cos(time) * 8)
    })
    this.girl.pose = 'cheer'
    this.audio.play('fanfare')
    await this.wait(2.5)
    this.input.locks--
    await this.say(
      { who: sun, text: { en: 'Every heart is home! And the colours are brighter than ever. Thank you, {name}!', bg: 'Всички сърца са си у дома! А цветовете са по-ярки от всякога. Благодаря ти, {name}!' }, mood: 'joy' },
      { who: GIRL, text: { en: 'It was easy! I had a flying car, rocket boots and a… a… what ARE you?', bg: 'Беше лесно! Имах летяща кола, ракетни ботуши и… и… ти всъщност КАКВО си?' }, mood: 'joy' },
      { who: WHATSIT, text: { en: 'I finally figured it out. I’m your FRIEND!', bg: 'Най-сетне се сетих. Аз съм твой ПРИЯТЕЛ!' }, mood: 'joy' },
      { who: sun, text: { en: 'Hooray! Party time! Nobody make me sneez… ah… aah…', bg: 'Ура! Време е за купон! Само не ме карайте да кихам… а… аа…' }, mood: 'wow' },
    )
    await this.ui.credits({
      img: drawing,
      lines: [
        { en: 'The End', bg: 'Край' },
        { en: 'This whole world came from one real drawing.', bg: 'Целият този свят се роди от една истинска рисунка.' },
        { en: 'Drawn by the bravest explorer in the solar system.', bg: 'Нарисувана от най-смелата откривателка в Слънчевата система.' },
      ],
      button: { en: 'Keep exploring', bg: 'Продължаваме да откриваме' },
    })
    stop()
    pop()
    spin()
    this.planets.forEach((p, i) => p.pos.copy(home[i]))
    this.dance = 0
    this.allColour = 0
    this.girl.pose = 'sit'
    this.leaveFrom('sun')
    this.refresh()
    this.mode = 'fly'
  }
  wait(s: number) {
    return new Promise<void>((r) => this.after(s, r))
  }
}
