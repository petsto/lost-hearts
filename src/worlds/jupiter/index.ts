import { SphereGeometry, TorusGeometry } from 'three'
import { ballShape } from '../../art/shape'
import { smooth } from '../../core/math'
import type { Surface, WorldDef } from '../../game/api'
import { GIRL, type Speaker } from '../../game/ui'
import { META } from '../meta'
import { burps } from './burps'
import { geysersOf, relief, RING } from './geysers'
import { bean, beanGeo, C, freeSpots, moon, parts, sock } from './props'
import { socks } from './socks'

const JUPITER: Speaker = { name: META.jupiter.name, color: C.orange, face: { lashes: true }, voice: 150 }
const BUCKLE: Speaker = { name: { en: 'The Buckle', bg: 'Токата' }, color: '#ffd21f', face: { eyes: 'dot' }, voice: 260 }
const WHIRLY: Speaker = { name: { en: 'Whirly', bg: 'Фучко' }, color: C.red, face: { eyes: 'dot' }, voice: 540 }

/** The belt is worn a little crooked: its middle, in degrees of latitude. */
const beltAt = (lon: number) => 12.5 + 7 * Math.sin((lon * Math.PI) / 180)
const SPOT: [number, number] = [-18, 178]

const world: WorldDef = {
  id: 'jupiter',
  radius: 20,
  shape: () => ballShape(20, relief),
  paint(p) {
    p.fill(C.orange)
    p.blob({ color: C.light, lat: 66, lon: 120, r: 13, squash: 2.2, line: false })
    p.blob({ color: C.light, lat: 48, lon: -130, r: 12, squash: 2.5, line: false })
    p.blob({ color: C.light, lat: 42, lon: 130, r: 11, squash: 2.5, line: false })
    p.custom(C.yellow, (_d, lat, lon) => lat < beltAt(lon) - 6)
    p.blob({ color: C.pale, lat: -40, lon: 20, r: 11, squash: 2.5, line: false })
    p.blob({ color: C.pale, lat: -55, lon: 70, r: 12, squash: 2.5, line: false })
    p.blob({ color: C.pale, lat: -30, lon: -140, r: 12, squash: 2.5, line: false })
    p.blob({ color: C.pale, lat: -22, lon: -75, r: 10, squash: 2.6, line: false })
    p.custom(C.belt, (d, lat, lon) => Math.abs(lat - beltAt(lon)) < 6.2 + Math.sin(d.x * 23) * 0.35 + Math.sin(d.z * 31) * 0.35)
    // scribbles, as if the grey crayon went round and round
    const zig = (v: number) => Math.abs((((v % 1) + 1) % 1) - 0.5) * 4 - 1
    p.custom(C.dark, (_d, lat, lon) => {
      const u = lat - beltAt(lon)
      for (let k = 0; k < 3; k++) if (Math.abs(u - (k - 1) * 3.7 - zig(lon / [12, 9, 15][k]) * 1.3) < 0.42) return true
      return false
    }, false)
    p.blob({ color: C.red, lat: SPOT[0], lon: SPOT[1], r: 15, squash: 1.5 })
    p.blob({ color: C.cream, lat: SPOT[0], lon: SPOT[1], r: 9.5, squash: 1.4 })
    p.blob({ color: C.red, lat: SPOT[0], lon: SPOT[1], r: 4.5, squash: 1.3 })
  },
  sky: { paper: '#fdf7ea', scribble: '#f6c98a', amount: 0.45 },
  face: { at: [38, 0], width: 66, lashes: true, eyes: 'big' },
  speaker: JUPITER,
  spaceExtras(kit, r) {
    const orbits = [0, 1, 2, 3].map((i) => {
      const o = moon(kit, i, r * [0.11, 0.1, 0.13, 0.12][i]).object
      return { o, d: r * (1.35 + i * 0.13), v: 0.42 - i * 0.07, a: i * 1.9 + 0.6, tilt: [0.18, -0.12, 0.26, -0.2][i] }
    })
    return {
      object: kit.group(...orbits.map((m) => m.o)),
      update(_dt, t) {
        for (const m of orbits) {
          const a = m.a + t * m.v
          m.o.position.set(Math.sin(a) * m.d, Math.sin(a + 1) * m.tilt * m.d, Math.cos(a) * m.d)
          m.o.rotation.y = Math.sin(a) * 0.5
        }
      },
    }
  },
  tune: {
    bpm: 92, root: 48, scale: 'major', lead: 'buzzy', drums: 'march',
    melody: '0 . 0 . 4 - . . 5 4 2 . 0 - . . 0 . 0 . 4 - . . 5 7 4 . 2 0 - .', bass: '0 3 4 0',
  },
  land: [8, -55],
  treat: { name: { en: 'magic bean', bg: 'вълшебно бобче' }, build: (k) => bean(k, 0.3) },
  gem: { name: { en: 'Thunder Marble', bg: 'Гръмотевично топче' }, color: '#8f6ee8' },
  arrival: [
    { who: JUPITER, mood: 'sad', text: { en: 'Ho… ho… BUUURP. Pardon me. My heart flew off, and now my burps have no music!', bg: 'Хо… хо… УУУРП. Пардон! Сърцето ми отлетя и сега се оригвам без никаква мелодия!' } },
    { who: JUPITER, mood: 'sad', text: { en: 'One burp even blew all my socks away. My toes are freezing. All of them!', bg: 'От едно оригване ми изхвърчаха и чорапите. Пръстите на краката ми мръзнат. Всичките!' } },
    { who: GIRL, text: { en: 'Don’t worry, big guy. Socks first, then heart! Or both!', bg: 'Спокойно, великане. Първо чорапите, после сърцето! Или и двете!' } },
  ],
  restored: [
    { who: JUPITER, mood: 'joy', text: { en: 'My heart! BUUURP! Did you hear that? It was in tune!', bg: 'Сърцето ми! УУУРП! Чу ли? Нито една фалшива нота!' } },
    { who: JUPITER, mood: 'happy', text: { en: 'Thank you, {name}. I’d hug you, but I’d squash you. So: one gentle burp.', bg: 'Благодаря ти, {name}. Бих те гушнал, но ще те сплескам. Затова: едно нежно оригване.' } },
  ],
  chatter: {
    before: [
      { en: 'Don’t poke my belly. It’s full of storms.', bg: 'Не ме ръчкай по корема. Пълен е с бури.' },
      { en: 'I ate one bean. Fine. One million.', bg: 'Изядох едно бобче. Добре де, един милион.' },
      { en: 'All the other planets fit inside me. Not that I’ve tried!', bg: 'Всички други планети се побират в мен. Не че съм пробвал!' },
    ],
    after: [
      { en: 'Ho-ho! My belly is singing!', bg: 'Хо-хо! Коремът ми пее!' },
      { en: 'Do you like my belt? It’s very grey. Very fashionable.', bg: 'Харесва ли ти коланът ми? Много е сив. Много е модерен.' },
      { en: 'I have over ninety moons. I forget some of their names.', bg: 'Имам над деветдесет луни. На някои им забравям имената.' },
    ],
  },
  activities: [burps, socks],
  build(w) {
    geysersOf(w)
    scenery(w)
    characters(w)
  },
}

