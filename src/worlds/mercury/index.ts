import { type Object3D, Quaternion, Vector3 } from 'three'
import type { Kit } from '../../art/kit'
import type { Surface, WorldDef } from '../../game/api'
import { GIRL, type Speaker } from '../../game/ui'
import { META } from '../meta'
import { alarmClock, bolt, C, envelope, freezer, lolly, mailbox, mailboxBody, parasol, pinwheel, sneaker, tortoise } from './props'
import { gateAt, race } from './race'
import { sneak } from './sneak'

const MERCURY: Speaker = { name: META.mercury.name, color: '#e8743b', face: {}, voice: 340 }
const DRANCHO: Speaker = { name: { en: 'Drancho the alarm clock', bg: 'Будилникът Дрънчо' }, color: '#ffd21f', face: { eyes: 'dot', cheeks: '#ff9db0' }, voice: 620 }
const PENKA: Speaker = { name: { en: 'Penka the post tortoise', bg: 'Пенка, костенурката пощальонка' }, color: '#7fb93e', face: { eyes: 'dot', cheeks: '#ff9db0' }, voice: 150 }

/** Craters with a hole in the middle, better known as donuts: [lat, lon, radius]. */
const DONUTS: [number, number, number][] = [[2, -48, 1.5], [-10, 112, 1.1], [-6, -78, 1.2], [60, -62, 1.1], [-66, 24, 1.3], [4, 158, 1.3], [36, -150, 1.1]]

/** Cream for the ground: a bit deeper, because sunlit ground is brightened. */
const TRACK = '#ffdab4'

