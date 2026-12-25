import { BoxGeometry, Group, IcosahedronGeometry, LatheGeometry, Object3D, TorusGeometry, Vector2 } from 'three'
import type { Face } from '../../art/face'
import type { Activity, ActivityDef } from '../../game/api'
import { babyMoon, C, duck, HOOPS, SATURN_FACE, teapot } from './props'

const TIME = 45, LANE = 2.4, AIR = 0.72, HIGH = 1.9, FAR = -78, SEG = 4, SEGS = 24
/** Everything on the ring sits at a fixed distance; this is how far she has skated after `t` seconds. */
const V0 = 9, GAIN = 4.5 / TIME
const travelled = (t: number) => V0 * t + (GAIN / 2) * t * t
const speedAt = (t: number) => V0 + GAIN * t

type Kind = 'ice' | 'moon' | 'pot'
interface Block { s: number; lane: number; kind: Kind; o?: Object3D; hit: boolean }
interface Donut { s: number; lane: number; y: number; on: boolean }

function start(a: Activity) {
  const { kit, rng, input, audio } = a
  a.sky('#fbf6ee', '#c6b2e8', 0.5)
  a.camera.position.set(0, 5.6, 11)
  a.camera.lookAt(0, 2.3, -6)
  a.camera.far = 400
  a.camera.updateProjectionMatrix()

  // --- the road: every lane is one of Saturn's rings, bending away over the horizon
  let sway = 0
  const put = (o: Object3D, x: number, z: number, y = 0) => {
    o.position.set(x + sway * z * z, y - 0.0025 * z * z, z)
    o.rotation.set(Math.atan(0.005 * z), Math.atan(2 * sway * z), 0)
  }
  const strips: [number, number, number, string, string][] = [
    [-4.15, 0.75, -0.12, C.orange, '#f7b765'], [-LANE, 2.2, 0, C.magenta, '#db5bb9'], [0, 2.2, 0, C.cream, '#fff8dc'], [LANE, 2.2, 0, C.blue, '#6db2e6'], [4.15, 0.75, -0.12, C.lilac, '#cdb6ee'],
  ]
  const road = kit.many(new BoxGeometry(1, 0.35, SEG * 0.985), strips.length * SEGS, '#fff', (i, o) => {
    o.position.y = -99
    const s = strips[i % 5]
    return s[Math.floor(i / 5) % 2 ? 3 : 4]
  }, { press: 0.12 })
  // little ice pebbles racing past on both sides
  const pebbles = kit.many(new IcosahedronGeometry(0.5, 0), 26, '#fff', (i) => (i % 3 ? '#ffffff' : C.ice))
  const pebbleAt = Array.from({ length: 26 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (6 + rng() * 9), y: -2 + rng() * 3.4, s: i * 3.7, k: 0.5 + rng() * 1.1 }))
  a.root.add(road, pebbles)
  const d = new Object3D()

  // --- Saturn himself watches from behind the horizon
  const R = 40, saturn = new Group(), ball = new Group()
  ball.add(kit.ball(R, C.butter))
  for (const [from, to, color] of [[44, 58, C.honey], [-6, 4, C.orange], [-24, -12, C.cream]] as [number, number, string][]) {
    const pts = Array.from({ length: 9 }, (_, i) => {
      const l = ((from + ((to - from) * i) / 8) * Math.PI) / 180
      return new Vector2(Math.cos(l) * R * 1.006, Math.sin(l) * R * 1.006)
    })
    ball.add(kit.mesh(new LatheGeometry(pts, 48), color, { doubleSide: true }))
  }
  const face = kit.face(45, 'happy', SATURN_FACE, R * 1.02)
  face.rotation.x = -0.42
  saturn.add(ball, face)
  saturn.position.set(0, -20, -112)
  const hat = kit.group(kit.cyl(8, 7, 9, C.plum), kit.cyl(12, 12, 1.4, C.plum), kit.at(kit.cyl(7.5, 7.4, 2.6, C.magenta), 0, 1.4, 0))
  hat.position.set(19, 33.5, 4)
  hat.rotation.z = -0.5
  saturn.add(hat)
  a.root.add(saturn)
  let joy = 0

  // --- her
  const girl = a.girl()
  girl.pose = 'run'
  girl.speed = 3.2
  girl.rotation.y = Math.PI
  const legs = (girl as unknown as { legs?: Group[] }).legs
  legs?.forEach((l) => l.add(kit.at(kit.box(0.06, 0.08, 0.46, '#dff1fb'), 0, -0.6, 0.05)))
  const shadow = kit.shadow(1.5)
  a.root.add(shadow)

  // --- what comes along: planned from the start, so there is always a free lane
  const blocks: Block[] = [], donuts: Donut[] = []
  let lastLane = 1
  for (let t = 2.7; t < TIME - 1.6; ) {
    const s = travelled(t), v = speedAt(t), gap = t > 25 ? 1.3 : 1.75
    const lanes = [0, 1, 2].sort(() => rng() - 0.5)
    const two = t > 9 && rng() < (t > 25 ? 0.6 : 0.35)
    const row: Block[] = lanes.slice(0, two ? 2 : 1).map((lane) => {
      const x = rng(), kind: Kind = t < 7 ? 'ice' : x < 0.4 ? 'ice' : x < 0.7 ? 'moon' : 'pot'
      return { s, lane, kind, hit: false }
    })
    blocks.push(...row)
    const low = row.find((b) => b.kind !== 'pot')
    if (low && rng() < 0.4) for (const i of [-1, 0, 1]) donuts.push({ s: s + i * v * 0.13, lane: low.lane, y: 2.75 - Math.abs(i) * 0.3, on: true })
    else {
      const free = lanes.slice(row.length).filter((l) => Math.abs(l - lastLane) < 2)
      const lane = free[0] ?? lanes[2]
      for (let i = 0; i < 3; i++) donuts.push({ s: s + (i - 0.3) * 1.9, lane, y: 0.95, on: true })
      lastLane = lane
    }
    t += gap
  }
  const pools: Record<Kind, Object3D[]> = { ice: [], moon: [], pot: [] }, faces: Face[] = []
  const pool = (kind: Kind, n: number, make: (i: number) => Object3D) => {
    for (let i = 0; i < n; i++) {
      const o = kit.group(make(i))
      o.visible = false
      pools[kind].push(o)
      a.root.add(o)
    }
  }
  pool('ice', 8, (i) => {
    const f = kit.at(kit.face(0.95, i % 2 ? 'grumpy' : 'silly', { eyes: 'dot' }), 0, 0.62, 0.66)
    return kit.group(kit.at(kit.box(1.25, 1.2, 1.15, C.ice, { lumpy: 0.12, seed: i + 1, press: -0.05, glow: '#ffffff' }), 0, 0.6, 0), f)
  })
  pool('moon', 6, () => {
    const m = babyMoon(kit)
    m.object.scale.setScalar(0.95)
    return m.object
  })
  pool('pot', 6, (i) => {
    const p = teapot(kit, [C.coral, C.lilac][i % 2], 1.55)
    p.object.rotation.y = -0.25
    p.object.position.x = -0.15
    p.object.scale.set(1.3, 1.95, 1.3)
    faces.push(p.face)
    return p.object
  })
  const DN = 30
  const dough = kit.many(new TorusGeometry(0.36, 0.19, 10, 24), DN, C.butter, (_, o) => void o.position.set(0, -99, 0), { press: 0.15 })
  const icing = kit.many(new TorusGeometry(0.36, 0.17, 10, 24).translate(0, 0, 0.065), DN, C.magenta, (_, o) => void o.position.set(0, -99, 0), { press: 0.15 })
  a.root.add(dough, icing)

  const gates = [0, 1].map((i) => {
    const g = kit.ring(7.6, 0.36, HOOPS[i])
    a.root.add(g)
    return g
  })
  const goal = kit.group(kit.ring(5.2, 0.6, '#ffd21f', { glow: '#ffffff' }))
  for (let i = 0; i < 7; i++) {
    const w = ((i - 3) / 3) * 1.5
    goal.add(kit.at(kit.star(0.95, HOOPS[i % HOOPS.length]), Math.sin(w) * 5.2, Math.cos(w) * 5.2, 0.5, 0, 0, -w))
  }
  a.root.add(goal)

  // --- Captain Quack's soap express
  const quack = duck(kit)
  const soap = kit.group(kit.at(kit.box(1.2, 0.5, 2.1, '#f9b4d0', { lumpy: 0.1 }), 0, 0.25, 0), kit.at(quack.object, 0, 0.5, 0, 0, Math.PI))
  soap.visible = false
  a.root.add(soap)
  let quacks = 0

  // --- playing
  let lane = 1, x = 0, air = -1, wish = 0, safe = 0, spin = 0, count = 0, best = 0, prev = 0, cheer = 0, prevUp = false, mumble = 0
  const loose: { o: Object3D; vx: number; vy: number; vz: number; t: number }[] = Array.from({ length: 3 }, () => {
    const o = kit.group(kit.ring(0.36, 0.19, C.butter), kit.at(kit.ring(0.36, 0.17, C.magenta), 0, 0, 0.065))
    o.visible = false
    a.root.add(o)
    return { o, vx: 0, vy: 0, vz: 0, t: 0 }
  })
  a.score(0)
  a.hint({ en: 'Left and right change the ring, the button jumps!', bg: 'Наляво и надясно сменяш пръстена, с бутона скачаш!' })
  a.after(6, () => a.hint())
  a.countdown(TIME, () => {
    girl.pose = 'cheer'
    audio.play('fanfare')
    a.confetti(girl.position.clone().setY(3), undefined, 90, 1.3)
    a.finish(best >= 48 ? 3 : best >= 22 ? 2 : 1)
  })

  const bump = (b: Block) => {
    b.hit = true
    safe = 1.3
    spin = 1
    audio.play('boing')
    a.after(0.12, () => audio.play('bonk'))
    a.shake(0.25)
    const lost = Math.min(3, count)
    best = count -= lost
    a.score(count)
    for (let i = 0; i < lost; i++) {
      const l = loose[i]
      l.o.position.copy(girl.position).y += 1.2
      l.vx = (i - 1) * 4 + (i ? 0.6 : -0.6)
      l.vy = 8 + i
      l.vz = 3
      l.t = 1.3
      l.o.visible = true
    }
    if (b.kind === 'moon') {
      audio.play('snore')
      if (a.time > mumble) a.toast({ en: 'Baby moon: “Five more minutes…”', bg: 'Бебето Луна: „Още пет минутки…“' })
      mumble = a.time + 9
    } else a.puff(girl.position.clone().setY(1), b.kind === 'ice' ? '#ffffff' : '#e9e2d2', 14, 0.35)
  }

  let t = 0
  a.onUpdate((dt) => {
    t += dt
    const s0 = travelled(t), playing = !a.finished
    sway = Math.sin(t * 0.32) * 0.0024
    // road
    for (let k = 0; k < SEGS; k++) {
      const z = ((s0 + k * SEG) % (SEGS * SEG)) - 82
      for (let j = 0; j < 5; j++) {
        const [sx, w, y] = strips[j]
        put(d, sx, z, y - 0.18)
        d.scale.set(w, 1, 1)
        d.updateMatrix()
        road.setMatrixAt(k * 5 + j, d.matrix)
      }
    }
    road.instanceMatrix.needsUpdate = true
    pebbleAt.forEach((p, i) => {
      put(d, p.x, ((s0 * 1.05 + p.s) % 96) - 82, p.y)
      d.rotation.set(t + i, i, t * 0.7)
      d.scale.setScalar(p.k)
      d.updateMatrix()
      pebbles.setMatrixAt(i, d.matrix)
    })
    pebbles.instanceMatrix.needsUpdate = true
    gates.forEach((g, i) => {
      put(g, 0, ((s0 + i * 65) % 130) - 122, 0.6)
      g.visible = g.position.z < 5
    })
    put(goal, 0, Math.max(-120, s0 - travelled(TIME)), 0.2)
    goal.visible = goal.position.z > -80

    // steering
    if (playing) {
      const ax = input.axis.x, push = Math.abs(ax)
      // a stick must clearly come back before it changes lanes again
      const dir = push > 0.5 ? Math.sign(ax) : push < 0.3 ? 0 : prev
      const keys = input.held('left') || input.held('right')
      const step = input.pressed('left') ? -1 : input.pressed('right') ? 1 : dir && dir !== prev && !keys ? dir : 0
      prev = dir
      if (step && lane + step >= 0 && lane + step <= 2) {
        lane += step
        audio.play('slide', 1.6)
      }
      const up = input.axis.y > 0.6 && input.axis.y > push
      if (input.pressed('go') || input.pointer.pressed || input.pressed('up') || (up && !prevUp)) wish = 0.2
      prevUp = up
    }
    wish -= dt
    if (air < 0 && wish > 0) {
      air = 0
      wish = 0
      audio.play('jump')
      a.puff(girl.position, '#ffffff', 5, 0.25)
    }
    if (air >= 0) {
      air += dt / AIR
      if (air >= 1) {
        air = -1
        audio.play('land')
        a.puff(girl.position, '#ffffff', 4, 0.22)
      }
    }
    const h = air < 0 ? 0 : HIGH * 4 * air * (1 - air), goalX = (lane - 1) * LANE, lean = goalX - x
    x += lean * (1 - Math.exp(-15 * dt))
    girl.position.set(x, h + 0.1, 0)
    spin = Math.max(0, spin - dt * 1.7)
    girl.rotation.set(0, Math.PI - lean * 0.35 + spin * spin * Math.PI * 2, -lean * 0.16)
    safe -= dt
    girl.visible = safe <= 0 || Math.floor(safe * 11) % 2 === 0
    if (playing) girl.pose = air >= 0 ? 'fly' : cheer > 0 ? 'cheer' : 'run'
    cheer -= dt
    shadow.position.set(x, 0.02, 0)
    shadow.scale.setScalar(1 / (1 + h * 0.5))

    // things on the ring
    for (const b of blocks) {
      const z = s0 - b.s
      if (z > 13 || (b.s > travelled(TIME) - 4)) {
        if (b.o) {
          b.o.visible = false
          pools[b.kind].push(b.o)
          b.o = undefined
        }
        continue
      }
      if (z < FAR) break
      if (!b.o) {
        b.o = pools[b.kind].pop()
        if (!b.o) continue
        b.o.visible = true
      }
      const bx = (b.lane - 1) * LANE
      put(b.o, bx, z)
      if (b.kind === 'moon') b.o.scale.setScalar(1 + Math.sin(t * 2.4 + b.s) * 0.05)
      if (b.hit) b.o.rotation.z = Math.sin(t * 26) * 0.12 * Math.max(0, safe)
      if (playing && safe <= 0 && !b.hit && Math.abs(z) < 0.85 && Math.abs(x - bx) < 1.15 && (b.kind === 'pot' || h < 0.85)) bump(b)
    }
    let n = 0
    for (const o of donuts) {
      const z = s0 - o.s
      if (!o.on || z > 10) continue
      if (z < FAR || n >= DN) break
      const dx = (o.lane - 1) * LANE
      if (playing && Math.abs(z) < 0.8 && Math.abs(x - dx) < 1 && Math.abs(o.y - h - 0.95) < 1.15) {
        o.on = false
        best = ++count
        a.score(count)
        audio.play('fruit', 1 + (count % 10) * 0.07)
        a.puff(d.position.set(dx, o.y, 0.3), '#ffd21f', 5, 0.22)
        if (count % 10 === 0) {
          audio.play('sparkle')
          joy = 1.6
          cheer = 0.7
          a.confetti(girl.position.clone().setY(2.4), undefined, 18, 0.7)
        }
        continue
      }
      put(d, dx, z, o.y + Math.sin(t * 5 + o.s) * 0.08)
      d.rotation.y += Math.sin(t * 3 + o.s) * 0.7
      d.scale.setScalar(1)
      d.updateMatrix()
      dough.setMatrixAt(n, d.matrix)
      icing.setMatrixAt(n++, d.matrix)
    }
    d.scale.setScalar(0)
    d.updateMatrix()
    for (; n < DN; n++) {
      dough.setMatrixAt(n, d.matrix)
      icing.setMatrixAt(n, d.matrix)
    }
    dough.instanceMatrix.needsUpdate = icing.instanceMatrix.needsUpdate = true
    for (const l of loose) if (l.t > 0) {
      l.t -= dt
      l.vy -= 20 * dt
      l.o.position.x += l.vx * dt
      l.o.position.y += l.vy * dt
      l.o.position.z += l.vz * dt
      l.o.rotation.z += dt * 9
      l.o.rotation.y += dt * 6
      if (l.t <= 0) l.o.visible = false
    }

    // Saturn sways his hips
    joy -= dt
    const mood = joy > 0 || !playing ? 'joy' : safe > 0.2 ? 'wow' : 'happy'
    if (face.mood !== mood) face.setMood(mood)
    face.update(dt)
    saturn.rotation.z = Math.sin(t * 2.1) * 0.05
    saturn.position.x = Math.sin(t * 2.1) * -2 + sway * 5200
    // soap express
    const q = t - 21
    soap.visible = q > 0 && q < 5
    if (soap.visible) {
      const z = 10 - q * 15
      put(soap, 6.1, z, 0.25 + Math.abs(Math.sin(t * 9)) * 0.25)
      soap.rotation.z = Math.sin(t * 7) * 0.12
      quack.face.update(dt)
      if (q > quacks * 0.45 && quacks < 5) {
        audio.play('quack', 1 + (quacks++ % 2) * 0.2)
        if (quacks === 1) a.toast({ en: 'Quack! Soap express!', bg: 'Кряк! Сапунен експрес!' })
      }
      if (rng() < dt * 22) a.puff(d.position.copy(soap.position).setY(soap.position.y + 0.6), '#dff4ff', 2, 0.5)
    }
    for (const f of faces) f.update(dt)
  })
  return { update() {} }
}

export const ringskate: ActivityDef = {
  id: 'ringskate',
  kind: 'stage',
  at: [5, 80],
  title: { en: 'Ring Skating', bg: 'С кънки по пръстена' },
  how: { en: 'Skate along the ring! Switch lanes, jump over things and grab the donuts.', bg: 'Карай кънки по пръстена! Сменяй пистата, прескачай и събирай понички.' },
  prompt: { en: 'Skate', bg: 'Карай кънки' },
  controls: ['move', 'jump'],
  praise: [
    { en: 'You stayed on the ring! Saturn claps.', bg: 'Задържа се на пръстена! Сатурн ръкопляска.' },
    { en: 'What style! What donuts!', bg: 'Какъв стил! Какви понички!' },
    { en: 'Champion of the Ring! Even Titan smiled.', bg: 'Шампионка на пръстена! Дори Титан се усмихна.' },
  ],
  start,
}
