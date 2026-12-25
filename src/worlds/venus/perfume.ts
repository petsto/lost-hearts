import { type Group, type Object3D, Vector3 } from 'three'
import type { Face, Mood } from '../../art/face'
import { disposeTree, type Kit } from '../../art/kit'
import { clamp, damp, ease, lerp } from '../../core/math'
import type { ActivityDef } from '../../game/api'
import { C, hopCloud, puffGeometry, venusHead } from './parts'

const A = { always: true }
const TXT = {
  ooh: [{ en: 'Ooh la la!', bg: 'О-ла-ла!' }, { en: 'Divine, darling!', bg: 'Божествено, съкровище!' }],
  swap: { en: 'The clouds are swapping places!', bg: 'Облачетата си разменят местата!' },
  steam: { en: 'The mirror is steamy! Tap it to wipe it.', bg: 'Огледалото се запоти! Пипни го, за да го избършеш.' },
  steamPad: { en: 'The mirror is steamy! {X} wipes it.', bg: 'Огледалото се запоти! {X} го избърсва.' },
  sock: { en: 'SOCK! The secret is always sock. Magnifique!', bg: 'ЧОРАП! Тайната винаги е в чорапа. Божествено!' },
}

interface Kind {
  color: string
  build(k: Kit): Object3D[]
  face: [y: number, z: number, width: number]
  mood?: Mood
}
/** Each about 1.2 big, centred on the origin, looking at the camera. */
const KINDS: Kind[] = [
  { // strawberry
    color: '#e2453a', face: [-0.02, 0.56, 0.75],
    build: (k) => [
      k.lathe([[0, -0.72], [0.2, -0.62], [0.46, -0.1], [0.56, 0.25], [0.42, 0.48], [0, 0.55]], '#e2453a', A),
      k.at(k.star(0.5, '#6fae3a', { ...A, points: 6, depth: 0.1 }), 0, 0.52, 0, -1.2),
    ],
  },
  { // flower
    color: '#e94fb0', face: [0, 0.36, 0.72],
    build: (k) => [
      k.mesh(puffGeometry([0, 1, 2, 3, 4].map((i) => [Math.sin(i * 1.2566) * 0.45, Math.cos(i * 1.2566) * 0.45, 0, 0.32])).scale(1, 1, 0.6), '#e94fb0', A),
      k.ball(0.36, C.gold, A),
    ],
  },
  { // star
    color: '#3f94d6', face: [-0.03, 0.24, 0.85],
    build: (k) => [k.star(0.74, '#3f94d6', { ...A, inner: 0.55, depth: 0.3 })],
  },
  { // lemon
    color: '#f7e233', face: [0, 0.52, 0.78],
    build: (k) => {
      const l = k.mesh(puffGeometry([[0, 0, 0, 0.5], [0.5, 0, 0, 0.16], [-0.5, 0, 0, 0.16]]).scale(1.15, 1, 1), '#f7e233', A)
      l.rotation.z = 0.35
      return [l, k.at(k.ball(0.17, '#6fae3a', A), 0.52, 0.42, 0)]
    },
  },
  { // cheese
    color: C.apricot, face: [-0.1, 0.42, 0.8],
    build: (k) => [
      k.cutout([[-0.72, -0.42], [0.68, -0.42], [0.68, 0.12], [-0.72, 0.52]], 0.55, '#f3a043', A),
      ...[[-0.52, 0.2, 0.13], [0.5, -0.28, 0.1], [0.5, 0.02, 0.07]].map(([x, y, r]) => k.at(k.ball(r, '#c9742a', A), x, y, 0.4)),
    ],
  },
  { // sock, freshly worn
    color: '#a3b27c', face: [-0.36, 0.33, 0.62], mood: 'silly',
    build: (k) => [
      k.tube([[-0.22, 0.62, 0], [-0.22, 0.1, 0], [-0.16, -0.32, 0], [0.18, -0.42, 0], [0.5, -0.4, 0]], 0.28, '#a3b27c', A),
      k.at(k.ball(0.28, '#7d8c5c', A), 0.5, -0.4, 0), k.at(k.cyl(0.33, 0.33, 0.2, '#7d8c5c', A), -0.22, 0.52, 0),
      k.at(k.ring(0.28, 0.06, '#e94fb0', A), -0.22, 0.25, 0, Math.PI / 2),
      ...[0.2, 0.55].map((x) => k.tube([[x, 0.1, 0], [x + 0.1, 0.27, 0], [x - 0.05, 0.44, 0], [x + 0.06, 0.62, 0]], 0.035, '#7fb93e', A)),
    ],
  },
]
const SOCK = 5
function ingredient(k: Kit, kind: number): Group {
  const d = KINDS[kind], f = k.face(d.face[2], d.mood ?? 'happy', { eyes: 'dot' })
  f.position.set(0, d.face[0], d.face[1] + 0.02)
  if (kind === SOCK) f.position.x = 0.14
  const g = k.group(...d.build(k), f)
  g.name = `ingredient${kind}`
  return g
}

