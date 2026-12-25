import { Object3D, Vector3 } from 'three'
import { clamp, damp } from '../../core/math'
import type { Surface, WorldDef } from '../../game/api'
import { type Speaker, GIRL } from '../../game/ui'
import { dig } from './dig'
import { hide, HIDE_ZONE, type SpotKind, SPOTS } from './hide'
import { C, crowd, fuse, Martian, melt, Sign, teapot, WELCOME } from './models'

const MARS: Speaker = { name: { en: 'Mars', bg: 'Марс' }, color: C.coral, face: { lashes: true, cheeks: '#ff6f91' }, voice: 210 }
const BIBO: Speaker = { name: { en: 'Bibo the rover', bg: 'Марсоходът Бибо' }, color: C.peach, face: { eyes: 'big' }, voice: 500 }
const ZUZU: Speaker = { name: { en: 'Granny Zuzu', bg: 'Баба Зузу' }, color: C.green, face: { eyes: 'dot', cheeks: '#ff8fae' }, voice: 430 }
const TILDA: [number, number] = [-45, 150], TABLE: [number, number] = [38, 28], CRATER: [number, number] = [-34, 52]
const A = { always: true } as const

function zigzag(from: number): [number, number][] {
  return [[-22, 0], [-14, 6], [-24, 12], [-14, 18], [-22, 24]].map(([lat, lon]) => [lat, lon + from])
}

/** Invisible stand-ins: `crowd` turns them into one draw call. */
function spots(w: Surface, list: [number, number][], heading = 0) {
  return list.map(([lat, lon]) => {
    const o = w.place(new Object3D(), lat, lon, { heading })
    o.removeFromParent()
    return o
  })
}
/** Moves a stand-in sideways/forward/up in its own frame. */
const nudge = (o: Object3D, x: number, y: number, z: number, scale = 1, turn = 0) => {
  const d = new Object3D()
  d.position.set(x, y, z).multiplyScalar(o.scale.x).applyQuaternion(o.quaternion).add(o.position)
  d.quaternion.copy(o.quaternion)
  d.rotateY(turn)
  d.scale.setScalar(o.scale.x * scale)
  return d
}

function scenery(w: Surface) {
  const { kit, rng } = w
  const tall: [number, number, number][] = [HIDE_ZONE, [...TILDA, 22], [...TABLE, 14], [42, 45, 14], [0, -55, 10], [...CRATER, 12], [-22, 0, 24], [45, -22, 9]]

  // zigzag mountains
  const homes = w.scatter(8, () => new Object3D(), { avoid: tall, solid: 1.5 })
  homes.forEach((o) => o.removeFromParent())
  const peaks = homes.flatMap((o) => [nudge(o, 0, -0.15, 0, 1.15 + rng() * 0.3), nudge(o, 1.05, -0.15, 0.25, 0.7 + rng() * 0.25, 1), nudge(o, -1, -0.15, -0.1, 0.8 + rng() * 0.25, 2)])
  w.root.add(crowd(kit, kit.cone(0.95, 2.1, C.brown, { sides: 5 }).geometry, C.brown, peaks))
  w.root.add(crowd(kit, kit.cone(0.36, 0.76, C.pink, { sides: 5 }).geometry.translate(0, 1.4, 0), C.pink, peaks))

  // pebbles
  const stones = w.scatter(44, () => new Object3D(), { avoid: [[...TILDA, 12], [...TABLE, 8]], minScale: 0.5, maxScale: 1.5 })
  stones.forEach((o) => o.removeFromParent())
  w.root.add(crowd(kit, kit.rock(0.42, '#fff').geometry, '#ffffff', stones, {}, (i) => [C.peach, C.deep, C.brown][i % 3]))

  // antenna bushes: three stalks each, swaying
  const bushes = w.scatter(14, () => new Object3D(), { avoid: tall })
  bushes.forEach((o) => o.removeFromParent())
  const stalks: [number, number, number][] = [[0, 1.35, 0], [0.42, 0.95, 0.1], [-0.36, 0.8, 0.2]]
  w.root.add(crowd(kit, melt(...stalks.map(([x, y, z]) => kit.tube([[x * 0.3, 0, z * 0.3], [x * 0.5, y * 0.5, z * 0.5], [x, y, z]], 0.04, C.green))), '#8a5a7a', bushes, { sway: 0.06 }))
  w.root.add(crowd(kit, melt(...stalks.map(([x, y, z]) => kit.at(kit.ball(0.17, C.yellow), x, y, z))), '#ffffff', bushes, { sway: 0.06 }, (i) => (i % 2 ? C.yellow : C.magenta)))
}

