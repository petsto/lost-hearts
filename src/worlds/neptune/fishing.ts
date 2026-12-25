import { type Object3D, PerspectiveCamera, Shape, Vector3 } from 'three'
import type { Face } from '../../art/face'
import type { Kit } from '../../art/kit'
import type { L } from '../../core/i18n'
import { clamp, damp, DEG, lerp, TAU } from '../../core/math'
import type { Activity } from '../../game/api'
import { bucket, C, lighthouse, pinwheels, shellHouse, waveCurls } from './props'

const A = { always: true } as const
const RHYMES: Record<string, L> = {
  fish: { en: 'A fish! Make a wish!', bg: 'Рибка! Каква усмивка!' },
  shell: { en: 'A shell! It rings a bell!', bg: 'Мида! Кой я видя?' },
  star: { en: 'A star! The best by far!', bg: 'Звезда! Мокра от вода!' },
  crab: { en: 'A crab! A lucky grab!', bg: 'Рак! Истински юнак!' },
  snail: { en: 'A snail! With slime on its tail!', bg: 'Охлюв бавен, улов славен!' },
  jelly: { en: 'A jelly! Wobbly belly!', bg: 'Медуза! Пльок на моята блуза!' },
  squid: { en: 'A squid! Look what you did!', bg: 'Калмар! Носи мастило в дар!' },
  sock: { en: 'A sock! It still smells.', bg: 'Чорап! Още мирише.' },
  boot: { en: 'A boot! Nobody inside. Phew.', bg: 'Ботуш! Вътре няма никой. Уф.' },
  teapot: { en: 'A teapot! Salty tea, anyone?', bg: 'Чайник! Кой иска солен чай?' },
  whale: { en: 'A WHALE! What a tale!', bg: 'КИТ! Ама че апетит!' },
}
const HOW: L = { en: 'Hold: down. Let go: up!', bg: 'Задръж: надолу. Пусни: нагоре!' }

