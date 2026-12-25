import { type Object3D, Quaternion, Vector3 } from 'three'
import type { Face } from '../../art/face'
import type { Kit } from '../../art/kit'
import { dirFromLatLon } from '../../core/math'
import { clamp, damp, TAU } from '../../core/math'
import type { Activity, ActivityDef, Surface } from '../../game/api'
import { C, heartGeo, weld, yarnBall } from './parts'

const TOTAL = 14, SECONDS = 60, GAP = 1.25, BALL = 0.85
export const HOME: [number, number] = [20, 180]
export const TRAIN_AT: [number, number] = [2, 180]

/** The cushion nest. It is always there; `slots` around it form a big heart. */
export function nest(kit: Kit) {
  const rim = kit.mesh(weld(...Array.from({ length: 9 }, (_, i) => {
    const b = kit.at(kit.ball(0.55, C.pale), Math.cos((i / 9) * TAU) * 1.35, 0.3, Math.sin((i / 9) * TAU) * 1.35)
    b.scale.y = 0.72
    return b
  })), C.pale, { always: true })
  const pillow = kit.at(kit.ball(1.05, C.cream, { always: true, lumpy: 0.15 }), 0, 0.28, 0)
  pillow.scale.y = 0.42
  const pole = kit.cyl(0.07, 0.09, 4.2, '#c98a4b', { always: true })
  const face = kit.at(kit.face(0.95, 'happy', { eyes: 'dot' }), 0, 0.1, 0.24)
  const flag = kit.at(kit.group(kit.mesh(heartGeo(kit, 0.75, 0.16), C.red, { always: true, glow: '#ffffff' }), face), 0, 4.6, 0)
  return { object: kit.group(rim, pillow, pole, flag), flag, face }
}

interface Little {
  o: Object3D
  faces: Face[]
  halo: Object3D
  state: 'lost' | 'follow' | 'home'
  h: number
  /** Cannot be caught or hit for a moment. */
  grace: number
  size: number
  peep: boolean
  goal?: Vector3
}
interface Yarn {
  o: Object3D
  c: Vector3
  e: Vector3
  n: Vector3
  rho: number
  a: number
  dir: number
  v: number
  drop: number
  p: Vector3
}