/** The craters, giant cups and rock circles the little Martians hide in. */
function hidingPlaces(w: Surface) {
  const { kit } = w
  const of = (kind: SpotKind) => spots(w, SPOTS.filter((s) => s[2] === kind).map(([a, b]) => [a, b]))
  const cups = of('cup'), craters = of('crater'), rocks = of('rocks')
  const cup = [kit.lathe([[0, 0.05], [0.5, 0.05], [0.78, 0.95], [0.66, 0.95], [0.4, 0.2], [0, 0.2]], C.pink), kit.at(kit.ring(0.24, 0.08, C.pink), 0.86, 0.52, 0)]
  w.root.add(crowd(kit, melt(...cup), '#ffffff', cups, { doubleSide: true }, (i) => ['#8fd0ea', C.pink, C.yellow, '#c9a2dd'][i % 4]))
  const rim = kit.at(kit.ring(0.86, 0.3, C.brown), 0, 0.02, 0, Math.PI / 2)
  rim.scale.z = 0.95
  w.root.add(crowd(kit, melt(rim), C.brown, craters), crowd(kit, kit.cyl(0.8, 0.8, 0.06, C.deep).geometry, '#a8453f', craters))
  const ring = rocks.flatMap((o, k) => [0, 1, 2, 3].map((i) => {
    const q = (i / 4) * Math.PI * 2 + k
    return nudge(o, Math.cos(q) * 0.82, 0.15, Math.sin(q) * 0.82, 0.85 + ((i * 7 + k) % 4) * 0.13, i * 2 + k)
  }))
  w.root.add(crowd(kit, kit.rock(0.62, '#fff', { seed: 4 }).geometry, '#ffffff', ring, {}, (i) => (i % 2 ? C.deep : C.peach)))
  for (const o of [...cups, ...craters, ...rocks]) w.solid(o.position, 0.75, 0.9)
}

function tilda(w: Surface) {
  const { kit } = w
  const face = kit.face(1.75, 'sleepy', { lashes: true, cheeks: '#ff8fae' }, 1.42)
  face.position.y = 1.62
  const puffs = [[0, 3.55, 0, 0.5], [0.5, 3.95, 0.1, 0.42], [-0.15, 4.35, -0.1, 0.32]].map(([x, y, z, r]) => kit.at(kit.ball(r, '#ffe3ea', { lumpy: 0.25 }), x, y, z))
  const o = kit.group(
    kit.lathe([[2.8, -0.2], [1.95, 0.45], [1.42, 1.2], [1.3, 2.1], [1.05, 3.1], [0.7, 3.1], [0.55, 2.7], [0, 2.6]], C.brown),
    kit.at(kit.ring(0.9, 0.26, C.deep), 0, 3.12, 0, Math.PI / 2), face, ...puffs,
  )
  w.place(o, ...TILDA, { heading: -90 })
  w.solid(o.position, 1.75, 2.9)
  w.onUpdate((dt, t) => {
    puffs.forEach((p, i) => p.scale.setScalar(1 + Math.sin(t * 1.7 + i) * 0.12))
    face.update(dt)
  })

  // her cotton puff: a trampoline up to the treasure
  const pad = kit.group(...[[0, 0.1, 0, 0.75], [0.62, 0.02, 0.15, 0.5], [-0.6, 0.02, 0.1, 0.52], [0.1, 0.02, 0.62, 0.48], [-0.05, 0.02, -0.6, 0.5]].map(([x, y, z, r]) => {
    const b = kit.at(kit.ball(r, '#ff9fc4', { id: 0.37 }), x, y, z)
    b.scale.y = 0.62
    return b
  }))
  w.place(pad, TILDA[0], TILDA[1] - 21)
  let squash = 0
  w.onUpdate((dt, t) => {
    squash = Math.max(0, squash - dt * 1.6)
    pad.scale.set(1 + squash * 0.3, 1 - squash * 0.6 * Math.cos(t * 26), 1 + squash * 0.3)
    if (!w.player.onGround || w.player.position.distanceTo(pad.position) > 1.05) return
    squash = 1
    w.player.launch(14)
    w.audio.play('boing')
    w.puff(pad.position, '#ff9fc4', 10)
    face.setMood('wow')
    w.after(1.6, () => face.setMood('sleepy'))
  })
}

