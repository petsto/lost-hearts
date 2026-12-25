import { Group, type Object3D } from 'three'
import type { Face } from '../../art/face'
import type { Kit } from '../../art/kit'
import type { ActivityDef } from '../../game/api'
import { CORAL, CREAM, DEEP, LEAF, MAGENTA, nana, STALK, WHITE, YELLOW } from './props'

interface Thing {
  o: Object3D
  /** Width used for landing, full height, and where the next thing sits. */
  w: number
  h: number
  top: number
  face?: Face
}
/** Everything stands on y = 0 and faces +Z. */
export const THINGS: ((k: Kit) => Thing)[] = [
  // banana crate
  (k) => {
    const g = k.group(k.at(k.box(2.6, 1, 1.9, '#d9a05b'), 0, 0.5, 0))
    g.add(k.many(k.box(2.66, 0.1, 1.96, STALK).geometry, 2, STALK, (i, d) => void (d.position.y = 0.12 + i * 0.76)))
    const b = k.at(nana(k, 0.8), 0, 0.5, 1)
    b.rotation.z = Math.PI / 2
    return { o: g.add(b), w: 2.6, h: 1, top: 1 }
  },
  // cushion
  (k) => {
    const c = k.at(k.ball(1.2, MAGENTA), 0, 0.33, 0)
    c.scale.set(1, 0.28, 0.72)
    const g = k.group(c, k.many(k.ball(0.17, YELLOW).geometry, 4, YELLOW, (i, d) => void d.position.set(i % 2 ? 1.05 : -1.05, 0.33, i < 2 ? 0.45 : -0.45)))
    g.add(k.at(k.ball(0.13, YELLOW), 0, 0.42, 0.82))
    return { o: g, w: 2.4, h: 0.65, top: 0.62 }
  },
  // cake
  (k) => {
    const g = k.group(k.cyl(1.05, 1.05, 0.85, CREAM), k.at(k.cyl(1.09, 1.09, 0.3, '#f58fb0'), 0, 0.68, 0), k.cyl(1.25, 1.25, 0.08, WHITE), k.at(k.cyl(1.065, 1.065, 0.1, STALK), 0, 0.36, 0))
    g.add(k.many(k.ball(0.15, '#e2453a').geometry, 7, '#e2453a', (i, d) => void d.position.set(Math.sin(i * 0.9) * 1.08, 0.72, Math.cos(i * 0.9) * 1.08)))
    return { o: g, w: 2.2, h: 1, top: 0.98 }
  },
  // bathtub
  (k) => {
    const tub = k.lathe([[0, 0.18], [0.75, 0.2], [0.98, 0.5], [1.05, 0.95], [1.16, 0.98], [1.16, 1.06], [0.98, 1.06], [0.92, 0.8]], WHITE)
    tub.scale.set(1.08, 1, 0.8)
    const water = k.at(k.cyl(0.98, 0.98, 0.08, '#6fb7e6'), 0, 0.84, 0)
    water.scale.set(1.08, 1, 0.8)
    const g = k.group(tub, water, k.many(k.ball(0.15, DEEP).geometry, 4, DEEP, (i, d) => void d.position.set(i % 2 ? 0.7 : -0.7, 0.14, i < 2 ? 0.45 : -0.45)))
    g.add(k.many(k.ball(0.2, '#eaf6ff').geometry, 6, '#eaf6ff', (i, d) => {
      d.position.set(0.95 - (i % 3) * 0.26, 1.02 + (i % 2) * 0.12, 0.42 - (i > 2 ? 0.8 : 0))
      d.scale.setScalar(0.7 + (i % 3) * 0.25)
    }))
    return { o: g, w: 2.4, h: 1.1, top: 0.86 }
  },
  // rubber duck
  (k) => {
    const body = k.at(k.ball(0.85, '#ffe04a'), 0, 0.5, 0)
    body.scale.set(1.05, 0.62, 0.8)
    const face = k.face(0.75, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }, 0.46)
    face.position.set(0, 1.18, 0.12)
    const beak = k.at(k.ball(0.17, '#f08a24'), 0, 1.09, 0.6)
    beak.scale.set(1.3, 0.5, 1)
    const g = k.group(body, k.at(k.ball(0.45, '#ffe04a'), 0, 1.18, 0.12), face, beak)
    for (const s of [-1, 1]) {
      const wing = k.at(k.ball(0.3, DEEP), s * 0.84, 0.62, 0, 0, 0, s * 0.5)
      wing.scale.set(0.4, 0.75, 1)
      g.add(wing)
    }
    return { o: g, w: 1.8, h: 1.63, top: 1.58, face }
  },
  // grumpy armchair
  (k) => {
    const g = k.group(k.at(k.box(1.9, 0.5, 1.5, '#4f9bd6'), 0, 0.42, 0), k.at(k.box(1.9, 1.35, 0.4, '#4f9bd6'), 0, 1.1, -0.75), k.at(k.box(1.3, 0.2, 1.2, '#8cc6ec'), 0, 0.72, 0.1))
    for (const s of [-1, 1]) g.add(k.at(k.capsule(0.21, 1.15, '#3b80bb'), s * 0.94, 0.78, 0, Math.PI / 2))
    g.add(k.many(k.cyl(0.1, 0.07, 0.2, STALK).geometry, 4, STALK, (i, d) => void d.position.set(i % 2 ? 0.75 : -0.75, 0, i < 2 ? 0.55 : -0.6)))
    const face = k.at(k.face(0.75, 'grumpy', { eyes: 'dot' }), 0, 0.39, 0.77)
    return { o: g.add(face), w: 2, h: 1.75, top: 0.82, face }
  },
  // snoring cat
  (k) => {
    const body = k.at(k.ball(0.8, '#f3a043'), 0.05, 0.4, -0.05)
    body.scale.set(1.12, 0.55, 0.75)
    const head = new Group()
    const face = k.face(0.72, 'sleepy', { eyes: 'dot', cheeks: '#f58fb0' }, 0.41)
    head.add(k.ball(0.4, '#f3a043'), face)
    for (const s of [-1, 1]) head.add(k.at(k.cone(0.15, 0.27, '#d98148', { sides: 8 }), s * 0.23, 0.27, 0, 0, 0, -s * 0.35))
    head.position.set(-0.5, 0.42, 0.42)
    const tail = k.tube([[0.8, 0.3, 0], [1.05, 0.2, 0.4], [0.7, 0.14, 0.72], [0.2, 0.14, 0.72]], 0.12, '#d98148')
    const stripes = k.many(k.ring(0.46, 0.05, '#d98148').geometry, 3, '#d98148', (i, d) => {
      d.position.set(0.02 + i * 0.27, 0.4, -0.05)
      d.rotation.y = Math.PI / 2
      d.scale.set(1.28 - i * 0.13, 0.94 - i * 0.07, 1)
    })
    return { o: k.group(body, stripes, head, tail), w: 1.9, h: 0.95, top: 0.82, face }
  },
  // teapot
  (k) => {
    const pot = k.at(k.ball(0.68, CORAL), 0, 0.6, 0)
    pot.scale.y = 0.88
    const g = k.group(pot, k.cyl(0.42, 0.5, 0.12, MAGENTA), k.at(k.cyl(0.34, 0.42, 0.14, MAGENTA), 0, 1.1, 0), k.tube([[0.5, 0.45, 0], [0.85, 0.6, 0], [0.98, 0.98, 0], [1.14, 1.06, 0]], 0.13, CORAL, { taper: 0.35 }), k.at(k.ring(0.3, 0.08, CORAL), -0.72, 0.62, 0))
    const face = k.face(0.8, 'joy', { eyes: 'dot', cheeks: '#c92fa0' }, 0.7)
    face.position.y = 0.6
    face.scale.y = 0.88
    return { o: g.add(face), w: 1.7, h: 1.25, top: 1.23, face }
  },
  // fridge
  (k) => {
    const face = k.at(k.face(1.05, 'wow', { eyes: 'dot' }), 0, 0.8, 0.67)
    const g = k.group(k.at(k.box(1.7, 1.35, 1.3, '#bfe6e2'), 0, 0.72, 0), k.at(k.box(1.7, 0.72, 1.3, '#d9f3f0'), 0, 1.78, 0), k.at(k.box(0.1, 0.4, 0.14, '#8d8b95'), 0.62, 1.78, 0.7), k.at(k.box(0.1, 0.5, 0.14, '#8d8b95'), 0.68, 1.02, 0.7), face)
    const magnet = k.heart(0.17, '#f0668d', { string: false, face: false })
    g.add(k.at(magnet, -0.4, 1.8, 0.7), k.at(nana(k, 0.42), -0.02, 1.8, 0.7))
    return { o: g, w: 1.7, h: 2.15, top: 2.14, face }
  },
  // tiny cherry
  (k) => {
    const face = k.face(0.95, 'happy', { eyes: 'dot', cheeks: '#ffb0d0' }, 0.61)
    face.position.y = 0.55
    const berry = k.at(k.ball(0.6, '#b3279a'), 0, 0.55, 0)
    berry.scale.y = 0.93
    const leaf = k.at(k.ball(0.26, LEAF), 0.42, 1.65, 0, 0, 0, -0.3)
    leaf.scale.set(1.3, 0.35, 0.7)
    return { o: k.group(berry, face, k.tube([[0, 1.05, 0], [0.04, 1.4, 0], [0.18, 1.75, 0]], 0.05, STALK), leaf), w: 1.4, h: 1.75, top: 1.1, face }
  },
]