/** Little swimmers, about 1.5 wide, heading +X with the face towards the camera (+Z). */
function makeSwimmer(kit: Kit, kind: string) {
  const g = kit.group()
  const face = (w: number, x: number, y: number, z: number, mood: 'happy' | 'grumpy' | 'sleepy' | 'joy' = 'happy') => {
    const f = kit.face(w * 1.3, mood, { eyes: 'dot', cheeks: '#ffffff' })
    f.position.set(x, y, z)
    g.add(f)
    return f
  }
  let f: Face
  const wiggle: Object3D[] = []
  switch (kind) {
    case 'fish': {
      const b = kit.ball(0.62, '#f3a043', A)
      b.scale.set(1.15, 0.85, 0.6)
      const tail = kit.at(kit.heart(0.4, C.sun, { ...A, face: false, string: false }), -0.88, 0, 0, 0, 0, Math.PI / 2)
      g.add(b, tail, kit.at(kit.cutout([[-0.35, 0], [0.25, 0], [-0.3, 0.42]], 0.1, C.sun, A), 0, 0.46, 0))
      wiggle.push(tail)
      f = face(0.85, 0.2, 0.02, 0.42)
      break
    }
    case 'shell': {
      const pts: [number, number][] = [[-0.2, -0.55], [0.2, -0.55]]
      for (let i = 0; i <= 40; i++) {
        const a = -0.25 + (i / 40) * (Math.PI + 0.5), r = 0.72 + Math.abs(Math.sin((i / 40) * Math.PI * 5)) * 0.1
        pts.push([Math.cos(a) * r, Math.sin(a) * r])
      }
      g.add(kit.cutout(pts, 0.3, '#f58fb0', A))
      for (const s of [-2, -1, 0, 1, 2]) g.add(kit.tube([[s * 0.21, 0.36, 0.22], [s * 0.24, 0.5, 0.23], [s * 0.27, 0.66 - Math.abs(s) * 0.09, 0.2]], 0.022, C.magenta, A))
      f = face(0.8, 0, -0.1, 0.33)
      break
    }
    case 'star':
      g.add(kit.star(0.88, C.sun, { ...A, inner: 0.55, depth: 0.3 }))
      f = face(0.8, 0, 0, 0.26)
      break
    case 'crab': {
      const b = kit.ball(0.56, C.coral, A)
      b.scale.set(1.2, 0.8, 0.6)
      g.add(b)
      for (const s of [-1, 1]) g.add(kit.at(kit.heart(0.28, '#d95a4a', { ...A, face: false, string: false }), s * 0.82, 0.42, 0.1, 0, 0, -s * 0.35), kit.at(kit.capsule(0.05, 0.3, C.coral, A), s * 0.5, -0.5, 0.05, 0, 0, s * 0.5), kit.at(kit.capsule(0.05, 0.3, C.coral, A), s * 0.24, -0.55, 0.05, 0, 0, s * 0.25))
      f = face(0.85, 0, 0.02, 0.37)
      break
    }
    case 'snail':
      g.add(kit.at(kit.capsule(0.2, 1.15, '#f3d9a4', A), 0.1, -0.42, 0, 0, 0, Math.PI / 2), kit.at(kit.ball(0.52, C.turq, A), -0.2, 0.05, 0), kit.at(kit.ring(0.27, 0.05, C.deep, A), -0.2, 0.05, 0.44), kit.at(kit.ball(0.34, '#f3d9a4', A), 0.62, 0.06, 0.05))
      g.add(kit.at(kit.capsule(0.03, 0.25, '#f3d9a4', A), 0.5, 0.46, 0, 0, 0, 0.3), kit.at(kit.capsule(0.03, 0.25, '#f3d9a4', A), 0.76, 0.46, 0, 0, 0, -0.3))
      f = face(0.6, 0.62, 0.06, 0.4)
      break
    case 'jelly': {
      g.add(kit.lathe([[0, -0.14], [0.6, -0.14], [0.7, -0.02], [0.62, 0.35], [0.36, 0.62], [0, 0.7]], '#f7a3d0', { ...A, doubleSide: false }))
      for (let i = 0; i < 4; i++) {
        const t = kit.at(kit.tube([[0, 0, 0], [0.1, -0.25, 0], [-0.08, -0.5, 0], [0.06, -0.8, 0]], 0.075, i % 2 ? C.magenta : '#f7a3d0', { ...A, taper: 0.5 }), -0.42 + i * 0.28, -0.12, 0)
        wiggle.push(t)
        g.add(t)
      }
      f = face(0.8, 0, 0.2, 0.72)
      break
    }
    case 'squid': {
      g.add(kit.at(kit.capsule(0.42, 0.4, '#b58be0', A), 0, 0.05, 0), kit.at(kit.cone(0.62, 0.6, '#b58be0', A), 0, 0.42, 0))
      for (let i = 0; i < 4; i++) {
        const t = kit.at(kit.tube([[0, 0, 0], [(i - 1.5) * 0.12, -0.3, 0.05], [(i - 1.5) * 0.3, -0.55, 0]], 0.09, '#b58be0', { ...A, taper: 0.4 }), -0.27 + i * 0.18, -0.4, 0)
        wiggle.push(t)
        g.add(t)
      }
      f = face(0.75, 0, 0.05, 0.45)
      break
    }
    case 'sock':
      g.add(kit.tube([[-0.25, 0.75, 0], [-0.22, 0.05, 0], [-0.05, -0.4, 0], [0.6, -0.45, 0]], 0.33, '#a9b89a', A), kit.at(kit.cyl(0.38, 0.38, 0.22, '#8a7f9a', A), -0.25, 0.66, 0), kit.at(kit.ball(0.34, '#8a7f9a', A), 0.62, -0.45, 0))
      f = face(0.62, -0.18, 0.12, 0.42, 'grumpy')
      break
    case 'boot':
      g.add(kit.at(kit.cyl(0.36, 0.33, 0.95, '#8a6a55', A), -0.25, -0.25, 0), kit.at(kit.capsule(0.33, 0.55, '#8a6a55', A), 0.12, -0.35, 0, 0, 0, Math.PI / 2), kit.at(kit.box(1.35, 0.16, 0.6, '#4d4650', A), 0.08, -0.72, 0), kit.at(kit.cyl(0.41, 0.41, 0.14, '#4d4650', A), -0.25, 0.64, 0))
      f = face(0.62, -0.25, 0.2, 0.42, 'sleepy')
      break
    default: {
      const b = kit.ball(0.6, '#c9ccd6', A)
      b.scale.set(1.05, 0.85, 0.8)
      g.add(b, kit.at(kit.ball(0.1, '#8d8b95', A), 0, 0.64, 0), kit.at(kit.cyl(0.3, 0.34, 0.1, '#8d8b95', A), 0, 0.46, 0), kit.tube([[0.5, -0.1, 0], [0.8, 0.08, 0], [0.95, 0.42, 0]], 0.13, '#c9ccd6', { ...A, taper: 0.3 }), kit.at(kit.ring(0.27, 0.07, '#8d8b95', A), -0.68, 0.04, 0))
      f = face(0.75, 0, -0.02, 0.52, 'grumpy')
    }
  }
  return { g, face: f, wiggle }
}