function teaTable(w: Surface) {
  const { kit } = w
  const pot = kit.at(teapot(kit), 0, 0.72, 0), around = Array.from({ length: 6 }, (_, i) => {
    const q = (i / 6) * Math.PI * 2
    return kit.at(new Object3D(), Math.cos(q) * 0.92, 0.72, Math.sin(q) * 0.92, 0, i)
  })
  const cup = melt(kit.lathe([[0, 0], [0.1, 0], [0.17, 0.2], [0.13, 0.2], [0.08, 0.04], [0, 0.04]], '#fff'), kit.at(kit.ring(0.06, 0.02, '#fff'), 0.18, 0.11, 0))
  const table = kit.group(
    kit.cyl(0.22, 0.42, 0.62, C.brown), kit.at(kit.cyl(1.25, 1.2, 0.12, '#f9e3c0'), 0, 0.6, 0), pot,
    crowd(kit, cup, '#ffffff', around, { doubleSide: true }, (i) => [C.yellow, '#f58fb0', '#8fd0ea'][i % 3]),
    kit.at(new Sign(kit, WELCOME, 0.95, 0.5, true), -1.6, 0, -0.5, 0, 0.3, 0),
  )
  w.place(table, ...TABLE, { heading: 325, solid: 1.15 })
  w.interact(table, 2.6, { en: 'Taste the sand tea', bg: 'Опитай пясъчния чай' }, () => {
    w.audio.noise({ f: 2400, dur: 0.18, gain: 0.2 })
    w.audio.noise({ f: 2000, dur: 0.18, gain: 0.2, delay: 0.3 })
    w.after(0.8, () => w.audio.play('burp', 1.5))
    w.puff(pot.getWorldPosition(new Vector3()).addScaledVector(w.player.up, 0.9), '#f6c48f', 14)
    w.toast({ en: 'Crunch, crunch… Burp! Tastes like beach.', bg: 'Хрус, хрус… Хлъц! Има вкус на плаж.' })
    void w.tween(0.7, (k) => (pot.rotation.z = Math.sin(k * Math.PI * 4) * 0.25 * (1 - k))).then(() => (pot.rotation.z = 0))
  })
}