function start(a: Activity) {
  const { kit, player } = a, w = a.surface, shape = w.shape
  const tmp = new Vector3(), up = new Vector3(), q = new Quaternion(), old = new Vector3()
  const home = w.point(HOME[0], HOME[1]), pillows = w.point(-35, 180)
  player.teleport(TRAIN_AT[0], TRAIN_AT[1], 0)

  // --- the big heart of empty places around the nest ---
  const homeUp = shape.up(home), north = w.point(HOME[0] + 3, HOME[1]).sub(home)
  north.addScaledVector(homeUp, -north.dot(homeUp)).normalize()
  const east = new Vector3().crossVectors(north, homeUp)
  const slots = Array.from({ length: TOTAL }, (_, i) => {
    const t = ((i + 0.5) / TOTAL) * TAU
    const x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
    return shape.project(tmp.copy(home).addScaledVector(east, x * 0.2).addScaledVector(north, y * 0.2 + 0.4), 0, new Vector3())
  })
  const marks = kit.many(kit.ball(0.45, C.cream).geometry.scale(1, 0.25, 1), TOTAL, C.cream, (i, o) => {
    o.position.copy(slots[i])
    o.quaternion.setFromUnitVectors(tmp.set(0, 1, 0), shape.up(slots[i], up))
  }, { always: true })
  a.root.add(marks)

  // --- lost hearts ---
  const littles: Little[] = [], train: Little[] = []
  let homeCount = 0, over = false
  function little(at: Vector3, size: number, peep = false) {
    const color = peep ? C.yellow : [C.pink, '#f0668d', C.coral][littles.length % 3]
    const body = kit.heart(size, color, { always: true, face: false })
    const faces = [1, -1].map((s) => {
      const f = kit.face(size * 1.45, peep ? 'wow' : littles.length % 3 ? 'sad' : 'wow', { eyes: 'dot' })
      f.position.set(0, 0.1 * size, s * 0.435 * size)
      if (s < 0) f.rotation.y = Math.PI
      return f
    })
    const halo = kit.halo(size * 4, '#ffd21f')
    const o = kit.group(kit.group(body, ...faces), halo)
    a.root.add(o)
    const l: Little = { o, faces, halo, state: 'lost', h: 1.95 * size, grace: 0, size, peep }
    o.userData = l
    w.stand(o, at, { h: l.h, face: player.position })
    littles.push(l)
    return l
  }
  const spots: Vector3[] = []
  for (let tries = 0; spots.length < TOTAL - 1 && tries < 3000; tries++) {
    const lat = -42 + a.rng() * 116, lon = 180 + (a.rng() - 0.5) * 215
    const p = w.point(lat, lon), space = tries < 1500 ? 6.5 : 4
    if (p.distanceTo(home) < 6 || p.distanceTo(pillows) < 3.6 || p.distanceTo(player.position) < 3) continue
    if (spots.some((s) => s.distanceTo(p) < space)) continue
    spots.push(p)
    little(p, 0.5)
  }

  const mood = (l: Little, m: Face['mood']) => l.faces.forEach((f) => f.setMood(m))
  const score = () => a.score(`${homeCount} / ${TOTAL}`)
  score()
  a.hint({ en: 'Run to a lost heart. It will follow you!', bg: 'Изтичай до изгубено сърчице. То ще тръгне след теб!' })
  a.countdown(SECONDS, () => a.finish(homeCount >= 8 ? 2 : 1))

  // --- her footprints: the train runs along them ---
  const N = 256, trail = Array.from({ length: N }, () => ({ p: new Vector3(), h: 0, d: 0 }))
  let head = N - 1, dist = 0
  for (let i = 0; i < N; i++) {
    const back = (N - 1 - i) * 0.12
    shape.project(tmp.copy(player.position).addScaledVector(player.forward, -back), 0, trail[i].p)
    trail[i].d = -back
  }
  function follow(back: number, out: Vector3): number {
    const want = dist - back
    for (let k = 0; k < N - 1; k++) {
      const s = trail[(head - k + N) % N]
      if (s.d <= want) {
        out.copy(s.p)
        return s.h
      }
    }
    const s = trail[(head + 1) % N]
    out.copy(s.p)
    return s.h
  }

  // --- arrows at her feet: yellow = the way home, pink = the nearest lost heart when it is far away ---
  const pointer = (color: string) => {
    const m = kit.mesh(kit.cutout([[-0.16, -0.4], [0.16, -0.4], [0.16, 0.05], [0.42, 0.05], [0, 0.55], [-0.42, 0.05], [-0.16, 0.05]], 0.1, color).geometry.rotateX(Math.PI / 2), color, { always: true })
    m.visible = false
    a.root.add(m)
    return m
  }
  const homeArrow = pointer(C.yellow), lostArrow = pointer(C.pink)
  function aim(m: Object3D, to: Vector3 | undefined, far: number, t: number) {
    m.visible = !!to && !a.finished
    if (!to || !m.visible) return
    tmp.subVectors(to, player.position)
    shape.up(player.position, up)
    tmp.addScaledVector(up, -tmp.dot(up)).normalize()
    w.stand(m, old.copy(player.position).addScaledVector(tmp, far), { h: 0.45 + Math.sin(t * 6) * 0.08, face: to })
  }
  function nearestLost() {
    let best: Little | undefined, d = Infinity
    for (const l of littles) {
      const q = l.state === 'lost' ? l.o.position.distanceTo(player.position) : Infinity
      if (q < d) {
        d = q
        best = l
      }
    }
    return d > 7 ? best?.o.position : undefined
  }

  // --- Granny's runaway yarn ---
  const yarns: Yarn[] = []
  const say = (en: string, bg: string) => a.toast({ en, bg })
  function yarn(lat: number, lon: number, rho: number, dir: number, color: string, thread: string, from: number, v: number) {
    const c = dirFromLatLon(lat, lon), e = new Vector3(0, 1, 0).cross(c).normalize(), n = new Vector3().crossVectors(c, e)
    const o = yarnBall(kit, BALL, color, thread)
    o.name = 'yarn'
    a.root.add(o)
    yarns.push({ o, c, e, n, rho: (rho * Math.PI) / 180, a: from, dir, v, drop: 9, p: new Vector3() })
    a.audio.play('slide')
  }
  a.after(1.5, () => {
    yarn(HOME[0], HOME[1], 34, 1, C.coral, '#f7b09c', 1.6, 4)
    say('Granny’s yarn has run off! Jump over it!', 'Кълбото на баба избяга! Прескачай го!')
  })
  a.after(14, () => yarn(HOME[0], HOME[1], 43, -1, '#8fd0ef', '#3f94d6', 3, 4))
  a.after(28, () => yarn(-6, 205, 30, 1, C.leaf, '#cfe8a4', 0, 4.8))

  // --- Peep, the last and loudest ---
  let peep: Little | undefined
  function callPeep() {
    if (peep || over) return
    shape.project(tmp.copy(player.position).addScaledVector(player.forward, -10), 0, tmp)
    peep = little(tmp.clone(), 0.32, true)
    a.audio.play('squeak', 1.3)
    a.puff(peep.o.position, C.yellow, 12)
    say('Waaait! Wait for meee!', 'Чакааайте! И мен чакайте!')
  }
  a.after(26, callPeep)

  function join(l: Little) {
    l.state = 'follow'
    l.grace = 0.7
    l.halo.visible = false
    mood(l, l.peep ? 'joy' : 'happy')
    train.push(l)
    a.audio.play('collect', 0.9 + train.length * 0.05)
    a.puff(l.o.position, C.pink, 8)
    if (train.length === 1 && !homeCount) a.hint({ en: 'Collect more, then follow the yellow arrow home!', bg: 'Събери още, после следвай жълтата стрелка към дома!' })
  }
  function scatter(from: number) {
    const lost = train.splice(from)
    if (!lost.length) return
    a.audio.play('boing')
    a.audio.play('giggle')
    lost.forEach((l, i) => {
      l.state = 'lost'
      l.grace = 1.1
      l.halo.visible = true
      mood(l, 'silly')
      const t = i * 2.4 + a.time
      shape.up(l.o.position, up)
      old.copy(player.forward).applyAxisAngle(up, t).multiplyScalar(2.4 + (i % 3) * 0.6).add(l.o.position)
      // never into the nest or under the pillows
      for (const [spot, r] of [[home, 5], [pillows, 3.6]] as const) if (old.distanceTo(spot) < r) old.addScaledVector(tmp.subVectors(old, spot).normalize(), r - old.distanceTo(spot) + 0.5)
      l.goal = shape.project(old, 0, new Vector3())
      a.puff(l.o.position, C.pale, 6)
    })
  }
  function deliver() {
    const batch = train.splice(0)
    batch.forEach((l, i) => {
      l.state = 'home'
      const slot = slots[homeCount + i]
      a.after(0.1 * i, () => {
        const from = l.o.position.clone(), to = shape.project(slot, l.h * 0.62 + 0.1, new Vector3()), lift = shape.up(slot)
        mood(l, 'joy')
        void a.tween(0.35, (k) => {
          l.o.position.lerpVectors(from, to, k).addScaledVector(lift, Math.sin(k * Math.PI) * 1.6)
          l.o.scale.setScalar(1 - 0.35 * k)
        }).then(() => {
          a.audio.play('pop', 0.8 + (homeCount + 1) * 0.07)
          a.puff(to, C.yellow, 5)
        })
      })
    })
    homeCount += batch.length
    score()
    if (homeCount >= TOTAL - 1 && !peep) a.after(0.8, callPeep)
    if (homeCount < TOTAL) return
    over = true
    a.hint()
    a.countdown(undefined)
    a.after(0.1 * batch.length + 0.6, () => {
      a.confetti(tmp.copy(home).addScaledVector(homeUp, 3), [C.pink, C.red, C.yellow, C.magenta], 80, 1.3)
      a.finish(3)
    })
  }

  let shoved = 0, wasTime = 0
  a.onUpdate((dt, t) => {
    // footprints
    old.copy(trail[head].p)
    shape.project(player.position, 0, tmp)
    const step = tmp.distanceTo(old)
    if (step > 0.12) {
      dist += step
      head = (head + 1) % N
      trail[head].p.copy(tmp)
      trail[head].h = player.height
      trail[head].d = dist
    }
    const moving = player.onGround ? 1 : 0
    littles.forEach((l, i) => {
      l.grace -= dt
      const hop = Math.abs(Math.sin(t * (l.state === 'follow' ? 9 : 5) + i * 0.9))
      for (const f of l.faces) f.update(dt)
      if (l.state === 'home') {
        const slotUp = shape.up(l.o.position, up)
        if (over) l.o.position.addScaledVector(slotUp, Math.cos(t * 9 + i) * dt * 1.6)
        w.stand(l.o, tmp.copy(l.o.position), { h: l.o.position.length() - shape.project(l.o.position, 0, old).length(), face: player.position })
        return
      }
      if (l.state === 'follow') {
        const k = train.indexOf(l), h = follow((k + 1) * GAP, tmp)
        old.copy(l.o.position)
        l.o.position.lerp(tmp, damp(l.grace > 0 ? 9 : 24, dt))
        const ahead = k ? train[k - 1].o.position : player.position
        w.stand(l.o, tmp.copy(l.o.position), { h: l.h + h + hop * (0.12 + 0.12 * moving), face: ahead })
        return
      }
      // lost: hop on the spot, look at her; Peep comes running
      if (l.goal) {
        l.o.position.lerp(l.goal, damp(6, dt))
        if (l.grace < 0) l.goal = undefined
      } else if (l.peep) {
        tmp.subVectors(player.position, l.o.position)
        l.o.position.addScaledVector(tmp.normalize(), 5 * dt)
      }
      w.stand(l.o, tmp.copy(l.o.position), { h: l.h + hop * 0.35 + (l.goal ? Math.sin(clamp(l.grace / 1.1) * Math.PI) * 1.4 : 0), face: player.position })
    })
    for (const y of yarns) {
      y.drop = Math.max(0, y.drop - dt * 11)
      old.copy(y.p)
      tmp.copy(y.c).multiplyScalar(Math.cos(y.rho)).addScaledVector(y.e, Math.sin(y.rho) * Math.cos(y.a)).addScaledVector(y.n, Math.sin(y.rho) * Math.sin(y.a))
      shape.project(tmp, 0, y.p)
      if (old.lengthSq()) {
        // roll without slipping, and keep the same speed on every slope
        const moved = y.p.distanceTo(old)
        const axis = tmp.subVectors(y.p, old).cross(up.copy(shape.up(y.p, up))).normalize().negate()
        if (moved > 1e-5) y.o.quaternion.premultiply(q.setFromAxisAngle(axis, moved / BALL))
      }
      if (!y.drop) y.a += (y.dir * y.v * dt) / Math.max(4, y.p.length() * Math.sin(y.rho))
      y.o.position.copy(y.p).addScaledVector(shape.up(y.p, up), BALL + y.drop + Math.abs(Math.sin(t * 6)) * 0.12)
    }
    aim(homeArrow, train.length ? home : undefined, 1.7, t)
    aim(lostArrow, nearestLost(), 2.3, t)
  })

  return {
    update(dt: number) {
      shoved -= dt
      const chest = tmp.copy(player.position).addScaledVector(player.up, 0.6)
      if (!over) for (const l of littles) if (l.state === 'lost' && l.grace <= 0 && l.o.position.distanceTo(chest) < 1.75) join(l)
      for (const y of yarns) {
        if (y.drop) continue
        const hit = train.findIndex((l) => l.grace <= 0 && l.o.position.distanceTo(y.o.position) < BALL + 0.4)
        if (hit >= 0) scatter(hit)
        if (shoved <= 0 && player.height < 1 && tmp.copy(player.position).addScaledVector(player.up, 0.7).distanceTo(y.o.position) < BALL + 0.45) {
          shoved = 1.2
          player.shove(old.subVectors(player.position, y.p), 9)
          a.audio.play('boing')
          a.puff(player.position, '#f7b09c', 10)
          a.shake(0.25)
        }
      }
      if (train.length && player.position.distanceTo(home) < 3.4) deliver()
      if (Math.floor(a.time) !== wasTime) {
        wasTime = Math.floor(a.time)
        if (homeCount && a.time > 25) a.hint()
      }
    },
  }
}

export const train: ActivityDef = {
  id: 'train',
  kind: 'surface',
  at: TRAIN_AT,
  title: { en: 'The Cuddle Train', bg: 'Гушкавото влакче' },
  how: { en: 'Gather the lost hearts and lead them home. Watch out for rolling yarn!', bg: 'Събери изгубените сърчица и ги заведи у дома. Пази се от кълбата прежда!' },
  controls: ['move', 'jump'],
  praise: [
    { en: 'Toot toot! A nice little train.', bg: 'Ту-туу! Хубаво малко влакче.' },
    { en: 'What a long, cuddly train!', bg: 'Какво дълго и гушкаво влакче!' },
    { en: 'Every single heart is home. You are the best engine ever!', bg: 'Всички сърчица са у дома. Ти си най-добрият локомотив!' },
  ],
  start,
}

export function buildNest(w: Surface) {
  const n = nest(w.kit), v = new Vector3()
  w.place(n.object, HOME[0], HOME[1], { heading: 180, solid: 1.7 })
  w.onUpdate((dt) => {
    n.face.update(dt)
    // the smiling flag always looks at her, so home is easy to spot
    n.object.worldToLocal(v.copy(w.player.position))
    n.flag.rotation.y = Math.atan2(v.x, v.z)
  })
}