function scenery(w: Surface) {
  const { kit } = w
  const avoid: [number, number, number][] = [[...RING, 25], [18, 58, 9], [24, 70, 5], [-8, 160, 8], [...SPOT, 19], [-55, -60, 11], [-46, 150, 13], [-5, 0, 17], [6, -105, 6], [-20, -64, 9], [-17, -44, 7]]

  // burp bubbles stuck in the ground
  const ball = () => new SphereGeometry(1, 18, 12)
  const bub = freeSpots(w, 26, { avoid, solid: 0.9 })
  w.root.add(parts(kit, bub, ball(), '#ffffff', [
    { at: [0, 0.25, 0], s: 0.85, color: C.light }, { at: [0.95, 0.1, 0.25], s: 0.52, color: C.cream }, { at: [-0.3, 0.05, 0.95], s: 0.4, color: C.pale },
  ], { glow: '#ffffff' }))

  // soft swirls, like ice cream
  const swirl = [...freeSpots(w, 17, { avoid, solid: 1.05, minScale: 0.9, maxScale: 1.5 }), mark(w, -17, -44, 1.5)]
  const flat: [number, number, number] = [Math.PI / 2, 0, 0]
  w.root.add(parts(kit, swirl, new TorusGeometry(0.62, 0.4, 10, 24), '#ffffff', [
    { at: [0, 0.3, 0], rot: flat, s: 1.05, color: C.orange }, { at: [0.06, 0.88, 0], rot: flat, s: 0.76, color: C.cream },
    { at: [0, 1.32, 0.03], rot: flat, s: 0.5, color: C.red },
  ]))
  w.root.add(parts(kit, swirl, ball(), C.cream, [{ at: [0, 1.62, 0], s: [0.2, 0.3, 0.2] }]))
  w.solid(w.point(-17, -44), 1.5)

  // bean sprouts
  const sprouts = [...freeSpots(w, 20, { avoid, solid: 0.3, minScale: 0.9, maxScale: 1.5 }), mark(w, -20, -64, 2), mark(w, -49, -72, 1.3), mark(w, -62, -48, 1.1)]
  const stem = kit.tube([[0, 0, 0], [0.12, 0.6, 0], [-0.1, 1.2, 0.05], [0.12, 1.75, 0], [0.5, 1.85, 0], [0.55, 1.5, 0], [0.35, 1.45, 0]], 0.085, C.green, { taper: 0.4 })
  w.root.add(parts(kit, sprouts, stem.geometry, C.green, [{ at: [0, 0, 0] }], { sway: 0.03 }))
  w.root.add(parts(kit, sprouts, beanGeo(0.27), C.bean, [
    { at: [0.42, 0.72, 0.05], rot: [0, 0, 0.5] }, { at: [-0.4, 1.28, 0.1], rot: [0, 0, -0.6], s: 0.9 },
  ], { sway: 0.03 }))
  w.root.add(parts(kit, sprouts, ball(), C.green, [
    { at: [-0.32, 0.45, 0.05], s: [0.32, 0.09, 0.2], rot: [0, 0, -0.5] }, { at: [0.35, 1.2, 0], s: [0.3, 0.09, 0.2], rot: [0, 0, 0.5] },
  ], { sway: 0.03 }))

  // little storm clouds, always on the move
  const clouds = Array.from({ length: 7 }, (_, i) => ({ lat: [52, -12, 30, -48, -30, 62, -66][i], lon: i * 57 + 20, h: 11 + (i % 3) * 1.5, v: 1.6 + (i % 3) * 0.7 }))
  const puffs = [[0, 0, 0, 0.9], [0.95, -0.12, 0.1, 0.62], [-0.95, -0.1, 0, 0.66], [0.35, 0.42, -0.05, 0.6]]
  const sky = kit.many(ball(), clouds.length * 4, '#ffffff', (i) => [C.cream, '#fbe3bd', C.cream][Math.floor(i / 4) % 3])
  w.root.add(sky)
  const d = kit.group(), child = kit.group()
  d.add(child)
  w.root.add(d)
  w.onUpdate((dt) => {
    clouds.forEach((c, i) => {
      c.lon += c.v * dt
      w.place(d, c.lat, c.lon, { h: c.h, heading: 0 })
      d.updateMatrix()
      const near = smooth(6, 12, d.position.distanceTo(w.camera.position))
      puffs.forEach(([x, y, z, r], k) => {
        child.position.set(x, y, z)
        child.scale.set(r, r * 0.8, r).multiplyScalar(near)
        child.updateMatrix()
        child.matrixWorld.multiplyMatrices(d.matrix, child.matrix)
        sky.setMatrixAt(i * 4 + k, child.matrixWorld)
      })
    })
    sky.instanceMatrix.needsUpdate = true
  })

  // the Giant Bean Pot
  const lid = kit.group(kit.lathe([[1.62, 0], [1.4, 0.3], [0.7, 0.52], [0, 0.58]], '#a4622f'), kit.at(kit.ball(0.26, C.yellow), 0, 0.72, 0))
  const pot = kit.group(
    kit.lathe([[0, 0], [1.15, 0], [1.75, 0.75], [1.8, 1.45], [1.5, 2.05], [1.62, 2.3]], '#b5683a'),
    kit.at(kit.cyl(1.5, 1.5, 0.1, C.bean), 0, 2.0, 0),
    kit.at(kit.ring(0.34, 0.1, '#a4622f'), 1.85, 1.35, 0), kit.at(kit.ring(0.34, 0.1, '#a4622f'), -1.85, 1.35, 0),
  )
  const potFace = kit.face(1.7, 'sleepy', { eyes: 'big', cheeks: C.red }, 1.84)
  potFace.position.y = 1.1
  lid.position.y = 2.26
  const spoon = kit.group(kit.at(kit.capsule(0.14, 3.4, '#e0b27a'), 0, 1.9, 0))
  const scoop = kit.at(kit.ball(0.5, '#e0b27a'), 0, 3.9, 0)
  scoop.scale.set(1, 1.3, 0.45)
  spoon.add(scoop)
  pot.add(lid, potFace, kit.at(spoon, 2.75, 0, 0.3, 0, 0, 0.33))
  w.place(pot, -55, -60, { heading: 8, solid: 1.95 })
  const potTop = w.point(-55, -60, 2.8)
  let hop = 0, wait = 3
  w.onUpdate((dt) => {
    potFace.update(dt)
    wait -= dt
    hop = Math.max(0, hop - dt * 1.7)
    if (wait <= 0) {
      wait = 4
      hop = 1
      w.puff(potTop, C.cream, 7, 0.3)
      if (potTop.distanceTo(w.player.position) < 9) w.audio.play('pop', 0.6)
    }
    lid.position.y = 2.26 + Math.sin(hop * Math.PI) * 0.7
    lid.rotation.z = Math.sin(hop * Math.PI * 2) * 0.25
  })
  w.interact(w.point(-55, -60), 3.6, { en: 'Taste a bean', bg: 'Опитай бобче' }, () => {
    hop = 1
    potFace.setMood('joy')
    w.audio.play('fruit')
    w.after(0.6, () => {
      w.audio.play('burp', 1.7)
      w.player.launch(12)
      w.puff(w.player.position, C.cream, 14, 0.4)
      w.toast({ en: 'BUURP! Pardon me!', bg: 'УУРП! Пардон!' })
    })
    w.after(2.5, () => potFace.setMood('sleepy'))
  })

  // washing line with one of each sock
  const line = kit.group(
    kit.at(kit.cyl(0.11, 0.14, 2.9, '#a4622f'), -2.7, 0, 0), kit.at(kit.cyl(0.11, 0.14, 2.9, '#a4622f'), 2.7, 0, 0),
    kit.at(kit.ball(0.2, C.yellow), -2.7, 2.95, 0), kit.at(kit.ball(0.2, C.yellow), 2.7, 2.95, 0),
    kit.tube([[-2.7, 2.75, 0], [0, 2.4, 0], [2.7, 2.75, 0]], 0.04, C.dark),
  )
  const hung = [C.magenta, '#3f94d6', '#7fb93e', C.yellow].map((c, i) => {
    const s = sock(kit, c, {}), g = kit.group(kit.at(s, 0, -0.62, 0))
    s.scale.setScalar(1.15)
    g.position.set(-1.65 + i * 1.1, 2.62 - (i === 1 || i === 2 ? 0.14 : 0.02), 0)
    line.add(g)
    return g
  })
  w.place(line, -46, 150, { heading: 0 })
  for (const s of [-1, 1]) w.solid(line.localToWorld(line.position.clone().set(s * 2.7, 0, 0)), 0.2)
  w.onUpdate((_dt, t) => hung.forEach((g, i) => (g.rotation.z = Math.sin(t * 1.8 + i * 1.1) * 0.16)))
}