function bibo(w: Surface) {
  const { kit } = w
  const wheels = [-1, 1].flatMap((s) => [-0.62, 0, 0.62].map((z) => kit.at(kit.cyl(0.24, 0.24, 0.2, '#2a2730'), s * 0.62 + 0.1, 0.24, z, 0, 0, Math.PI / 2)))
  const hubs = [-1, 1].flatMap((s) => [-0.62, 0, 0.62].map((z) => kit.at(kit.cyl(0.1, 0.1, 0.26, C.yellow), s * 0.62 + 0.13, 0.24, z, 0, 0, Math.PI / 2)))
  const face = kit.at(kit.face(0.98, 'happy', { eyes: 'big', cheeks: '#ff6f91' }), 0, 0.02, 0.3)
  const nose = kit.at(kit.ball(0.09, '#f0533a', A), 0, -0.08, 0.36)
  const head = kit.at(kit.group(kit.box(1.02, 0.66, 0.56, '#fff3e6', { ...A, lumpy: 0.06 }), face, nose, kit.at(kit.cyl(0.025, 0.025, 0.4, '#8d8b95', A), 0.32, 0.3, 0), kit.at(kit.ball(0.1, C.magenta, A), 0.32, 0.74, 0)), 0, 1.72, 0.2)
  const body = kit.group(
    fuse(kit, '#2a2730', { ...A, press: 0.25 }, ...wheels), fuse(kit, C.yellow, A, ...hubs),
    kit.at(kit.box(1.06, 0.56, 1.5, C.peach, { ...A, lumpy: 0.05 }), 0, 0.66, 0), kit.at(kit.cyl(0.07, 0.09, 0.6, '#8d8b95', A), 0, 0.9, 0.2),
    kit.at(kit.box(1.5, 0.06, 0.62, '#3f94d6', A), 0, 1.06, -0.5, 0.25, 0, 0), kit.at(kit.heartling(0.36, '#f58fb0'), 0, 0.66, 0.79), head,
  )
  const gem = w.gem(1, 43.5, 56, { hidden: true, hint: { en: 'Something is tickling Bibo’s nose…', bg: 'Нещо гъделичка Бибо по носа…' } })
  let met = gem.found
  w.npc({
    object: body, face, at: [42, 45], heading: 310, speaker: BIBO, solid: 0.95,
    lines: () => {
      if (met) return [{ who: BIBO, mood: 'joy', text: { en: 'Visitor number one again! My best number.', bg: 'Пак посетител номер едно! Любимото ми число.' } }]
      met = true
      return (async () => {
        await w.say({ who: BIBO, mood: 'joy', text: { en: 'Beep! Visitor number… ONE! I practised this for 1000 years.', bg: 'Бип! Посетител номер… ЕДНО! Упражнявам се от 1000 години.' } })
        w.audio.play('sneeze')
        void w.tween(0.9, (k) => (head.rotation.x = k < 0.5 ? -k * 1.3 : Math.sin((k - 0.5) * Math.PI * 2) * 0.7)).then(() => (head.rotation.x = 0))
        w.after(0.45, () => {
          w.shake(0.4)
          gem.reveal()
        })
        await w.say({ who: BIBO, mood: 'wow', text: { en: 'A-beep-CHOO! Oh, a crystal was stuck in my nose. Keep it!', bg: 'Бип-ап-ЧИХ! О, в носа ми се беше заклещил кристал. Вземи го!' } })
      })()
    },
  })
}

function zuzu(w: Surface) {
  const { kit } = w
  const granny = new Martian(kit)
  const shawl = kit.lathe([[0.5, 0.18], [0.47, 0.3], [0.4, 0.42], [0.33, 0.5]], C.magenta, A)
  const glasses = fuse(kit, '#2a2730', A, ...[-1, 1].map((s) => kit.at(kit.ring(0.1, 0.014, '#000'), s * 0.13, 0.565, 0.36, 0, s * 0.3, 0)))
  const sock = kit.group(...[C.yellow, '#fff3e6', C.magenta, '#fff3e6', C.yellow, '#fff3e6'].map((c, i) => kit.at(kit.cyl(0.1, 0.1, 0.09, c, A), 0, -0.09 * i, 0)))
  const needles = fuse(kit, '#8d8b95', A, ...[-1, 1].map((s) => kit.at(kit.cyl(0.014, 0.014, 0.5, '#888'), s * 0.12, -0.05, 0, 0, 0, s * 0.7)))
  const knit = kit.at(kit.group(sock, needles), 0, 0.33, 0.52)
  granny.add(shawl, glasses, knit)
  granny.scale.setScalar(1.55)
  const again: [string, string][] = [
    ['Two antennae, two socks. Cold antennae make grumpy Martians.', 'Две антенки, два чорапа. Измръзнат ли антенките, марсианчето мрънка.'],
    ['My grandchildren hide so well, I once lost one for lunch and dinner.', 'Внуците ми се крият толкова добре, че един пропусна и обяда, и вечерята.'],
  ]
  w.npc({ object: granny, face: granny.face, at: [0, -55], heading: 60, speaker: ZUZU, solid: 0.75, lines: again.map(([en, bg]) => ({ who: ZUZU, text: { en, bg } })) })
  w.onUpdate((_dt, t) => (knit.rotation.z = Math.sin(t * 9) * 0.12))
}