const world: WorldDef = {
  id: 'mercury',
  radius: 14,
  paint(p) {
    p.fill(C.peach)
    p.blob({ color: C.orange, lat: 48, lon: -70, r: 26 })
    p.blob({ color: C.orange, lat: -8, lon: 150, r: 30 })
    p.blob({ color: C.orange, lat: -66, lon: 100, r: 20 })
    for (const [lat, lon, r] of [[35, 95, 13], [-8, -90, 16], [58, 170, 11], [-62, -140, 15]]) {
      p.blob({ color: C.lilac, lat, lon, r })
      p.blob({ color: TRACK, lat, lon, r: r / 2 })
    }
    p.blob({ color: C.mint, lat: 68, lon: -10, r: 15 })
    p.blob({ color: C.mint, lat: 5, lon: -160, r: 14 })
    p.blob({ color: C.coral, lat: -12, lon: 42, r: 9 })
    for (const lon of [-20, 45, 170]) p.path({ color: TRACK, points: [[-62, lon], [-63, lon + 14], [-62, lon + 30]], width: 3, wobble: 0.2 })
    // the race track: a zigzag all the way round, like the one on Mars in the drawing
    p.path({ color: TRACK, points: Array.from({ length: 13 }, (_, i) => gateAt(i)), width: 11, wobble: 0.12 })
  },
  sky: { paper: '#fff4e4', scribble: '#ffb56b', amount: 0.45 },
  face: { at: [12, 0], width: 60, eyes: 'big', lashes: false, cheeks: '#ff7f9e' },
  speaker: MERCURY,
  spaceExtras(kit, r) {
    const g = kit.group()
    // whoosh lines, trailing behind without touching him
    for (const [y, x, len] of [[0.55, -1.12, 0.6], [0.02, -1.3, 0.95], [-0.5, -1.15, 0.55]])
      g.add(kit.tube([[x * r, y * r, -0.2 * r], [(x - len / 2) * r, (y + 0.03) * r, -0.25 * r], [(x - len) * r, y * r, -0.3 * r]], 0.05 * r, C.orange, { taper: 0.9 }))
    const post = kit.group(envelope(kit, 5))
    const wings = [-1, 1].map((s) => {
      const wing = kit.group(kit.cutout([[0, 0], [s * 1.6, 1.5], [s * 3, 1.3], [s * 2.5, 0.5], [s * 2, -0.2], [s * 1, -0.5]], 0.3, '#ffffff'))
      wing.position.set(s * 2.4, 0.6, 0)
      post.add(wing)
      return wing
    })
    const orbit = kit.group(post)
    orbit.rotation.z = 0.35
    g.add(orbit)
    return {
      object: g,
      update(_dt, t) {
        const a = (t / 2.5) * Math.PI * 2
        post.position.set(Math.sin(a) * r * 1.45, 0, Math.cos(a) * r * 1.45)
        post.rotation.y = a
        wings.forEach((w, i) => (w.rotation.y = Math.sin(t * 16) * 0.6 * (i ? 1 : -1)))
      },
    }
  },
  tune: { bpm: 156, root: 64, scale: 'penta', lead: 'pluck', drums: 'bouncy', melody: '0 2 4 2 5 4 2 . 0 2 4 5 7 - . . 7 5 4 5 4 2 0 2 4 . 2 . 0 - . .', bass: '0 0 3 4' },
  land: [50, 40],
  treat: { name: { en: 'Zoom Lolly', bg: 'Ракетна близалка' }, build: lolly },
  gem: { name: { en: 'Blink Stone', bg: 'Светкавичен камък' }, color: '#28c7b7', build: bolt },
  arrival: [
    { who: MERCURY, mood: 'sad', text: { en: 'Hi-hi-hi! I’m Mercury and I’m in a hurry and my heart flew off and I didn’t even have time to wave!', bg: 'Здрасти-здрасти! Аз съм Меркурий и много бързам, и сърцето ми отлетя, и дори не успях да му помахам!' } },
    { who: GIRL, text: { en: 'Slow down! Take a breath.', bg: 'По-полека! Поеми си въздух.' } },
    { who: MERCURY, mood: 'grumpy', text: { en: 'No time! Beat my gates and sneak past the Sun, one half each. Go go go!', bg: 'Няма време! Мини през портите ми и се промъкни покрай Слънцето. Получаваш по една половинка. Хайде-хайде!' } },
  ],
  restored: [
    { who: MERCURY, mood: 'joy', text: { en: 'My heart! It goes boom-boom and even THAT is fast!', bg: 'Сърцето ми! Прави туп-туп и даже ТО бърза!' } },
    { who: MERCURY, mood: 'happy', text: { en: '{name}, I’ll sit still for you. One whole second. Done!', bg: '{name}, заради теб ще постоя мирно. Цяла секунда. Готово!' } },
  ],
  chatter: {
    before: [
      { en: 'Are we there yet? We’re not even going anywhere!', bg: 'Стигнахме ли вече? Ама ние никъде не отиваме!' },
      { en: 'I go round the Sun in 88 days. Today it feels like 89.', bg: 'Обикалям Слънцето за 88 дни. Днес ми се струват 89.' },
      { en: 'Hurry up! Please. Hurry up please!', bg: 'По-бързо! Моля. Моля, по-бързо!' },
    ],
    after: [
      { en: 'My birthdays come every 88 days. So much cake!', bg: 'Имам рожден ден на всеки 88 дни. Колко много торти!' },
      { en: 'Race you! I won. You weren’t ready.', bg: 'Хайде да се надбягваме! Аз спечелих. Ти не беше готова.' },
      { en: 'I love you lots and lots and quickly!', bg: 'Обичам те много, много и набързо!' },
    ],
  },
  activities: [race, sneak],
  build,
}

/** Empty placeholders on the ground; `copies` then draws one shape at all of them in a single draw call. */
function copies(kit: Kit, w: Surface, spots: Object3D[], part: { mesh: { geometry: Parameters<Kit['many']>[0] }; y: number; z?: number; color: (i: number) => string; flat?: boolean }) {
  const q = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2)
  const m = kit.many(part.mesh.geometry, spots.length, '#ffffff', (i, d) => {
    const s = spots[i]
    d.position.set(0, part.y, part.z ?? 0).multiplyScalar(s.scale.x).applyQuaternion(s.quaternion).add(s.position)
    d.quaternion.copy(s.quaternion)
    if (part.flat) d.quaternion.multiply(q)
    d.scale.copy(s.scale)
    return part.color(i)
  })
  w.root.add(m)
  return m
}