function bigWhale(kit: Kit) {
  const g = kit.group(), blue = '#7fc4ea'
  const id = 0.37
  const body = kit.ball(2.1, blue, { ...A, id })
  body.scale.set(1.45, 0.82, 0.7)
  const belly = kit.at(kit.ball(1.9, '#ffffff', A), 0.35, -0.42, 0.2)
  belly.scale.set(1.35, 0.6, 0.68)
  const tail = kit.group(kit.tube([[0.4, 0, 0], [-0.7, 0.25, 0], [-1.4, 0.85, 0]], 0.6, blue, { ...A, id, taper: 0.6 }), kit.at(kit.heart(0.8, blue, { ...A, id, face: false, string: false }), -1.75, 1.15, 0, 0, 0, 0.9))
  tail.position.set(-2.5, 0.1, 0)
  const face = kit.face(2.5, 'happy', { eyes: 'dot', cheeks: '#f59ab0' })
  face.position.set(1.15, 0.28, 1.62)
  g.add(body, belly, tail, face, kit.halo(8.5, C.sun), kit.at(kit.capsule(0.3, 0.8, blue, A), -0.4, -0.95, 1.4, 0.3, 0, 0.9))
  return { g, face, tail }
}

function waves(kit: Kit, y: number, z: number, color: string, amp: number, len: number, phase: number, bottom = -14) {
  const s = new Shape()
  s.moveTo(-34, bottom)
  for (let x = -34; x <= 34; x += 0.4) s.lineTo(x, y + Math.sin((x / len) * TAU + phase) * amp + Math.sin((x / len) * 4.4 + phase) * amp * 0.35)
  if (bottom < -10) s.lineTo(34, bottom)
  else for (let x = 34; x > -34; x -= 0.4) s.lineTo(x, bottom + Math.sin((x / len) * 5 + phase) * amp)
  return kit.at(kit.cutout(s, 0.1, color, { bevel: 0, press: -0.02 }), 0, 0, z)
}

interface Swimmer {
  g: Object3D
  face: Face
  wiggle: Object3D[]
  kind: string
  good: boolean
  lane: number
  x: number
  y: number
  vx: number
  state: 'idle' | 'swim' | 'hook' | 'fly'
  t: number
  from: Vector3
}