interface Item {
  kind: number
  o: Group
  cloud: Object3D
  slot: number
  at: Vector3
  busy: boolean
  zoom: number
}
const slot = (i: number, out: Vector3) => {
  const x = (i - 2.5) * 1.95
  return out.set(x, -0.35 - Math.cos((i - 2.5) * 0.5) * 0.7, 3.7 - Math.abs(i - 2.5) * 0.28)
}

export const perfume: ActivityDef = {
  id: 'perfume',
  kind: 'stage',
  at: [20, 72],
  title: { en: 'Eau de Venus', bg: 'Парфюмът на Венера' },
  how: { en: 'Pick the things in the order on the mirror. Make 3 perfumes!', bg: 'Избирай нещата по реда от огледалото. Направи 3 парфюма!' },
  controls: ['pointer'],
  praise: [
    { en: 'It smells… interesting, darling!', bg: 'Мирише… интересно, съкровище!' },
    { en: 'Ooh la la, what a perfume!', bg: 'О-ла-ла, какъв парфюм!' },
    { en: 'The best nose in the whole galaxy!', bg: 'Най-добрият нос в цялата галактика!' },
  ],
  start(a) {
    const { kit, audio } = a
    // --- the dressing table ---
    a.root.add(kit.at(kit.ball(60, '#f7b9d0'), 0, -62.4, 0))
    a.root.add(kit.at(kit.cyl(3.1, 3.3, 0.5, C.cream), 0, -2.6, 0), kit.at(kit.cyl(1.9, 2.1, 0.45, C.gold), 0, -2.1, 0))
    const bottle = kit.at(kit.group(), 0, -1.65, 0)
    const W = 1.5, H = 2.7
    const outline: [number, number][] = [[-W, 0.25], [-W + 0.25, 0], [W - 0.25, 0], [W, 0.25], [W, H - 0.45], [W - 0.5, H], [-W + 0.5, H], [-W, H - 0.45]]
    const liquid = kit.box(W * 2 - 0.3, 1, 1.5, C.rose, { press: 0.15 })
    const face: Face = kit.face(1.7, 'happy', { cheeks: '#f06fa8' })
    kit.at(face, 0, 1.2, 0.86)
    const pump = kit.at(kit.ball(0.55, C.magenta), 2.35, 3.3, 0)
    bottle.add(
      kit.cutout(outline, 1.2, '#fdeaf2', { bevel: 0.1 }), liquid, face,
      kit.at(kit.cyl(0.55, 0.62, 0.35, C.gold), 0, H, 0), kit.at(kit.lathe([[0.4, 0], [0.45, 0.2], [0.95, 0.75], [0.85, 0.75], [0.36, 0.2]], C.gold), 0, H + 0.3, 0),
      kit.tube([[0.5, H + 0.18, 0], [1.2, H + 0.2, 0], [1.9, 3.2, 0]], 0.09, C.gold), pump,
    )
    a.root.add(bottle)
    const mouth = new Vector3(0, H + 0.2, 0).add(bottle.position)

    const venus = venusHead(kit)
    kit.at(venus.object, 6.4, 1.9, -1.5, 0, -0.35)
    a.root.add(venus.object, kit.at(hopCloud(kit, '#fbd3e2'), 6.3, 0.55, -1.5))
    const girl = a.girl()
    girl.position.set(-6.9, -1.25, -0.4)
    girl.rotation.y = 0.45
    girl.scale.setScalar(1.45)
    a.root.add(kit.at(hopCloud(kit, '#e6d8f7'), -6.9, -1.15, -0.4))
    for (const [x, y, z, s, c] of [[-9.5, 3.8, -6, 2.6, '#ffffff'], [10.5, 5.4, -8, 2.4, '#ffffff'], [-6.8, 6.4, -9, 2, '#fbd3e2']] as const) a.root.add(kit.at(kit.cloud(s, c), x, y, z))

    // --- the mirror with the recipe ---
    const board = kit.at(kit.group(), 0, 3.95, -0.9, -0.05)
    board.add(kit.cutout([[-3.3, -0.75], [-2.8, -1.05], [2.8, -1.05], [3.3, -0.75], [3.3, 0.75], [2.8, 1.05], [-2.8, 1.05], [-3.3, 0.75]], 0.3, C.gold, { bevel: 0.14 }))
    board.add(kit.at(kit.box(6.1, 1.75, 0.2, '#e4f4fa', { press: -0.05 }), 0, 0, 0.24))
    const list = kit.at(kit.group(), 0, 0, 0.45)
    board.add(list)
    const fogPuffs: [number, number, number, number][] = []
    for (let i = 0; i < 9; i++) fogPuffs.push([(i - 4) * 0.68, i % 2 ? 0.34 : -0.3, 0, 0.72], [(i - 4) * 0.68, i % 2 ? -0.4 : 0.38, 0.05, 0.55])
    const fog = kit.at(kit.mesh(puffGeometry(fogPuffs), '#fff1f6', { press: 0.1 }), 0, 0, 1.05)
    fog.scale.set(1, 1, 0.45)
    fog.visible = false
    board.add(fog)
    a.root.add(board)

    // --- six ingredients on their clouds ---
    const items: Item[] = KINDS.map((_, kind) => {
      const o = ingredient(kit, kind), cloud = hopCloud(kit, '#fffaf0'), at = slot(kind, new Vector3())
      cloud.scale.setScalar(0.52)
      a.root.add(o, cloud)
      return { kind, o, cloud, slot: kind, at, busy: false, zoom: 1 }
    })
    const hearts = Array.from({ length: 8 }, () => kit.heart(0.3, '#f0668d', { ...A, face: false, string: false }))
    hearts.forEach((h) => (h.visible = false))
    a.root.add(...hearts)

    // --- rules ---
    let recipe: number[] = [], minis: { o: Group; tick: Object3D }[] = [], step = 0, landed = 0, made = 0, mistakes = 0
    let locked = true, over = false, level = 0, wobble = 0, squeeze = 0, idle = 0, fogAt = Infinity, clearUntil = 0, foggy = 0, moodTill = 0
    const show = () => a.score(`🧴 ${made}/3`)
    const mood = (m: Mood, sec: number) => {
      venus.face.setMood(m)
      moodTill = a.time + sec
    }
    const shuffle = <T>(x: T[]) => {
      for (let i = x.length - 1; i > 0; i--) {
        const j = Math.floor(a.rng() * (i + 1))
        ;[x[i], x[j]] = [x[j], x[i]]
      }
      return x
    }
    const newRecipe = () => {
      const n = 3 + made, last = made === 2
      recipe = shuffle([0, 1, 2, 3, 4]).slice(0, last ? n - 1 : n)
      if (last) recipe.push(SOCK)
      else if (made === 1) recipe[Math.floor(a.rng() * (n - 1))] = SOCK
      step = landed = 0
      idle = 0
      for (const m of minis) disposeTree(m.o)
      minis = recipe.map((kind, i) => {
        const g = kit.group(ingredient(kit, kind))
        g.children[0].scale.setScalar(0.66)
        const tick = kit.sticker(0.8, 0.8, (c, S) => {
          c.lineCap = c.lineJoin = 'round'
          for (const [col, w] of [['#ffffff', 26], ['#4d9a2a', 15]] as const) {
            c.strokeStyle = col
            c.lineWidth = w
            c.beginPath()
            c.moveTo(S * 0.18, S * 0.55)
            c.lineTo(S * 0.42, S * 0.8)
            c.lineTo(S * 0.84, S * 0.2)
            c.stroke()
          }
        })
        tick.position.set(0.22, -0.3, 0.62)
        tick.visible = false
        g.add(tick)
        g.position.x = (i - (recipe.length - 1) / 2) * 1.15
        list.add(g)
        return { o: g, tick }
      })
      audio.play('sparkle')
      void a.tween(0.45, (k) => minis.forEach((m, i) => m.o.scale.setScalar(Math.max(0.01, clamp(k * 1.6 - i * 0.12)))), ease.linear)
      if (made === 1) {
        a.hint(TXT.swap)
        audio.play('whoosh')
        const order = [3, 0, 4, 1, 5, 2], from = items.map((it) => it.at.clone()), to = items.map((it) => slot((it.slot = order[it.slot]), new Vector3()))
        void a.tween(1.5, (k) => items.forEach((it, i) => {
          it.at.lerpVectors(from[i], to[i], k)
          it.at.y += Math.sin(k * Math.PI) * (i % 2 ? 0.9 : -0.35)
          it.at.z += Math.sin(k * Math.PI) * (i % 2 ? -0.8 : 0.8)
        })).then(() => {
          a.hint()
          locked = false
        })
      } else {
        locked = false
        a.hint()
        if (last) fogAt = a.time + 4
      }
    }
    const spray = () => {
      squeeze = 1
      audio.play('whoosh', 1.5)
      const from = mouth.clone().add(new Vector3(0, 0.8, 0.4))
      a.confetti(from, ['#f0668d', '#f7a3c5', C.magenta, C.gold], 40, 0.7)
      void a.tween(1.5, (k) => hearts.forEach((h, i) => {
        const x = i / 7 - 0.5
        h.visible = k < 1
        h.position.set(from.x + x * 9 * k, from.y + Math.sin(k * 2.4) * (1.9 - Math.abs(x) * 1.5) - k * k * 1.5, 1.2 + k * 1.5)
        h.scale.setScalar(0.4 + Math.sin(k * Math.PI) * 1.1)
        h.rotation.set(0, k * 6 + i, x)
      }), ease.out)
    }
    const party = (sec: number) => {
      mood('joy', sec)
      face.setMood('joy')
      girl.pose = 'cheer'
      a.after(sec, () => {
        girl.pose = 'auto'
        face.setMood('happy')
      })
    }
    const complete = () => {
      locked = true
      made++
      show()
      fogAt = Infinity
      a.hint()
      if (made < 3) {
        audio.play('magic')
        spray()
        party(1.4)
        a.hint(TXT.ooh[made - 1])
        a.after(1.5, () => {
          const from = level
          void a.tween(0.4, (k) => (level = from * (1 - k)))
          newRecipe()
        })
        return
      }
      over = true
      a.countdown(undefined)
      const stars = mistakes <= 1 ? 3 : 2
      mood('wow', 0.9)
      audio.play('squeak')
      a.after(0.8, () => {
        audio.play('sneeze')
        a.shake(0.5)
        a.puff(venus.object.position.clone().add(new Vector3(-0.6, -0.3, 1.6)), '#fbd3e2', 26, 0.4)
        mood('sneeze', 0.6)
      })
      a.after(1.5, () => {
        audio.play('magic')
        spray()
        party(3)
        a.toast(TXT.sock)
      })
      a.after(3.6, () => a.finish(stars))
    }
    const fly = (it: Item, good: boolean, place: number) => {
      it.busy = true
      idle = 0
      const from = it.o.position.clone(), top = new Vector3()
      audio.play('whoosh', good ? 1.3 : 0.9)
      const arc = (k: number) => {
        top.lerpVectors(from, mouth, k)
        top.y += Math.sin(k * Math.PI) * 1.9
        it.o.position.copy(top)
        it.o.rotation.z = -k * 6.283
        it.o.scale.setScalar(lerp(1, 0.55, k))
      }
      void a.tween(0.45, arc, ease.linear).then(() => {
        if (good) {
          it.o.visible = false
          landed++
          wobble = 0.5
          audio.play('pop', 1 + landed * 0.12)
          audio.play('splash', 1.3)
          a.puff(mouth.clone().add(new Vector3(0, 0.5, 0.3)), KINDS[it.kind].color, 12)
          minis[place].tick.visible = true
          ;(liquid.material as unknown as { setColor(c: string): void }).setColor(KINDS[it.kind].color)
          const l0 = level, l1 = landed / recipe.length
          void a.tween(0.35, (k) => (level = lerp(l0, l1, k)))
          a.after(0.5, () => {
            it.o.position.copy(it.at)
            it.o.rotation.z = 0
            it.o.visible = true
            void a.tween(0.3, (k) => it.o.scale.setScalar(Math.max(0.01, k)), ease.back).then(() => (it.busy = false))
          })
          if (landed === recipe.length && !over) a.after(0.35, complete)
        } else {
          wobble = 1
          audio.play('burp')
          face.setMood('dizzy')
          mood('dizzy', 1)
          a.after(0.9, () => face.setMood('happy'))
          a.puff(mouth.clone().add(new Vector3(0, 0.6, 0.3)), '#8fbf4d', 20, 0.36)
          void a.tween(0.5, (k) => arc(1 - k), ease.linear).then(() => {
            audio.play('boing')
            it.o.rotation.z = 0
            it.busy = false
          })
        }
      })
    }

    const v = new Vector3()
    const under = () => {
      let best: Item | undefined, bd = 0.2
      const { x, y } = a.input.pointer
      for (const it of items) {
        v.copy(it.at)
        v.y += 0.35
        v.project(a.camera)
        const d = Math.hypot((v.x - x) * a.camera.aspect * 0.8, v.y - y)
        if (d < bd) {
          bd = d
          best = it
        }
      }
      return best
    }
    const fit = () => {
      // Step back on narrow screens so all six ingredients stay visible.
      const far = Math.max(1, 1.5 / a.camera.aspect)
      a.camera.position.set(0, 1.4 + 2.6 * far, 1 + 11.6 * far)
      a.camera.lookAt(0, 1.2, 0)
    }
    fit()
    show()
    a.countdown(60, () => {
      if (over) return
      over = true
      a.finish(made >= 2 ? 2 : 1)
    })
    items.forEach((it) => it.o.position.copy(it.at))
    newRecipe()
    let seenTouch = false
    // Without a pointer: left and right choose an ingredient, by its place in the row.
    let cur = 2, byKeys = a.input.device === 'pad', armed = false, repeat = 0, mx = a.input.pointer.x, my = a.input.pointer.y
    const mark = kit.cone(0.32, 0.55, C.magenta, A)
    mark.rotation.x = Math.PI
    a.root.add(mark)
    const wipe = () => {
      clearUntil = a.time + 1.8
      audio.play('squeak')
    }
    const choose = (it?: Item) => {
      if (!it || it.busy) return
      if (it.kind === recipe[step]) fly(it, true, step++)
      else {
        mistakes++
        fly(it, false, 0)
      }
    }
    return {
      update(dt) {
        fit()
        idle += dt
        face.update(dt)
        venus.face.update(dt)
        venus.object.position.y = 1.9 + Math.sin(a.time * 1.6) * 0.12
        venus.object.rotation.z = Math.sin(a.time * 1.1) * 0.06
        if (moodTill && a.time > moodTill) {
          moodTill = 0
          venus.face.setMood('happy')
        }
        wobble = Math.max(0, wobble - dt * 1.3)
        bottle.rotation.z = Math.sin(a.time * 34) * wobble * 0.09
        squeeze = Math.max(0, squeeze - dt * 1.4)
        pump.scale.set(1 + squeeze * 0.2, 1 - Math.abs(Math.sin(squeeze * 9)) * 0.45, 1)
        const h = Math.max(0.02, level * (H - 0.62))
        liquid.visible = level > 0.02
        liquid.scale.y = h
        liquid.position.y = 0.17 + h / 2

        seenTouch ||= a.input.touch
        const { axis, pointer } = a.input
        if (pointer.pressed || Math.abs(pointer.x - mx) + Math.abs(pointer.y - my) > 0.002) {
          mx = pointer.x
          my = pointer.y
          byKeys = false
        }
        repeat -= dt
        if (Math.abs(axis.x) < 0.35) armed = true
        else if (Math.abs(axis.x) > 0.5 && (armed || repeat <= 0)) {
          repeat = armed ? 0.4 : 0.2
          armed = false
          if (byKeys) cur = clamp(cur + Math.sign(axis.x), 0, 5)
          byKeys = true
          audio.play('click')
        }
        const chosen = byKeys ? items.find((it) => it.slot === cur) : undefined
        mark.visible = !!chosen && !locked && !over
        if (chosen) mark.position.set(chosen.at.x, chosen.at.y + 1.75 + Math.abs(Math.sin(a.time * 5)) * 0.15, chosen.at.z)
        const hot = locked || over ? undefined : chosen ?? (!byKeys && (!seenTouch || pointer.down) ? under() : undefined)
        for (const it of items) {
          it.cloud.position.copy(it.at)
          it.cloud.position.y += Math.sin(a.time * 2 + it.kind) * 0.05 - 0.62
          const help = idle > 7 && !locked && it.kind === recipe[step]
          it.zoom = lerp(it.zoom, it === hot ? 1.18 : help ? 1.12 + Math.sin(a.time * 9) * 0.1 : 1, damp(14, dt))
          if (it.busy) continue
          it.o.position.copy(it.at)
          it.o.position.y += Math.sin(a.time * 2 + it.kind) * 0.05
          it.o.scale.setScalar(it.zoom)
          it.o.rotation.z = help ? Math.sin(a.time * 11) * 0.14 : 0
        }
        minis.forEach((m, i) => {
          const next = i === step && !locked
          m.o.position.y = next ? Math.abs(Math.sin(a.time * 5)) * 0.22 - 0.06 : 0
          if (!locked) m.o.scale.setScalar(next ? 1.1 : i < step ? 0.82 : 0.95)
        })
        const steamy = a.time > fogAt && a.time > clearUntil
        if (steamy && !foggy) {
          audio.play('slide', 0.7)
          a.hint(a.input.device === 'pad' ? TXT.steamPad : TXT.steam)
        }
        foggy = clamp(foggy + (steamy ? dt * 2 : -dt * 5))
        fog.visible = foggy > 0
        fog.scale.set(foggy, foggy, 0.45 * foggy)

        if (locked || over) return
        if (pointer.pressed) {
          if (foggy > 0 && a.pick<Object3D>([board])) wipe()
          else choose(under())
        } else if (a.input.pressed('use') && foggy > 0) wipe()
        else if (a.input.pressed('go')) {
          if (byKeys) choose(chosen)
          else byKeys = true
        }
      },
    }
  },
}