function build(w: Surface) {
  const { kit } = w, sweets = [C.magenta, C.yellow, C.mint, C.pink, C.white]

  // --- donuts ---
  const donuts = DONUTS.map(([lat, lon, r]) => {
    const o = w.place(kit.group(), lat, lon, { heading: lon, scale: r })
    // low walls: she hops in and out
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2
      w.solid(o.localToWorld(new Vector3(Math.cos(a), 0, Math.sin(a))), 0.3 * r, 0.5)
    }
    return o
  })
  copies(kit, w, donuts, { mesh: kit.ring(1, 0.32, '#fff'), y: 0.06, color: () => '#e8b06a', flat: true })
  copies(kit, w, donuts, { mesh: kit.ring(1, 0.29, '#fff'), y: 0.16, color: (i) => [C.lilac, C.pink, C.mint][i % 3], flat: true })
  const crumbs = donuts.flatMap((d) => Array.from({ length: 12 }, (_, i) => {
    const o = kit.group(), a = (i / 12) * Math.PI * 2 + w.rng() * 0.3, r = 1 + (w.rng() - 0.5) * 0.26
    d.localToWorld(o.position.set(Math.cos(a) * r, 0.43, Math.sin(a) * r))
    o.quaternion.copy(d.quaternion)
    o.rotateY(w.rng() * 6).rotateX(Math.PI / 2)
    return o
  }))
  copies(kit, w, crumbs, { mesh: kit.capsule(0.045, 0.15, '#fff'), y: 0, color: (i) => sweets[i % 5] })

  // --- pinwheels, always in a storm of their own ---
  const wheels = ([[14, 66, 2.6], [22, 40, 2.1], [66, 92, 2.4], [74, -30, 2.2], [38, -34, 2.7], [52, -100, 2.3], [4, 134, 2.6], [-16, 86, 2.2], [-14, -132, 2.6], [-62, -96, 2.4]] as const).map(([lat, lon, h], i) => {
    const p = pinwheel(kit)
    w.place(p.o, lat, lon, { heading: [20, -20, 0, 90, 60, 180, 0, 0, 120, 0][i], scale: h / 2.4, solid: 0.15 })
    return p
  })
  const sticks = wheels.map((p) => p.o)
  copies(kit, w, sticks, { mesh: kit.cyl(0.07, 0.09, 2.4, '#fff'), y: 0, color: () => C.white })
  copies(kit, w, sticks, { mesh: kit.ball(0.13, '#fff'), y: 2.4, z: 0.24, color: () => C.red })

  // --- ice-lolly trees and candy pebbles ---
  const avoid: [number, number, number][] = [...DONUTS.map(([a, b]): [number, number, number] => [a, b, 11]), [36, 132, 16], [66, -140, 12], [-76, -50, 14], [-76, -92, 9], [21, 86, 14], [28, -105, 17], [-26, 56, 10], [44, 62, 14]]
  const empty = () => kit.group()
  const trees = [...w.scatter(13, empty, { avoid, latRange: [-18, 80], solid: 0.4 }), ...w.scatter(4, empty, { avoid, latRange: [-82, -56], solid: 0.4 })]
  copies(kit, w, trees, { mesh: kit.cyl(0.11, 0.11, 1.2, '#fff'), y: 0, color: () => '#e0ad74' })
  copies(kit, w, trees, { mesh: kit.cyl(0.5, 0.5, 0.8, '#fff'), y: 1.0, color: (i) => [C.yellow, C.mint, C.white][i % 3] })
  copies(kit, w, trees, { mesh: kit.capsule(0.495, 0.55, '#fff'), y: 2.0, color: (i) => [C.pink, C.magenta, C.orange, C.lilac][i % 4] })
  const pebbles = [...w.scatter(34, empty, { latRange: [-20, 85], minScale: 0.6, maxScale: 1.5 }), ...w.scatter(12, empty, { latRange: [-85, -54], minScale: 0.6, maxScale: 1.5 })]
  copies(kit, w, pebbles, { mesh: kit.ball(0.2, '#fff', { lumpy: 0.5 }), y: 0.06, color: (i) => [C.coral, C.cream, C.mint, C.lilac][i % 4] })

  // --- giant sneakers ---
  const s1 = sneaker(kit, true)
  w.place(s1.o, 21, 86, { heading: -40, solid: 1.3 })
  w.place(sneaker(kit, false).o, -76, -50, { heading: 0, solid: 1.2 })

  // --- mailboxes with nervous flags ---
  const boxes = ([[24, 50, 10], [54, -30, 180], [16, -66, 90], [40, 156, -90], [-14, -170, 0]] as const).map(([lat, lon, heading]) => {
    const m = mailbox(kit)
    w.place(m.o, lat, lon, { heading, solid: 0.5 })
    return m
  })
  copies(kit, w, boxes.map((b) => b.o), { mesh: kit.cyl(0.09, 0.11, 1.15, '#fff'), y: 0, color: () => C.wood })
  copies(kit, w, boxes.map((b) => b.o), { mesh: mailboxBody(kit), y: 1.1, color: () => C.red })

  // --- stopwatch tower ---
  const dial = kit.at(kit.sticker(2.5, 2.5, (g, W) => {
    g.translate(W / 2, W / 2)
    g.strokeStyle = C.ink
    g.lineCap = 'round'
    for (let i = 0; i < 12; i++) {
      g.lineWidth = i % 3 ? 7 : 13
      g.beginPath()
      g.moveTo(0, -W * 0.46)
      g.lineTo(0, -W * (i % 3 ? 0.41 : 0.37))
      g.stroke()
      g.rotate(Math.PI / 6)
    }
  }), 0, 3, 0.45)
  const watchFace = kit.at(kit.face(2.5, 'wow', { eyes: 'dot', cheeks: '#ff9db0' }), 0, 2.85, 0.47)
  const hand = kit.at(kit.cutout([[-0.06, -0.2], [0.06, -0.2], [0.03, 1.05], [-0.03, 1.05]], 0.06, C.ink), 0, 3, 0.52)
  const button = kit.at(kit.cyl(0.32, 0.32, 0.3, C.red), 0, 4.75, 0)
  const tower = kit.group(
    kit.cyl(0.32, 0.55, 1.7, C.coral), kit.at(kit.cyl(1.55, 1.55, 0.7, C.yellow), 0, 3, -0.35, Math.PI / 2), kit.at(kit.cyl(1.3, 1.3, 0.08, C.white), 0, 3, 0.35, Math.PI / 2),
    kit.at(kit.cyl(0.18, 0.18, 0.35, C.white), 0, 4.45, 0), dial, watchFace, hand, button,
  )
  w.place(tower, 66, -140, { heading: 0, solid: 0.7 })
  let whirr = 9
  const near = w.point(66, -140)
  w.interact(near, 2.9, { en: 'Press', bg: 'Натисни' }, () => {
    whirr = 60
    w.audio.play('tick')
    w.audio.play('honk', 1.4)
    void w.tween(0.4, (k) => (button.position.y = 4.75 - Math.sin(k * Math.PI) * 0.24))
    w.confetti(w.point(66, -140, 4.6), undefined, 24, 0.8)
    w.toast({ en: 'You pressed it in 0.2 seconds. New record!', bg: 'Натисна го за 0,2 секунди. Нов рекорд!' })
  })

  // --- the shady corner where the second game starts ---
  const ice = freezer(kit)
  w.place(ice.o, 38, -109, { heading: 170, solid: 0.95 })
  w.place(parasol(kit, C.magenta, C.white, 3.4, 1.7), 37, -98, { heading: 160, solid: 0.2 })

  // --- characters ---
  const clock = alarmClock(kit)
  w.npc({
    object: clock.o, face: clock.face, at: [-24, 58], heading: 150, speaker: DRANCHO, solid: 0.7,
    lines: [
      { who: DRANCHO, mood: 'joy', text: { en: 'Drrring! Wake up! Oh. You’re awake.', bg: 'Дрррън! Ставай! А, ти си будна.' } },
      { who: DRANCHO, text: { en: 'I’m the referee. I have no whistle, so I yell: DRRRING!', bg: 'Аз съм съдията. Нямам свирка, затова викам: ДРРРЪН!' } },
      { who: DRANCHO, mood: 'wink', text: { en: 'Ready by the first gate? I’ve been ready since Tuesday.', bg: 'Готова ли си за портите? Аз съм готов от вторник.' } },
    ],
  })

  w.gem(0, 2, -48, { hint: { en: 'Something blinks in a donut hole near Mercury’s nose.', bg: 'Нещо примигва в една поничка до носа на Меркурий.' } })
  const slowGem = w.gem(1, 27, 124, { hidden: true, hint: { en: 'A slow friend knows a tricky riddle.', bg: 'Една бавна приятелка знае хитра гатанка.' } })
  // just past the toe: a jump is not enough, she has to hover
  w.gem(2, -76, -92, { h: 3.3, hint: { en: 'Far south, a giant sneaker kicked something high. Rocket boots!', bg: 'Далеч на юг огромна маратонка е ритнала нещо нависоко. Ракетни ботуши!' } })

  const penka = tortoise(kit)
  let solved = slowGem.found, met = false
  w.npc({
    object: penka.o, face: penka.face, at: [36, 132], heading: -100, speaker: PENKA, solid: 1.05,
    async lines() {
      if (solved) return w.say({ who: PENKA, text: { en: 'Keep the stone. It’s too fast for me.', bg: 'Задръж камъка. Много е бърз за мен.' } })
      if (!met) await w.say({ who: PENKA, text: { en: 'I have a letter for Mercury. I’ve been walking it for… three years.', bg: 'Нося писмо на Меркурий. Мъкна го вече… три години.' } })
      met = true
      const pick = await w.ask({ who: PENKA, mood: 'wink', text: { en: 'Quiz! On Mercury, which is longer: one day or one year?', bg: 'Гатанка! Кое е по-дълго на Меркурий: един ден или една година?' } }, [{ en: 'The year', bg: 'Годината' }, { en: 'The day', bg: 'Денят' }])
      if (pick !== 1) return w.say({ who: PENKA, mood: 'joy', text: { en: 'Hee-hee, no. Think slooowly and ask me again.', bg: 'Хи-хи, не. Помисли бааавно и ме питай пак.' } })
      solved = true
      await w.say({ who: PENKA, mood: 'joy', text: { en: 'Yes! One day lasts two of his years. That’s why I’m never late!', bg: 'Да! Един ден трае колкото две негови години. Затова никога не закъснявам!' } })
      slowGem.reveal()
    },
  })

  // --- everybody fidgets ---
  w.onUpdate((dt, t) => {
    wheels.forEach((p, i) => (p.wheel.rotation.z -= dt * (9 + (i % 3) * 3)))
    boxes.forEach((b, i) => {
      b.flag.rotation.z = Math.sin(t * 7 + i * 2) > 0.2 ? 0 : -1.5
      b.face.update(dt)
    })
    whirr += (9 - whirr) * Math.min(1, dt * 0.8)
    hand.rotation.z -= dt * whirr
    s1.o.scale.y = 1 + Math.sin(t * 5) * 0.02
    clock.body.position.y = Math.abs(Math.sin(t * 7)) * 0.3
    clock.body.rotation.z = Math.sin(t * 7) * 0.08
    clock.hammer.rotation.z = Math.sin(t * 38) * 0.5
    penka.head.position.y = 1.12 + Math.sin(t * 0.9) * 0.05
    penka.post.rotation.z = Math.sin(t * 0.9) * 0.05
    ice.face.update(dt)
  })
}
export default world