/** Shy little Martians: two antennae that duck when she comes near. Once she has played with them, they come out and dance. */
function peekers(w: Surface) {
  const kids = ([[58, -48], [33, 2], [68, 95]] as const).map(([lat, lon], i) => ({ o: w.place(new Martian(w.kit), lat, lon, { heading: 180 }), at: w.point(lat, lon), h: -0.94, i }))
  w.onUpdate((dt, t) => {
    const friends = w.isDone('hide')
    for (const m of kids) {
      const near = m.at.distanceTo(w.player.position) < 4.5
      m.h += ((friends ? Math.max(0, Math.sin(t * 5 + m.i)) * 0.3 : near ? -1.75 : -0.94) - m.h) * damp(near || friends ? 9 : 2, dt)
      w.stand(m.o, m.at, { h: m.h, face: w.player.position })
      m.o.rotateZ(Math.sin(t * 1.7 + m.i * 2) * 0.08)
      m.o.visible = m.h > -1.65
      m.o.face.update(dt)
    }
  })
}

const world: WorldDef = {
  id: 'mars',
  radius: 16,
  paint(p) {
    p.fill(C.coral)
    p.blob({ color: C.deep, lat: -30, lon: 42, r: 20 })
    p.blob({ color: C.deep, lat: 40, lon: 120, r: 18 })
    p.blob({ color: C.deep, lat: -10, lon: -140, r: 25 })
    p.blob({ color: C.peach, lat: 30, lon: -70, r: 20 })
    p.blob({ color: C.peach, lat: -50, lon: -60, r: 16 })
    p.blob({ color: C.peach, lat: 5, lon: 100, r: 14 })
    p.blob({ color: C.brown, lat: CRATER[0], lon: CRATER[1], r: 9 })
    p.blob({ color: '#a8453f', lat: CRATER[0], lon: CRATER[1], r: 6, wobble: 0.2 })
    p.blob({ color: C.brown, lat: 55, lon: -120, r: 8 })
    p.blob({ color: C.brown, lat: -5, lon: 165, r: 7 })
    p.blob({ color: C.pink, lat: 90, lon: 0, r: 20 })
    p.blob({ color: C.pink, lat: -90, lon: 0, r: 14 })
    p.path({ color: C.brown, points: zigzag(-34), width: 2 })
    p.path({ color: C.brown, points: zigzag(10), width: 2 })
  },
  sky: { paper: '#fdf0ea', scribble: '#f2b3a6', amount: 0.45 },
  face: { eyes: 'big', lashes: true, cheeks: '#ff6f91', at: [10, 0], width: 58 },
  speaker: MARS,
  spaceExtras(kit, r) {
    const moon = (size: number, mood: 'happy' | 'silly', seed: number) => {
      const f = kit.face(size * 1.5, mood, { eyes: 'dot' }, size * 1.16)
      return kit.group(kit.rock(size, C.brown, { seed, lumpy: 0.5 }), f)
    }
    const a = moon(r * 0.15, 'happy', 2), b = moon(r * 0.11, 'silly', 5), object = kit.group(a, b)
    return {
      object,
      update(_dt, t) {
        const p = t * 0.35, q = -t * 0.55 + 2
        a.position.set(Math.sin(p) * r * 1.42, Math.sin(p * 2) * r * 0.16 + r * 0.42, Math.cos(p) * r * 1.42)
        b.position.set(Math.sin(q) * r * 1.62, Math.cos(q) * r * 0.5, Math.cos(q) * r * 1.5)
        a.rotation.set(0, Math.sin(p) * 0.4, Math.sin(t) * 0.25)
        b.rotation.set(0, Math.sin(q) * 0.4, Math.cos(t * 1.3) * 0.3)
      },
    }
  },
  tune: { bpm: 92, root: 57, scale: 'dorian', lead: 'pluck', drums: 'soft', melody: '0 . 2 . 4 - . . 5 . 4 . 2 - . . 0 . 2 . 4 . 7 . 6 4 2 . 0 - . .', bass: '0 3 4 0' },
  land: [55, 0],
  treat: {
    name: { en: 'space strawberry', bg: 'космическа ягода' },
    build(k) {
      const berry = k.lathe([[0, -0.4], [0.12, -0.33], [0.28, -0.05], [0.31, 0.12], [0.22, 0.26], [0, 0.29]], '#ee4467', { ...A, doubleSide: false })
      const seeds = fuse(k, C.yellow, A, ...Array.from({ length: 9 }, (_, i) => {
        const q = i * 2.4, y = 0.12 - (i % 3) * 0.14, r = 0.3 - (i % 3) * 0.055
        return k.at(k.ball(0.035, C.yellow), Math.sin(q) * r, y, Math.cos(q) * r)
      }))
      return k.group(berry, seeds, k.at(k.star(0.27, '#6fae3a', { ...A, depth: 0.06 }), 0, 0.3, 0, Math.PI / 2))
    },
  },
  gem: { name: { en: 'Blush Crystal', bg: 'Срамежлив кристал' }, color: '#ff6fa5' },
  arrival: [
    { who: MARS, mood: 'sad', text: { en: 'Oh! A visitor?! Wait… I’m all grey. And my heart flew away. Don’t look!', bg: 'Ох! Гост?! Чакай… целият съм сив! И сърцето ми отлетя. Не гледай!' } },
    { who: GIRL, text: { en: 'I like you grey too. But I’ll find your heart!', bg: 'И сив си ми симпатичен. Но ще намеря сърцето ти!' } },
  ],
  restored: [
    { who: MARS, mood: 'joy', text: { en: 'My heart is back! I’m pink! Or am I just blushing?', bg: 'Сърцето ми се върна! Пак съм розов! Или просто се изчервих?' } },
    { who: MARS, mood: 'happy', text: { en: 'Stay for sand tea, {name}! It’s crunchy.', bg: 'Остани на пясъчен чай, {name}! Само малко скърца между зъбите.' } },
  ],
  chatter: {
    before: [
      { en: 'I tidied up. The sand is all in order.', bg: 'Подредих. Всяка песъчинка си е на мястото.' },
      { en: 'You can stand on me. If you want. No pressure.', bg: 'Можеш да стъпиш върху мен. Ако искаш. Не настоявам.' },
      { en: 'Nobody visits. I even made six cups of tea.', bg: 'Никой не ми идва на гости. А направих цели шест чаши чай.' },
    ],
    after: [
      { en: 'A guest! A real one! Do I look all right?', bg: 'Гостенка! Истинска! Добре ли изглеждам?' },
      { en: 'I have the tallest volcano of all the planets. Don’t tell it, it gets shy.', bg: 'Моят вулкан е най-високият от всички планети. Само не му казвай, че ще се засрами.' },
      { en: 'Come tomorrow. And the day after. And Tuesday.', bg: 'Ела утре. И вдругиден. И във вторник.' },
    ],
  },
  activities: [dig, hide],
  build(w) {
    scenery(w)
    hidingPlaces(w)
    tilda(w)
    teaTable(w)
    bibo(w)
    zuzu(w)
    peekers(w)
    const { kit } = w

    // a heap of sand with a spade marks the sandbox
    const spade = kit.at(kit.group(kit.cyl(0.05, 0.05, 1.3, C.yellow), kit.at(kit.box(0.5, 0.09, 0.09, C.yellow), 0, 1.3, 0)), 0.1, 0.6, 0, 0.1, 0, -0.3)
    const heap = kit.at(kit.ball(1.1, '#f6c48f', { lumpy: 0.2 }), 0, 0, 0)
    heap.scale.y = 0.75
    w.place(kit.group(heap, spade), 30, 74, { solid: 1.05 })

    // the WELCOME sign gets a place of honour once she has dug it up
    const sign = w.place(new Sign(kit, WELCOME, 2.3, 0.7), 44, -20, { heading: 20 })
    let up = w.isDone('dig') ? 1 : 0
    if (up) w.solid(sign.position, 0.5)
    w.onUpdate((dt) => {
      if (up < 1 && w.isDone('dig')) up = clamp(up + dt)
      sign.visible = up > 0
      sign.scale.setScalar(Math.max(0.01, up))
      sign.refresh()
    })

    w.gem(0, ...CRATER, { hint: { en: 'A crater is keeping something pink.', bg: 'Един кратер пази нещо розово.' } })
    w.gem(2, ...TILDA, { h: 4.1, hint: { en: 'Look up, above Tall Tilda! Bounce on her cotton puff!', bg: 'Погледни нагоре, над Високата Тилда! Скочи на пухчето ѝ!' } })
    // a real rim for the southern crater
    const rim = kit.at(kit.ring(1.75, 0.3, C.brown), 0, 0, 0, Math.PI / 2)
    rim.scale.z = 0.6
    w.place(kit.group(rim), ...CRATER)
  },
}
export default world