const WATER = 2.5, REST = 3.1, FLOOR = -5.4, TIME = 50, GOAL = 12
export function fishing(a: Activity) {
  const { kit } = a
  a.sky('#eaf4ff', '#8fc4ef', 0.5)
  a.camera.position.set(0, 1.15, 16)
  a.camera.lookAt(0, 1.15, 0)

  // --- the sea, like layers of coloured paper
  const layers = [waves(kit, 3.05, -5, '#a5dcf0', 0.16, 5, 0), waves(kit, 0.55, -4.6, '#74bfe8', 0.3, 7.5, 2), waves(kit, -2.7, -4.2, '#4f9fdc', 0.35, 9, 4)]
  const front = waves(kit, WATER + 0.02, 1.6, C.blue, 0.13, 4.2, 1, WATER - 0.45)
  a.root.add(...layers, front)
  const floor = kit.at(kit.ball(60, C.sand), 0, -66.4, -4)
  a.root.add(floor)
  const spot = (x: number, y: number, z: number, s: number, ry = 0) => kit.at(kit.group(), x, y, z, 0, ry, 0)
  const curls = [[-10.5, -6.5, -2, 1.1], [-6, -6.7, -3, 0.8], [8, -6.7, -3, 0.9], [12, -6.9, -1.5, 1.3]].map(([x, y, z, s]) => {
    const o = spot(x, y, z, s, x > 0 ? Math.PI : 0)
    o.scale.setScalar(s)
    return o
  })
  a.root.add(waveCurls(kit, curls))
  const mills = pinwheels(kit, [spot(-8.2, -6.9, -2.4, 1), spot(4.3, -6.7, -3, 1), spot(10.2, -6.9, -2, 1)])
  a.root.add(mills.object, kit.at(shellHouse(kit, C.coral, 'sleepy'), -3.4, -6.6, -3, 0, 0.2))
  const bubbles = kit.many(kit.ball(0.16, '#fff').geometry, 14, '#ffffff', () => {}, { press: 0.2 })
  a.root.add(bubbles)
  const clouds = [kit.at(kit.cloud(1.9), 9, 6.3, -9), kit.at(kit.cloud(1.4), -11.5, 6.7, -9)]
  a.root.add(...clouds)
  const island = kit.group(kit.at(kit.ball(1.8, C.sand), 0, -1.45, 0), lighthouse(kit))
  a.root.add(kit.at(island, 13, 3.15, -7.5))
  island.rotation.y = -0.5
  island.scale.setScalar(0.7)

  // --- her cloud, rod and bucket
  const boat = kit.group()
  a.root.add(boat)
  const cloud = kit.at(kit.cloud(2.2, '#ffffff', { always: true }), -2.7, 3.55, -0.2)
  const girl = a.girl()
  girl.scale.setScalar(1.38)
  girl.position.set(-2.1, 3.98, 0.35)
  girl.rotation.y = 0.75
  girl.pose = 'sit'
  const rod = kit.group(kit.tube([[0, 0, 0], [0.7, 0.75, 0], [1.4, 1.05, 0]], 0.075, C.sun, { ...A, taper: 0.55 }), kit.at(kit.cyl(0.13, 0.13, 0.22, C.magenta, A), 0.28, 0.28, 0, Math.PI / 2))
  rod.position.set(-1.4, 4.55, 0.75)
  const pail = kit.at(bucket(kit), -3.95, 3.95, 0.5)
  pail.scale.setScalar(1.35)
  boat.add(cloud, rod, pail)
  boat.add(girl)
  const line = kit.cyl(0.028, 0.028, 1, '#23202a', A)
  const hook = kit.group(kit.tube([[0, 0.5, 0], [0, 0, 0], [0.2, -0.28, 0], [0.42, -0.05, 0], [0.38, 0.12, 0]], 0.065, '#8d8b95', A), kit.at(kit.heart(0.22, C.magenta, { ...A, face: false, string: false }), 0, 0.42, 0))
  hook.name = 'hook'
  boat.add(line, hook)

  // --- who swims here
  const pool: Swimmer[] = Object.keys(RHYMES).filter((k) => k !== 'whale').map((kind) => {
    const good = !['sock', 'boot', 'teapot'].includes(kind), m = makeSwimmer(kit, kind)
    if (good) {
      const h = kit.halo(3, C.sun)
      h.position.z = -0.5
      m.g.add(h)
    }
    m.g.visible = false
    m.g.name = good ? 'good' : 'junk'
    a.root.add(m.g)
    return { ...m, kind, good, lane: 0, x: 0, y: 0, vx: 0, state: 'idle', t: 0, from: new Vector3() }
  })
  const flip = a.rng() < 0.5 ? 1 : -1
  const lanes = [1, -0.8, -2.6, -4.4].map((y, i) => ({ y, dir: i % 2 ? flip : -flip, k: 0.85 + a.rng() * 0.35 }))
  let half = 13
  const spawn = (x?: number, lane?: number) => {
    const junkOut = pool.filter((p) => !p.good && p.state === 'swim').length
    const wantGood = junkOut >= 2 ? a.rng() < 0.85 : a.rng() < 0.6
    const idle = pool.filter((p) => p.state === 'idle')
    const list = idle.filter((p) => p.good === wantGood), s = (list.length ? list : idle)[Math.floor(a.rng() * (list.length || idle.length))]
    if (!s) return
    const free = lanes.map((_, i) => i).filter((i) => !(i === 3 && whaleState !== 'none' && whaleState !== 'gone') && pool.every((p) => p.state !== 'swim' || p.lane !== i || (p.x + lanes[i].dir * (half + 1.2)) * lanes[i].dir > 4.6))
    if (lane === undefined && !free.length) return
    s.lane = lane ?? free[Math.floor(a.rng() * free.length)]
    const l = lanes[s.lane]
    s.x = x ?? -l.dir * (half + 1.2)
    s.vx = l.dir * l.k
    s.y = l.y
    s.t = a.rng() * 6
    s.state = 'swim'
    s.g.visible = true
    s.g.scale.set(l.dir, 1, 1)
    s.g.rotation.set(0, 0, 0)
    s.face.setMood(s.good ? 'happy' : s.kind === 'boot' ? 'sleepy' : 'grumpy')
  }

  // --- the surprise guest
  let whaleState: 'none' | 'soon' | 'swim' | 'pull' | 'leave' | 'gone' = 'none', whaleT = 0
  const wh = bigWhale(kit), wDir = flip
  wh.g.visible = false
  wh.g.name = 'whale'
  wh.g.scale.set(wDir, 1, 1)
  a.root.add(wh.g)

  let hookY = REST, mode: 'free' | 'haul' | 'whale' = 'free', caught: Swimmer | undefined, count = 0, boatX = 0, boatV = 0, cheer = 0, tug = 0, touched = false, saidBob = false, pailHop = 0
  const at = new Vector3(), land = new Vector3()
  const show = () => a.score(count < GOAL ? `${count} / ${GOAL}` : count)
  show()
  a.hint(HOW)
  a.countdown(TIME, () => a.finish(count >= GOAL ? 3 : count >= 6 ? 2 : 1))
  const win = (n: number, kind: string, p: Vector3) => {
    count += n
    show()
    a.hint(RHYMES[kind])
    a.audio.play('splash')
    a.audio.play('collect', 1 + Math.min(count, 12) * 0.05)
    a.confetti(p, undefined, n > 1 ? 70 : 22, n > 1 ? 1.1 : 0.75)
    girl.pose = 'cheer'
    girl.face.setMood('joy')
    cheer = 0.9
  }

  const fit = () => {
    const cam = a.camera as PerspectiveCamera, tan = Math.tan((cam.fov / 2) * DEG)
    const d = Math.max(16, 7.2 / (tan * cam.aspect))
    cam.position.z = d
    half = Math.min(14, tan * cam.aspect * d)
  }
  fit()
  ;[[-0.75, 0], [0.55, 1], [-0.4, 2], [0.8, 2], [0.3, 3]].forEach(([k, l]) => spawn(k * half, l))
  let bub = 0
  const dummy = kit.group()

  return {
    update(dt: number) {
      const T = a.time
      fit()
      mills.spin(T * 1.5)
      layers.forEach((l, i) => (l.position.x = Math.sin(T * (0.5 - i * 0.1) + i) * 0.7))
      front.position.x = Math.sin(T * 0.8) * 1.2
      clouds.forEach((c, i) => (c.position.x += dt * (i ? 0.12 : -0.1)))
      bub += dt
      for (let i = 0; i < 14; i++) {
        const k = (bub * (0.09 + (i % 5) * 0.015) + i * 0.37) % 1
        dummy.position.set((((i * 5.3) % 25) - 12.5) + Math.sin(T * 2 + i) * 0.2, lerp(-6.4, 2.1, k), -3)
        dummy.scale.setScalar(0.6 + (i % 3) * 0.4)
        dummy.updateMatrix()
        bubbles.setMatrixAt(i, dummy.matrix)
      }
      bubbles.instanceMatrix.needsUpdate = true

      // swimmers
      const v = lerp(2, 3.5, clamp(T / TIME))
      let n = 0
      for (const s of pool) {
        s.t += dt
        s.wiggle.forEach((o, i) => (o.rotation.y = Math.sin(s.t * 7 + i) * 0.35))
        if (s.state === 'swim') {
          n++
          s.x += s.vx * v * dt
          const bob = s.good && T > 25 ? 0.5 * clamp((T - 25) / 3) : 0.1
          s.g.position.set(s.x, s.y + Math.sin(s.t * 2.2) * bob, 0)
          s.g.rotation.set(0, Math.atan2(-s.x, a.camera.position.z), Math.sin(s.t * 2.2) * 0.08)
          if (s.x * Math.sign(s.vx) > half + 1.8) {
            s.state = 'idle'
            s.g.visible = false
          }
        } else if (s.state === 'fly') {
          const k = clamp(s.t / 0.75)
          if (s.good) land.set(pail.position.x + boatX, pail.position.y + 0.5, 0.6)
          else land.set(boatX + 3.4, WATER, 0.6)
          s.g.position.lerpVectors(s.from, land, k)
          s.g.position.y += Math.sin(k * Math.PI) * (s.good ? 2 : 1.3)
          s.g.rotation.z = k * TAU
          s.g.scale.setScalar(lerp(1, s.good ? 0.35 : 0.9, k))
          if (k >= 1) {
            s.state = 'idle'
            s.g.visible = false
            if (s.good) pailHop = 1
            a.audio.play(s.good ? 'pop' : 'splash', s.good ? 1 : 0.8)
            a.puff(land, s.good ? C.sun : C.foam, 8)
          }
        }
      }
      if (n < 7) spawn()
      if (!saidBob && T > 25) {
        saidBob = true
        a.audio.play('slide', 1.2)
      }

      // the whale comes by once
      if (whaleState === 'none' && T > 25.5) whaleState = 'soon'
      if (whaleState === 'soon' && T > 28) {
        whaleState = 'swim'
        wh.g.visible = true
        wh.g.position.set(-wDir * (half + 5), -4.3, -0.6)
        a.audio.tone({ f: 130, to: 210, dur: 1.3, type: 'sine', gain: 0.25, vib: [9, 4] })
      }
      if (whaleState === 'swim' || whaleState === 'leave') {
        wh.g.position.x += wDir * (whaleState === 'swim' ? 2.7 : 4) * dt
        wh.g.position.y = lerp(wh.g.position.y, whaleState === 'swim' ? -4.3 + Math.sin(T * 1.5) * 0.25 : -4.6, damp(2, dt))
        if (Math.abs(wh.g.position.x) > half + 5.5 && wh.g.position.x * wDir > 0) {
          whaleState = 'gone'
          wh.g.visible = false
        }
      }
      wh.g.rotation.y = Math.atan2(-wh.g.position.x, a.camera.position.z) * 0.7
      wh.tail.rotation.z = Math.sin(T * (mode === 'whale' ? 14 : 4)) * 0.22

      // her cloud
      if (mode === 'whale') {
        whaleT += dt
        // First away with the whale, then it changes its mind and swings back.
        const reach = Math.min(half * 0.5, 6.5), goal = Math.sin(clamp(whaleT / 2.1) * Math.PI * 1.35) * reach * wDir
        boatV = (goal - boatX) / Math.max(dt, 0.001)
        boatX = goal
        wh.g.position.x = lerp(wh.g.position.x, boatX + wDir * 0.4, damp(9, dt))
        wh.g.position.y = lerp(wh.g.position.y, -2.3, damp(1.6, dt))
        hookY = wh.g.position.y + 1.6
        if (Math.random() < dt * 14) a.puff(at.set(boatX, WATER, 0.8), C.foam, 3)
        if (whaleT > 2.1) {
          mode = 'free'
          whaleState = 'leave'
          whaleT = 0
          at.set(wh.g.position.x, wh.g.position.y + 2, 0.8)
          for (let i = 0; i < 4; i++) a.puff(at.setY(at.y + 0.9), '#ffffff', 10, 0.4)
          a.audio.play('burp', 1.15)
          a.shake(0.4)
          wh.face.setMood('joy')
          win(3, 'whale', at.set(boatX, 3.6, 0.8))
        }
      } else {
        boatV = 0
        boatX = lerp(boatX, 0, damp(3, dt))
      }
      boat.position.x = boatX
      boat.position.y = Math.sin(T * 1.6) * 0.07
      boat.rotation.z = lerp(boat.rotation.z, clamp(-boatV * 0.012, -0.1, 0.1), damp(6, dt))

      // hook
      const held = a.input.held('go') || a.input.pointer.down
      if (held && !touched) {
        touched = true
        a.after(2.5, () => count || a.hint())
      }
      if (mode === 'free') {
        const was = hookY
        hookY = clamp(hookY + (held ? -6 : 7) * dt, FLOOR, REST)
        if (was > WATER && hookY <= WATER) a.puff(at.set(boatX, WATER, 0.8), C.foam, 5, 0.2)
        if (hookY < WATER - 0.3) {
          if (whaleState === 'swim' && Math.abs(wh.g.position.x - boatX) < 2.7 && Math.abs(wh.g.position.y - hookY) < 1.6) {
            mode = 'whale'
            whaleState = 'pull'
            whaleT = 0
            wh.face.setMood('wow')
            girl.pose = 'cheer'
            girl.face.setMood('wow')
            cheer = 2.1
            a.audio.play('slide', 0.8)
            a.shake(0.7)
          } else {
            const s = pool.find((p) => p.state === 'swim' && Math.hypot(p.g.position.x - boatX, p.g.position.y - (hookY - 0.1)) < 0.95)
            if (s) {
              caught = s
              s.state = 'hook'
              s.face.setMood(s.good ? 'joy' : s.kind === 'boot' ? 'sleepy' : 'grumpy')
              mode = 'haul'
              tug = 1
              a.audio.play(s.good ? 'pop' : 'squish')
              if (!s.good) {
                girl.face.setMood('wow')
                a.puff(s.g.position, '#b9b6c2', 10)
              }
            }
          }
        }
      } else if (mode === 'haul' && caught) {
        hookY += (caught.good ? 7 : 3) * dt
        caught.g.position.set(boatX + 0.1, hookY - 0.55, 0)
        caught.g.rotation.z = Math.sin(T * 13) * 0.15
        if (hookY >= REST + 0.5) {
          hookY = REST
          mode = 'free'
          at.set(boatX, WATER + 0.7, 0.8)
          if (caught.good) win(1, caught.kind, at)
          else {
            a.hint(RHYMES[caught.kind])
            a.audio.play(caught.kind === 'sock' ? 'squeak' : 'oops')
            a.puff(at, '#b9b6c2', 16, 0.35)
            cheer = 0.9
          }
          caught.state = 'fly'
          caught.t = 0
          caught.from.copy(caught.g.position)
          caught = undefined
        }
      }
      if (cheer > 0 && (cheer -= dt) <= 0) {
        girl.pose = 'sit'
        girl.face.setMood('happy')
      }
      tug = Math.max(0, tug - dt * 2)
      const bend = mode === 'free' ? tug * 0.2 : 0.28 + Math.sin(T * 20) * 0.05
      rod.rotation.z = lerp(rod.rotation.z, -bend, damp(12, dt))
      const tipX = rod.position.x + 1.4 * Math.cos(rod.rotation.z) - 1.05 * Math.sin(rod.rotation.z), tipY = rod.position.y + 1.4 * Math.sin(rod.rotation.z) + 1.05 * Math.cos(rod.rotation.z)
      hook.position.set(tipX, hookY, 0.4)
      line.position.set(tipX, hookY + 0.48, 0.4)
      line.scale.y = Math.max(0.05, tipY - hookY - 0.48)
      pailHop = Math.max(0, pailHop - dt * 3)
      pail.position.y = 3.95 + Math.sin(pailHop * Math.PI) * 0.3
      pail.rotation.z = Math.sin(pailHop * 9) * 0.15 * pailHop
    },
  }
}