/** A fixed place in the format of freeSpots. */
function mark(w: Surface, lat: number, lon: number, scale: number) {
  const o = w.kit.group()
  w.place(o, lat, lon, { heading: 200, scale })
  o.updateMatrix()
  o.removeFromParent()
  return o
}

function characters(w: Surface) {
  const { kit } = w, A = { always: true }

  w.gem(0, beltAt(-105), -105, { hint: { en: 'A marble is stuck in the grey belt, like a crumb.', bg: 'Едно топче се е заклещило в сивия колан като трохичка.' } })

  // The Buckle, very serious about holding up Jupiter's trousers
  const gold = '#ffd21f', bar = 0.31, frame = kit.group()
  for (const s of [-1, 1]) {
    frame.add(kit.at(kit.box(0.42, 2.5, 0.55, gold, { ...A, id: bar }), s * 1.05, 1.35, 0))
    frame.add(kit.at(kit.box(2.5, 0.42, 0.55, gold, { ...A, id: bar }), 0, 1.35 + s * 1.05, 0))
    // the belt runs through it and into the ground
    frame.add(kit.at(kit.box(2.6, 1.15, 0.16, C.belt, { ...A, press: 0.2 }), s * 2.1, 0.55, -0.12, 0, 0, s * -0.72))
    frame.add(kit.tube([[s * 1.2, 1.35, 0.25], [s * 1.6, 1.15, 0.5], [s * 1.75, 0.95, 0.2]], 0.09, '#23202a', A))
  }
  frame.add(kit.at(kit.box(1.8, 1.8, 0.2, C.pale, A), 0, 1.35, 0))
  frame.add(kit.at(kit.capsule(0.12, 0.62, '#f08a24', A), 0, 0.84, 0.24))
  const bFace = kit.at(kit.face(1.75, 'grumpy', { eyes: 'dot', cheeks: '#f59ab0' }), 0, 1.6, 0.14)
  frame.add(bFace)
  const marble = w.gem(1, 24, 70, { hidden: true, hint: { en: 'The Buckle looks like it needs to sneeze.', bg: 'На Токата май много ѝ се киха.' } })
  let sneezed = marble.found
  const buckle = w.npc({
    object: frame, face: bFace, at: [beltAt(58), 58], heading: 200, speaker: BUCKLE, solid: 1.35,
    lines: async () => {
      if (sneezed) return w.say({ who: BUCKLE, mood: 'happy', text: { en: 'Still holding. Don’t make me laugh.', bg: 'Още държа. Само не ме разсмивай.' } })
      await w.say(
        { who: BUCKLE, mood: 'grumpy', text: { en: 'Halt! I hold this belt. If I rest, Jupiter’s trousers fall down.', bg: 'Стой! Аз държа колана. Ако си почина, на Юпитер ще му паднат гащите.' } },
        { who: BUCKLE, mood: 'silly', text: { en: 'Something is tickling me… A… a… ACHOO!', bg: 'Нещо ме гъделичка… А… а… АПЧИХ!' } },
      )
      if (sneezed) return
      sneezed = true
      w.audio.play('sneeze')
      const home = frame.position.clone()
      await w.tween(0.42, (k) => frame.scale.set(1 - k * 0.12, 1 + k * 0.16, 1))
      w.shake(0.35)
      w.puff(home.clone().addScaledVector(w.shape.up(home), 1.6), C.cream, 22, 0.4)
      marble.reveal()
      await w.tween(0.35, (k) => frame.scale.set(0.88 + k * 0.12, 1.16 - k * 0.16, 1))
      await w.say({ who: BUCKLE, mood: 'happy', text: { en: 'That was in my nose. You keep it. No, really. Keep it.', bg: 'Това ми беше в носа. Твое е. Не, наистина. Задръж го.' } })
      buckle.setMood('happy')
    },
  })
  if (sneezed) buckle.setMood('happy')

  // Whirly, a small storm that has been spinning for 300 years
  const rings = [0.34, 0.56, 0.76, 0.94].map((r, i) => {
    const m = kit.at(kit.ring(r, 0.22 + i * 0.02, [C.red, '#f3a58f', C.red, '#f3a58f'][i], { ...A, lumpy: 0.12, seed: i + 2 }), 0, 0.25 + i * 0.42, 0)
    return m
  })
  // a round head rides on top, so the face can be seen from everywhere
  const wFace = kit.at(kit.face(1.0, 'dizzy', { eyes: 'dot', cheeks: C.magenta }, 0.67), 0, 2.02, 0, -0.12, 0, 0)
  const curl = kit.at(kit.tube([[0, 0, 0], [0.05, 0.3, 0], [0.32, 0.42, 0], [0.4, 0.2, 0], [0.24, 0.14, 0]], 0.09, C.red, { ...A, taper: 0.5 }), 0, 2.6, 0)
  const head = kit.at(kit.ball(0.65, '#f3a58f', A), 0, 2.02, 0)
  const whirl = kit.group(...rings, head, curl, wFace)
  w.onUpdate((_dt, t) => rings.forEach((m, i) => {
    m.rotation.set(Math.PI / 2 + Math.sin(t * 7 + i) * 0.13, Math.cos(t * 7 + i) * 0.13, 0)
    m.position.x = Math.sin(t * 5 + i * 0.9) * 0.07
    m.position.z = Math.cos(t * 5 + i * 0.9) * 0.05
  }))
  w.npc({
    object: whirl, face: wFace, at: [-8, 160], heading: 180, speaker: WHIRLY, solid: 0.8,
    lines: () => [
      w.isRestored()
        ? { who: WHIRLY, mood: 'joy', text: { en: 'Now I spin to the music! Wheee… oh, dizzy.', bg: 'Вече се въртя в такт! Уиии… ох, зави ми се свят.' } }
        : { who: WHIRLY, mood: 'silly', text: { en: 'I’ve been spinning for three hundred years! Which way is up?', bg: 'Въртя се от триста години! Накъде беше нагоре?' } },
      { who: WHIRLY, mood: 'wow', text: { en: 'There’s something shiny above the big red storm. I saw it. Twelve times.', bg: 'Над голямата червена буря нещо блести. Видях го. Дванайсет пъти.' } },
    ],
  })
  w.gem(2, SPOT[0], SPOT[1], { h: 3.6, hint: { en: 'Something sparkles high above the red storm. Rocket boots!', bg: 'Нещо блещука високо над червената буря. Ракетни ботуши!' } })
}
export default world
