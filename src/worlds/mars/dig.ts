import { type BufferAttribute, type Group, type Object3D, PlaneGeometry, Vector3 } from 'three'
import type { L } from '../../core/i18n'
import { clamp, ease, lerp, noise3 } from '../../core/math'
import type { Activity, ActivityDef } from '../../game/api'
import { C, crowd, fuse, LOST, Sign, WELCOME } from './models'

const W = 12, D = 7, NX = 72, NZ = 42, H = 0.72, SAND = '#f6c48f'
const BRUSH = 0.95, RATE = 0.165, FIND_R = 0.72
/** Seconds between the gusts of wind, and when the first one comes. */
const GUST = 10, FIRST_GUST = 20

interface Lost { x: number; z: number; turn: number; o?: Object3D; sign?: boolean; found: boolean }

function start(a: Activity) {
  const { kit } = a
  a.sky('#fdf0ea', '#f2b3a6', 0.45)
  // Upright phones may crop the girl and the bucket, so that the sand stays big enough to scratch.
  const back = Math.max(1, (a.camera.aspect < 1 ? 1.05 : 1.62) / a.camera.aspect)
  a.camera.position.set(0, 12.7 * back, 7.3 * back)
  a.camera.lookAt(0, 0, -1.5)

  // --- the place: a sandbox on Mars, and Mars itself peeking over the shelf ---------
  const wood = { always: true }
  a.root.add(kit.at(kit.box(60, 0.2, 60, C.coral, { press: 0.1 }), 0, -0.32, 0))
  a.root.add(kit.at(kit.box(W + 0.2, 0.2, D + 0.2, C.deep), 0, -0.1, 0))
  a.root.add(fuse(kit, C.brown, wood, ...[-1, 1].flatMap((s) => [
    kit.at(kit.box(W + 1, 1, 0.5, C.brown, { lumpy: 0.03 }), 0, 0.3, s * (D / 2 + 0.25)), kit.at(kit.box(0.5, 1, D, C.brown, { lumpy: 0.03 }), s * (W / 2 + 0.25), 0.3, 0)])))
  a.root.add(kit.at(kit.box(W + 1, 0.22, 1.5, '#e9a35c', wood), 0, 1.05, -D / 2 - 1.35))
  const mars = kit.at(kit.ball(3.1, C.peach), 0, -1, -8.3)
  const face = kit.face(4.6, 'sad', { lashes: true, cheeks: '#ff6f91' }, 3.17)
  face.rotation.x = -0.72
  mars.add(face)
  a.root.add(mars)
  const pebbles = Array.from({ length: 26 }, (_, i) => {
    const side = i % 2 ? 1 : -1
    return kit.at(kit.group(), side * (7.6 + a.rng() * 5), -0.2, -8 + a.rng() * 13, a.rng() * 6, a.rng() * 6, 0)
  })
  pebbles.forEach((p) => p.scale.setScalar(0.5 + a.rng() * 0.9))
  a.root.add(crowd(kit, kit.rock(0.4, '#fff').geometry, '#ffffff', pebbles, {}, (i) => (i % 3 ? C.peach : C.deep)))

  const girl = a.girl()
  girl.position.set(-7.7, 0, 0.6)
  girl.rotation.set(-0.45, 0.35, -0.42, 'ZXY')
  girl.scale.setScalar(1.35)
  // a bucket with a silly face on the other side
  const bucket = kit.group(kit.lathe([[0, 0], [0.5, 0], [0.68, 1], [0.6, 1], [0.45, 0.1], [0, 0.1]], '#3f94d6'), kit.at(kit.ball(0.55, SAND), 0, 0.75, 0), kit.at(kit.face(0.9, 'silly', { eyes: 'dot' }, 0.64), 0, 0.5, 0))
  bucket.rotation.set(-0.5, -0.3, 0)
  bucket.scale.setScalar(1.25)
  a.root.add(kit.at(bucket, 7.6, 0, 0.8, -0.5, -0.3, 0))

  // --- sand -------------------------------------------------------------------------
  const depth = new Float32Array((NX + 1) * (NZ + 1)).fill(1)
  const geo = new PlaneGeometry(W, D, NX, NZ).rotateX(-Math.PI / 2), pos = geo.attributes.position as BufferAttribute
  const bump = Float32Array.from(depth, (_, i) => (noise3(pos.getX(i) * 1.1 + 30, 0, pos.getZ(i) * 1.1 + 30, 5) - 0.2) * 0.3)
  let dirty = true
  const settle = () => {
    if (!dirty) return
    dirty = false
    for (let i = 0; i < depth.length; i++) pos.setY(i, -0.07 + depth[i] * (H + 0.12 + bump[i]))
    pos.needsUpdate = true
    geo.computeVertexNormals()
  }
  settle()
  const sand = kit.mesh(geo, SAND, { angle: 0.3 })
  sand.frustumCulled = false
  a.root.add(sand)
  /** Calls fn for every grain within r; k = 1 in the middle, 0 at the edge. */
  const grains = (x: number, z: number, r: number, fn: (i: number, k: number) => void) => {
    const dx = W / NX, dz = D / NZ
    const x0 = Math.max(0, Math.ceil((x - r + W / 2) / dx)), x1 = Math.min(NX, Math.floor((x + r + W / 2) / dx))
    const z0 = Math.max(0, Math.ceil((z - r + D / 2) / dz)), z1 = Math.min(NZ, Math.floor((z + r + D / 2) / dz))
    for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) {
      const d = Math.hypot(i * dx - W / 2 - x, j * dz - D / 2 - z)
      if (d < r) fn(j * (NX + 1) + i, 1 - (d / r) ** 2)
    }
  }
  const refill = (i: number, v: number) => {
    depth[i] = Math.min(1, depth[i] + v)
    dirty = true
  }

  // --- lost things ------------------------------------------------------------------
  const lost: Lost[] = []
  const free = (x: number, z: number, gap: number) => lost.every((l) => l.found || Math.hypot(l.x - x, l.z - z) > gap)
  for (let gap = 2.4; lost.length < 6; gap -= 0.01) {
    const x = (a.rng() - 0.5) * (W - 2.2), z = (a.rng() - 0.5) * (D - 2)
    if (free(x, z, gap)) lost.push({ x, z, turn: (a.rng() - 0.5) * 1.3, found: false })
  }
  // Things are handed out in the order she touches them, so the sign is the last thing to turn up.
  const queue = LOST.map((make) => ({ make, k: a.rng() })).sort((p, q) => p.k - q.k).map((p) => p.make)
  const appear = (l: Lost) => {
    const make = queue.shift()
    const o = make ? make(kit) : new Sign(kit, WELCOME, 2, 0.4)
    o.position.y = make ? -0.6 : -0.7
    l.sign = !make
    l.o = kit.at(kit.group(o), l.x, make ? 0.08 : 0.1, l.z)
    l.o.rotation.set(-Math.PI / 2, 0, make ? l.turn : l.turn * 0.25)
    a.root.add(l.o)
  }
  /** Words in the score bar, so nothing covers Mars and the shelf. */
  let words = 0
  const tell = (text: L, seconds = 3) => {
    words = seconds
    a.hint(text)
  }
  let found = 0
  const show = () => a.score(`${found} / 6`)
  show()
  const v = new Vector3()
  const find = (l: Lost) => {
    const o = l.o!, sign = !!l.sign, slot = sign ? 5 : lost.filter((q) => q.found && !q.sign).length
    found++
    l.found = true
    show()
    a.audio.play('gem', 1 + found * 0.05)
    a.confetti(v.set(l.x, 1, l.z), undefined, sign ? 90 : 34, 0.8)
    face.setMood('joy')
    girl.pose = 'cheer'
    a.after(1.3, () => {
      if (a.finished) return
      girl.pose = 'auto'
      face.setMood('happy')
    })
    const from = o.position.clone(), tilt = o.rotation.z, tx = -5 + slot * 1.95
    void a.tween(1.25, (k) => {
      const up = ease.out(clamp(k * 2)), go = ease.inOut(clamp(k * 2 - 1))
      o.position.set(lerp(from.x, tx, go), lerp(lerp(from.y, 3.4, up), 1.72, go), lerp(from.z, -D / 2 - 1.3, go))
      o.rotation.set(lerp(-Math.PI / 2, -0.62, up), up * Math.PI * 2, lerp(tilt, 0, up))
      o.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.6)
    }, ease.linear).then(() => a.audio.play('pop'))
    if (found < 6) return
    a.countdown(undefined)
    a.hint()
    a.after(1.7, () => a.finish(3))
  }

  // --- the worm -----------------------------------------------------------------------
  const wormFace = kit.face(0.62, 'sleepy', { eyes: 'dot' }, 0.27)
  wormFace.rotation.x = -0.75
  wormFace.position.y = 0.72
  const PINK = '#f58fb0'
  const worm: Group = kit.group(kit.at(kit.capsule(0.26, 1.2, PINK, { always: true }), 0, 0.12, 0), kit.at(kit.ring(0.265, 0.035, '#e0608c', { always: true }), 0, 0.38, 0, Math.PI / 2), wormFace)
  worm.rotation.x = -0.25
  a.root.add(worm)
  let wormAwake = 0
  const nap = () => {
    for (let i = 0, gap = 1.75; i < 200; i++, gap -= 0.005) {
      const x = (a.rng() - 0.5) * (W - 2), z = (a.rng() - 0.5) * (D - 2)
      if (!free(x, z, gap) || Math.hypot(x - brush.x, z - brush.z) < 2) continue
      worm.position.set(x, H, z)
      break
    }
    wormFace.setMood('sleepy')
    grains(worm.position.x, worm.position.z, 1, (i) => refill(i, 1))
  }
  const sneeze = () => {
    wormAwake = 3
    wormFace.setMood('wow')
    a.audio.play('sneeze')
    a.shake(0.5)
    face.setMood('wow')
    tell({ en: 'AH-CHOO! Sorry, I was napping.', bg: 'АП-ЧИХ! Извинявай, бях задрямал.' })
    const { x, z } = worm.position
    a.after(0.45, () => {
      for (let i = 0; i < 4; i++) a.puff(v.set(x + (a.rng() - 0.5) * 2, 1, z + (a.rng() - 0.5) * 2), SAND, 12, 0.4)
      grains(x, z, 2, (i, k) => refill(i, Math.min(1, k * 2.5)))
    })
  }

  // --- wind ---------------------------------------------------------------------------
  const streaks = fuse(kit, '#ffffff', { always: true }, ...[-1.05, -0.2, 0.6, 1.3].map((z, i) => kit.at(kit.tube([[-1.6, 0, 0], [-0.4, 0.05, 0.25], [0.6, 0, -0.2], [1.5 - i * 0.3, 0, 0.1]], 0.07, '#fff', { taper: 0.8 }), (i % 2) * 1.1, 0, z * 2)))
  streaks.visible = false
  a.root.add(streaks)
  let gustAt = FIRST_GUST, blow = 0, third = 0
  const inThird = (x: number, z = 0) => clamp(Math.floor((x + Math.sin(z * 2.3) * 0.35 + W / 2) / (W / 3)), 0, 2)

  // --- brush and helper sparkle ----------------------------------------------------------
  const tool = kit.group(
    kit.at(kit.box(1.25, 0.34, 0.5, C.magenta, { always: true }), 0, 0.5, 0), kit.at(kit.box(1.15, 0.42, 0.36, '#fff3c4', { always: true, scale: 0.4 }), 0, 0.16, 0),
    kit.at(kit.tube([[0, 0.55, 0], [0.3, 1, 0.4], [0.75, 1.3, 1.1]], 0.12, C.yellow, { always: true }), 0, 0, 0),
  )
  a.root.add(tool)
  const brush = { x: 0, z: 1.5 }
  nap()
  const spark = kit.group(kit.at(kit.star(0.4, C.yellow, { always: true, glow: '#ffffff' }), 0, 0, 0, -0.9, 0, 0), kit.halo(2.4, '#f0b400'))
  spark.visible = false
  a.root.add(spark)
  let sparkT = 0, sparkAt = 4.5, swish = 0, dust = 0, wiggle = 0, byKeys = false

  const scrub = (x: number, z: number, travel: number) => {
    let moved = false
    grains(x, z, BRUSH, (i, k) => {
      if (depth[i] <= 0) return
      depth[i] = Math.max(0, depth[i] - travel * RATE * Math.min(1, k * 1.5))
      moved = dirty = true
    })
    for (const l of lost) if (!l.o && Math.hypot(l.x - x, l.z - z) < BRUSH + 1) appear(l)
    if (wormAwake <= 0 && Math.hypot(worm.position.x - x, worm.position.z - z) < 0.75) sneeze()
    return moved
  }

  a.countdown(50, () => a.finish(found >= 4 ? 2 : 1))
  tell({ en: 'Rub, rub, rub!', bg: 'Търкай, търкай!' }, 5)

  return {
    update(dt: number) {
      // brush: pointer drags, arrow keys walk it (and it scrubs by itself)
      const { pointer, axis } = a.input, ox = brush.x, oz = brush.z
      let work = 0
      if (axis.lengthSq() > 0.02) {
        byKeys = true
        brush.x += axis.x * 8 * dt
        brush.z -= axis.y * 8 * dt
        work = axis.length() * 14 * dt
        wiggle += dt * 26
      } else if (pointer.down || !byKeys || pointer.dx || pointer.dy) {
        const p = a.pointerAt({ y: 0.6 })
        if (pointer.down) byKeys = false
        brush.x = p.x
        brush.z = p.z
        if (pointer.down && !pointer.pressed) work = Math.min(Math.hypot(clamp(p.x, -6, 6) - ox, clamp(p.z, -3.5, 3.5) - oz), 24 * dt)
      }
      brush.x = clamp(brush.x, -W / 2 + 0.3, W / 2 - 0.3)
      brush.z = clamp(brush.z, -D / 2 + 0.3, D / 2 - 0.3)
      const down = pointer.down || work > 0
      tool.position.set(brush.x + (byKeys ? Math.sin(wiggle) * 0.18 : 0), lerp(tool.position.y, down ? 0.35 : 1, Math.min(1, dt * 14)), brush.z)
      tool.rotation.z = lerp(tool.rotation.z, clamp((ox - brush.x) * 1.4, -0.4, 0.4), Math.min(1, dt * 12))
      if (work > 0) {
        const n = Math.max(1, Math.ceil(Math.hypot(brush.x - ox, brush.z - oz) / 0.3))
        let moved = false
        for (let i = 1; i <= n; i++) moved = scrub(lerp(ox, brush.x, i / n), lerp(oz, brush.z, i / n), work / n) || moved
        swish -= dt
        dust -= dt
        if (swish <= 0) {
          swish = 0.13
          a.audio.noise({ f: moved ? 1500 + a.rng() * 900 : 3200, dur: 0.12, gain: moved ? 0.09 : 0.03, q: 0.8 })
        }
        if (moved && dust <= 0) {
          dust = 0.07
          a.puff(v.set(brush.x, 0.8, brush.z), SAND, 2, 0.24)
        }
      }
      for (const l of lost) {
        if (l.found || !l.o) continue
        let clear = 0, all = 0
        grains(l.x, l.z, FIND_R, (i) => {
          all++
          if (depth[i] < 0.25) clear++
        })
        if (clear > all * 0.75) find(l)
      }

      if (words > 0 && (words -= dt) <= 0) a.hint()

      // worm
      if (wormAwake > 0) {
        wormAwake -= dt
        worm.position.y = H + (wormAwake > 1.2 ? 0.35 + Math.abs(Math.sin(a.time * 9)) * 0.25 : (wormAwake - 1.2) * 1.6)
        if (wormAwake <= 0) nap()
      } else worm.position.y = H + Math.sin(a.time * 2) * 0.05
      worm.rotation.z = Math.sin(a.time * 1.6) * 0.12

      // wind
      if (a.time > gustAt && found < 6) {
        gustAt += GUST
        const open = lost.filter((l) => !l.found)
        third = inThird(open[Math.floor(a.rng() * open.length)].x)
        blow = 1.8
        a.audio.play('whoosh')
        tell({ en: 'Hold on! The wind brings more sand!', bg: 'Дръж се! Вятърът носи още пясък!' })
      }
      streaks.visible = blow > 0
      if (blow > 0) {
        blow -= dt
        streaks.position.set((third - 1) * 4 + Math.sin(blow * 9) * 0.5 + (0.9 - blow) * 1.6, 1.5, 0)
        if (blow < 0.8) for (let i = 0; i < depth.length; i++) {
          const x = pos.getX(i), z = pos.getZ(i)
          if (inThird(x, z) === third && !lost.some((l) => l.found && Math.hypot(l.x - x, l.z - z) < 1.2)) refill(i, dt * 0.625)
        }
      }

      // a sparkle over something she has not found
      if (a.time > sparkAt && found < 6) {
        sparkAt += 7.5
        sparkT = 1.6
        const open = lost.filter((l) => !l.found), l = open[Math.floor(a.rng() * open.length)]
        spark.position.set(l.x, 1.5, l.z)
        a.audio.play('sparkle')
      }
      sparkT -= dt
      spark.visible = sparkT > 0
      spark.scale.setScalar(Math.max(0.01, Math.sin(clamp(sparkT / 1.6) * Math.PI)) * 1.1)

      // Mars gets braver with every find
      mars.position.y = lerp(mars.position.y, -1.2 + found * 0.2 + Math.sin(a.time * 1.4) * 0.1, Math.min(1, dt * 3))
      face.update(dt)
      wormFace.update(dt)
      settle()
    },
  }
}

export const dig: ActivityDef = {
  id: 'dig',
  kind: 'stage',
  at: [20, 70],
  title: { en: 'The Sandy Surprise', bg: 'Пясъчна изненада' },
  how: { en: 'Brush the sand away and find 6 lost things. Don’t tickle the worm!', bg: 'Разчисти пясъка и намери 6 изгубени неща. Само не гъделичкай червея!' },
  controls: ['pointer'],
  pad: ['move'],
  prompt: { en: 'Dig', bg: 'Копай' },
  praise: [
    { en: 'Nice scratching!', bg: 'Браво, добре се порови!' },
    { en: 'You dig like a space mole!', bg: 'Копаеш като космическа къртица!' },
    { en: 'Everything found! Even my sign!', bg: 'Всичко намери! Даже табелата ми!' },
  ],
  start,
}