const TOTAL = 10, SWING = 3.3, GAP = 1.9, FALL = 12
const T = {
  hint: { en: 'Drop it when it is right above the tower!', bg: 'Пусни го, когато е точно над кулата!' },
  perfect: { en: 'Spot on!', bg: 'Право в десятката!' },
  miss: { en: 'Bye-bye… whatever you were!', bg: 'Чао-чао! Отлетя си нанякъде!' },
  joke: { en: 'Psst, cloud… ha ha HA!', bg: 'Псст, облаче… ха-ха-ХА!' },
}

export const tower: ActivityDef = {
  id: 'tower',
  kind: 'stage',
  at: [40, 35],
  title: { en: 'The Silly Tower', bg: 'Щурата кула' },
  how: { en: 'Press to drop! Stack the silly things as straight as you can.', bg: 'Натисни, за да пуснеш! Подреди щуротиите една върху друга, колкото можеш по-право.' },
  controls: ['go'],
  praise: [
    { en: 'A very wiggly tower. I love it!', bg: 'Ама че клатушкаща се кула! Обожавам я!' },
    { en: 'So tall! I can almost see my own back!', bg: 'Колко високо! Почти си виждам гърба!' },
    { en: 'Tower Queen! The cloud fell over laughing!', bg: 'Кралица на кулите! Облакът се търкаля от смях!' },
  ],
  start(a) {
    const { kit, camera } = a
    // --- the scene
    a.root.add(kit.at(kit.ball(60, YELLOW), 0, -60, 0))
    for (const [x, z, s] of [[-7.5, -5, 2], [7.8, -6, 5], [-13, -9, 7]]) a.root.add(kit.at(kit.tree({ style: 'palm', h: 4.6, seed: s }), x, Math.sqrt(3600 - x * x - z * z) - 60.15, z))
    a.root.add(kit.many(kit.star(0.5, WHITE).geometry, 14, WHITE, (i, d) => {
      d.position.set((i % 2 ? 1 : -1) * (5 + ((i * 7) % 5) * 1.3), 9.5 + i * 0.95, -5 - (i % 3) * 2)
      d.rotation.z = i
      return ['#ffd21f', '#f58fb0', '#8cc6ec'][i % 3]
    }))
    const drift: { o: Object3D; x: number }[] = []
    for (const [x, y, z, s] of [[-7, 5.5, -7, 1.7], [7.6, 8, -8, 2.1], [-8, 11.5, -8, 1.8], [8.5, 14.5, -9, 2.3]]) {
      const c = kit.at(kit.cloud(s), x, y, z)
      a.root.add(c)
      drift.push({ o: c, x })
    }
    const base = kit.group(kit.at(kit.box(3, 0.8, 2.2, DEEP), 0, 0, 0), kit.at(kit.box(3.1, 0.12, 2.3, MAGENTA), 0, 0.37, 0))
    a.root.add(base)
    // Banana waits next to the tower, then climbs up to tell his joke.
    const joker = new Group(), jokerFace = kit.face(0.85, 'happy', { eyes: 'dot' }, 0.62)
    jokerFace.position.set(-0.13, 0.42, 0)
    joker.add(nana(kit, 2.7, { r: 0.58, lines: true }), jokerFace, kit.at(kit.heartling(0.42, '#f58fb0'), -0.2, -0.3, 0.6))
    joker.position.set(4.1, 1.2, 0.6)
    a.root.add(joker)
    const cloud = new Group(), cloudFace = kit.at(kit.face(1.7, 'happy', { cheeks: '#f59ab0' }), 0, 0.05, 1.02)
    cloud.add(kit.cloud(1.9), cloudFace)
    cloud.visible = false
    a.root.add(cloud)
    // The brick car is the crane.
    const car = a.car(), girl = a.girl(), rope = kit.cyl(0.035, 0.035, 1, STALK)
    car.scale.setScalar(0.72)
    car.seat.add(girl)
    girl.scale.setScalar(1.2)
    girl.pose = 'sit'
    a.root.add(rope)

    // --- the game
    const placed: { t: Thing; o: Group; hit: number }[] = []
    let n = 0, stayed = 0, perfect = 0, topY = 0.43, topX = 0, topW = 3, centre = 0
    let phase = -Math.PI / 2, wait = 0, held: Thing | undefined, falling: Thing | undefined, tired = 0, snore = 0
    let ended = false, missed = false, camX = 0, camY = 3, hang = topY + GAP
    const flying: { o: Object3D; vx: number; vy: number; spin: number }[] = []
    const speed = () => 1.55 + n * 0.1
    const show = () => a.score(`🍌 ${stayed} / ${TOTAL}`)
    // a star jumps out for every perfect drop
    const prize = kit.star(0.55, '#ffd21f', { glow: '#ffffff' })
    prize.visible = false
    a.root.add(prize)
    const pop = (x: number) => {
      const y = topY
      prize.visible = true
      void a.tween(0.9, (k) => {
        prize.position.set(x + 2 + k * 0.6, y + Math.sin(k * 2.4) * 1.9, 1.4)
        prize.rotation.set(0, k * 9, 0)
        prize.scale.setScalar(Math.min(1, k * 5, (1 - k) * 5) + 0.001)
        prize.visible = k < 1
      }, (k) => k)
    }
    const next = () => {
      if (n >= TOTAL || ended) return void end()
      held = THINGS[n](kit)
      a.root.add(held.o)
      tired = 0
      snore = 0.6
    }
    const drop = () => {
      if (!held) return
      falling = held
      held = undefined
      a.audio.play('whoosh', 1.5)
      a.hint()
    }
    // The seventh thing is the cat: it wakes up for a moment.
    const cat = (t: Thing) => {
      if (n !== 7) return
      t.face?.setMood('wink')
      a.audio.play('honk', 1.3)
      a.after(0.8, () => t.face?.setMood('sleepy'))
    }
    const land = (t: Thing) => {
      const d = t.o.position.x - topX, at = t.o.position
      n++
      if (Math.abs(d) > 0.55 * topW) {
        flying.push({ o: t.o, vx: Math.sign(d) * 5, vy: 8, spin: -Math.sign(d) * 7 })
        a.audio.play('boing')
        a.after(0.35, () => a.audio.play('giggle'))
        a.puff(at, WHITE, 8)
        jokerFace.setMood('wow')
        if (!missed) a.toast(T.miss)
        missed = true
      } else {
        const spot = Math.abs(d) <= 0.34
        if (spot) at.x = topX
        const o = kit.group()
        o.position.set(at.x, topY, 0)
        t.o.position.set(0, 0, 0)
        o.add(t.o)
        a.root.add(o)
        placed.push({ t, o, hit: 1 })
        topX = o.position.x
        topY += t.top
        topW = t.w
        stayed++
        show()
        a.audio.play('thud', 1.2)
        a.audio.play('squish', 0.8 + stayed * 0.05)
        a.puff(o.position, CREAM, 8)
        cat(t)
        if (spot) {
          perfect++
          a.audio.play('star', 1 + perfect * 0.04)
          a.confetti(o.position.clone().setZ(1.2), undefined, 26, 0.8)
          if (perfect === 1) a.toast(T.perfect)
          pop(o.position.x)
          girl.pose = 'cheer'
        } else girl.pose = 'wave'
        jokerFace.setMood('joy')
      }
      a.after(0.7, () => {
        if (ended) return
        jokerFace.setMood('happy')
        girl.pose = 'sit'
      })
      wait = 0.45
    }
    const end = () => {
      if (ended) return
      ended = true
      a.countdown(undefined)
      a.hint()
      if (held) flying.push({ o: held.o, vx: 3, vy: 5, spin: 3 })
      held = undefined
      if (falling) flying.push({ o: falling.o, vx: -3, vy: 5, spin: 3 })
      falling = undefined
      girl.pose = 'cheer'
      const y0 = Math.max(-1, topY - 6), x = topX
      a.audio.play('boing', 0.8)
      void a.tween(0.9, (k) => {
        joker.position.set(x + (1 - k) * 4, y0 + (topY + 1.25 - y0) * k + Math.sin(k * Math.PI) * 1.8, 0.3 * (1 - k))
        joker.rotation.y = (1 - k) * 6.283
      })
      a.after(0.95, () => {
        a.audio.play('land')
        jokerFace.talking = true
        a.toast(T.joke)
        for (let i = 0; i < 7; i++) a.after(i * 0.12, () => a.audio.babble(270, i))
      })
      cloud.visible = true
      void a.tween(1.3, (k) => cloud.position.set(x - 3.3 - (1 - k) * 5, topY + 1.7 + (1 - k) * 3, 0))
      a.after(2, () => {
        jokerFace.talking = false
        jokerFace.setMood('joy')
        cloudFace.setMood('joy')
        a.audio.play('giggle', 0.7)
        a.confetti(cloud.position, undefined, 70, 1.1)
        a.shake(0.2)
      })
      a.after(3, () => a.finish(stayed >= 9 && perfect >= 3 ? 3 : stayed >= 6 ? 2 : 1))
    }
    show()
    a.hint(T.hint)
    a.countdown(60, end)
    next()

    // Runs through the ending and the result card too.
    a.onUpdate((dt, time) => {
      const view = Math.tan((camera.fov * Math.PI) / 360) * camera.aspect
      const dist = Math.max(14, 5.4 / view)
      camX += (topX * 0.8 - camX) * Math.min(1, dt * 4)
      camY += (topY + 3.2 - camY) * Math.min(1, dt * 3.5)
      camera.position.set(camX, camY + 0.8, dist)
      camera.lookAt(camX, camY, 0)
      for (const p of placed) {
        p.hit = Math.max(0, p.hit - dt * 3)
        const sq = Math.sin(p.hit * 9) * p.hit * 0.16
        p.o.scale.set(1 + sq, 1 - sq, 1 + sq)
      }
      // It wobbles for show only: the spot to aim at stays honest.
      placed.forEach((p, i) => (p.o.rotation.z = Math.sin(time * 2.6 - i * 0.7) * (0.012 + stayed * 0.0028)))
      for (const f of flying) {
        f.vy -= 22 * dt
        f.o.position.x += f.vx * dt
        f.o.position.y += f.vy * dt
        f.o.position.z += dt * 3
        f.o.rotation.z += f.spin * dt
        if (f.o.position.y < topY - 16) f.o.visible = false
      }
      for (const c of drift) c.o.position.x = c.x + Math.sin(time * 0.3 + c.x) * 0.8
      if (!ended) joker.position.y = 1.35 + Math.abs(Math.sin(time * 4)) * 0.2
      joker.rotation.z = Math.sin(time * 5) * 0.08
      cloud.rotation.z = Math.sin(time * 9) * (cloudFace.mood === 'joy' ? 0.12 : 0.02)
      jokerFace.update(dt)
      cloudFace.update(dt)
    })
    return {
      update(dt) {
        if (ended) {
          car.position.x += dt * 5
          car.position.y += dt * 2
          car.thrust = 1
          rope.visible = false
          return
        }
        phase += speed() * dt
        centre += (topX - centre) * Math.min(1, dt * 5)
        hang += (topY + GAP - hang) * Math.min(1, dt * 5)
        const x = centre + Math.sin(phase) * SWING, v = Math.cos(phase)
        const carY = hang + 2.75
        car.position.set(x, carY, 0)
        car.rotation.set(0.12, v * 0.55, -v * 0.1)
        car.thrust = 0.3 + Math.abs(v) * 0.5
        rope.visible = !!held
        if (held) {
          const h = held.h
          held.o.position.set(x, hang + Math.max(0, 1.9 - h) * 0.4, 0)
          held.o.rotation.z = -v * 0.07
          const y0 = held.o.position.y + h * 0.95
          rope.position.set(x, y0, 0)
          rope.scale.y = Math.max(0.05, carY + 0.2 - y0)
          tired += dt
          if (n === 6 && (snore -= dt) < 0) {
            snore = 1.6
            a.audio.play('snore')
          }
          // Nobody pressed: the rope gives up at the far end of the swing.
          if (a.input.pressed('go') || a.input.pointer.pressed || (tired > 5 && Math.abs(Math.sin(phase)) > 0.97)) drop()
        } else if (falling) {
          falling.o.rotation.z *= 0.8
          falling.o.position.y -= FALL * dt
          if (falling.o.position.y <= topY) {
            const t = falling
            falling = undefined
            t.o.position.y = topY
            land(t)
          }
        } else if ((wait -= dt) < 0) next()
      },
    }
  },
}
