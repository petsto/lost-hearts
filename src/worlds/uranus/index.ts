import { Vector3 } from 'three'
import type { WorldDef } from '../../game/api'
import { GIRL, WHATSIT } from '../../game/ui'
import { BOBO, C, igloo, lazyTree, lolly, nightcap, PENKA, penguin, pillow, POND, snowman, sock, URANUS } from './parts'
import { pondside, skate } from './skate'
import { tilt } from './tilt'

const world: WorldDef = {
  id: 'uranus',
  radius: 16,
  paint(p) {
    p.fill(C.base)
    // The stripes go around his sides: he really is lying down.
    p.blob({ color: '#d3c8f2', lat: 0, lon: 90, r: 50, wobble: 0.13 })
    p.blob({ color: C.base, lat: 0, lon: 90, r: 44, wobble: 0.13 })
    p.blob({ color: C.deep, lat: 0, lon: 90, r: 36, wobble: 0.12 })
    p.blob({ color: C.ice, lat: 0, lon: 90, r: 24.5, wobble: 0.02 })
    for (const [a, b, c] of [[[9, 78], [4, 88], [7, 99]], [[-4, 76], [-11, 86], [-8, 97]], [[13, 92], [8, 101], [-2, 106]], [[-15, 84], [-13, 93], [-17, 99]]] as [number, number][][])
      p.path({ color: '#a9dfe6', points: [a, b, c], width: 0.9, wobble: 0.2, line: false })
    p.blob({ color: '#d3c8f2', lat: 0, lon: -90, r: 50, wobble: 0.13 })
    p.blob({ color: C.deep, lat: 0, lon: -90, r: 41, wobble: 0.15 })
    p.blob({ color: C.pale, lat: 0, lon: -90, r: 23, wobble: 0.2 })
    p.blob({ color: C.lilac, lat: 0, lon: -90, r: 9.5, wobble: 0.25 })
    p.blob({ color: C.snow, lat: 72, lon: 60, r: 15, wobble: 0.45 })
    p.blob({ color: C.snow, lat: -55, lon: -20, r: 18, wobble: 0.45 })
    p.blob({ color: C.snow, lat: -30, lon: 160, r: 12, wobble: 0.45 })
    p.blob({ color: C.snow, lat: 35, lon: -150, r: 11, wobble: 0.45 })
  },
  sky: { paper: '#eef9fb', scribble: C.lilac, amount: 0.45 },
  face: { at: [6, 0], width: 58, eyes: 'big', cheeks: '#f59ab0', lashes: false },
  speaker: URANUS,
  spaceExtras(kit, r) {
    const o = kit.group(), hoop = kit.ring(r * 1.5, 0.3, C.pale), moon = kit.group()
    const tilted = kit.at(kit.group(hoop), 0, 0, 0, 0, 1.15, 0.14)
    moon.add(kit.ball(r * 0.15, C.snow, { lumpy: 0.12 }), kit.face(r * 0.24, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }, r * 0.158))
    const cap = kit.at(nightcap(kit), 0, r * 0.83, r * 0.42, 0.42, 0, -0.12)
    cap.scale.setScalar(r * 0.25)
    o.add(tilted, moon, cap)
    return {
      object: o,
      update(dt, t) {
        hoop.rotation.z += dt * 0.2
        moon.position.set(Math.sin(t * 0.7) * r * 0.55, Math.cos(t * 0.7) * r * 1.7, Math.sin(t * 0.7) * r * 1.6)
        cap.rotation.z = -0.12 + Math.sin(t * 1.4) * 0.05
      },
    }
  },
  tune: { bpm: 92, root: 62, scale: 'lydian', lead: 'bell', drums: 'soft', melody: '0 - 2 4 - . 6 4 7 - 4 . 2 - - . 1 - 3 5 - . 4 2 3 - 1 . 0 - - .', bass: '0 1 0 4' },
  land: [48, -30],
  treat: {
    name: { en: 'ice lolly', bg: 'ледена близалка' },
    build(k) {
      const o = { always: true }
      return k.group(k.at(k.capsule(0.19, 0.24, C.base, o), 0, 0.08, 0), k.at(k.ball(0.2, C.lilac, o), 0, 0.26, 0), k.at(k.cyl(0.045, 0.045, 0.32, C.brown, o), 0, -0.46, 0))
    },
  },
  gem: { name: { en: 'Frost Crystal', bg: 'Скрежен кристал' }, color: '#8ff0ff' },
  arrival: [
    { who: URANUS, mood: 'sad', text: { en: 'Oh, a visitor! Why are you standing so crooked?', bg: 'О, гостенка! Защо стоиш толкова накриво?' } },
    { who: GIRL, text: { en: 'I’m not crooked. You’re lying down!', bg: 'Не стоя накриво. Ти си легнал!' } },
    { who: URANUS, mood: 'sad', text: { en: 'Nonsense. But my heart did blow away, and now I’m as grey as old porridge.', bg: 'Глупости. Но сърцето ми наистина отлетя и сега съм сив като вчерашна каша.' } },
    { who: GIRL, text: { en: 'Stay there. Well… you already are. I’ll find it!', bg: 'Стой тук. Е… ти и без това лежиш. Ще го намеря!' } },
  ],
  restored: [
    { who: URANUS, mood: 'joy', text: { en: 'My heart! I’m turquoise again! I could jump up… but I won’t.', bg: 'Сърцето ми! Пак съм тюркоазен! Иде ми да скоча… ама няма.' } },
    { who: URANUS, mood: 'happy', text: { en: '{name}, you may stand any way you like. Even the wrong way, like you do.', bg: '{name}, стой си, както искаш. Дори накриво, като сега.' } },
  ],
  chatter: {
    before: [
      { en: 'I’m not lying down. I’m standing sideways.', bg: 'Изобщо не лежа. Стоя си прав… само че настрани.' },
      { en: 'Brr. Without a heart even my nose is chilly.', bg: 'Бррр. Без сърце дори носът ми мръзне.' },
      { en: 'Have you noticed the Sun is crooked today?', bg: 'Забеляза ли колко е накриво Слънцето днес?' },
    ],
    after: [
      { en: 'Warm inside, frosty outside. Like fried ice cream!', bg: 'Отвътре топло, отвън мраз. Като пържен сладолед!' },
      { en: 'Summer here lasts twenty-one years. My lollies are worried.', bg: 'Лятото тук трае двайсет и една години. Близалките ми се притесняват.' },
      { en: 'I roll, therefore I am. Wheee!', bg: 'Търкалям се, значи съществувам. Уиии!' },
    ],
  },
  activities: [
    {
      id: 'tilt', kind: 'stage', at: [18, -75], controls: ['move'], start: tilt,
      title: { en: 'Roll It Straight', bg: 'Топка по наклона' },
      prompt: { en: 'Tilt the tray', bg: 'Наклони дъската' },
      how: { en: 'Tilt the tray and roll the snowball into the igloo. Watch out for hungry holes!', bg: 'Накланяй дъската и вкарай снежната топка в иглуто. Пази се от гладните дупки!' },
      praise: [
        { en: 'Well rolled! A bit crooked, but lovely.', bg: 'Добре търкулнато! Малко накриво, но чудесно.' },
        { en: 'Splendid! Almost perfectly sideways!', bg: 'Прекрасно! Почти идеално настрани!' },
        { en: 'All three! You’re the Snowball Queen!', bg: 'И трите! Ти си кралицата на снежните топки!' },
      ],
    },
    {
      id: 'skate', kind: 'surface', at: [27, 90], controls: ['move', 'jump'], start: skate,
      title: { en: 'The Wheee-Pond', bg: 'Езерото „Уиии“' },
      prompt: { en: 'Skate', bg: 'Пързаляй се' },
      how: { en: 'Slide around and catch the snowflakes. The ice is VERY slippery!', bg: 'Пързаляй се и лови снежинки. Ледът е МНОГО хлъзгав!' },
      praise: [
        { en: 'You stayed up! Mostly.', bg: 'Не падна нито веднъж! Е, почти.' },
        { en: 'Lovely glide! Coach Donka is taking notes.', bg: 'Как хубаво се плъзгаш! Треньорката Донка си записва.' },
        { en: 'Champion of the ice! Donka wants your autograph!', bg: 'Шампионка на леда! Донка иска автограф от теб!' },
      ],
    },
  ],
  build(w) {
    const { kit } = w
    pondside.lesson = false

    // --- landmarks ---
    const cap = w.place(nightcap(kit), 37, 2, { heading: 165, scale: 1.25, solid: 1.75 })
    w.onUpdate((_dt, t) => cap.scale.setScalar(1.25 + Math.sin(t * 1.3) * 0.03))
    const lonely = w.place(kit.group(kit.at(sock(kit), 0, -0.35, 0)), -18, -42, { heading: 60, scale: 1.45, solid: 1.1 })
    let sniffs = 0
    w.interact(lonely, 3.1, { en: 'Sniff', bg: 'Помириши' }, () => {
      w.audio.play('boing')
      void w.tween(0.9, (k) => lonely.scale.set(1.45, 1.45 * (1 + Math.sin(k * 19) * 0.2 * (1 - k)), 1.45))
      void w.say(sniffs++ % 2
        ? { who: GIRL, mood: 'silly', text: { en: 'Smells of strawberries. And of giant.', bg: 'Мирише на ягоди. И на великан.' } }
        : { who: WHATSIT, mood: 'wow', text: { en: 'A giant sock! Nobody knows whose. Nobody dares to ask.', bg: 'Гигантски чорап! Никой не знае чий е. И никой не смее да попита.' } })
    })
    const spire = kit.group(kit.cone(1.05, 2.1, C.deep), kit.at(kit.cone(0.8, 1.7, C.lilac), 0, 1.25, 0), kit.at(kit.cone(0.52, 1.35, C.pale), 0, 2.35, 0), kit.at(kit.face(0.85, 'wow', { eyes: 'dot', cheeks: '#fff' }, 0.86), 0, 0.72, 0.03))
    w.place(spire, -62, 45, { heading: 0, solid: 1, scale: 1 })

    // his pillow: she bounces off it, up to the tip of the spire
    const cushion = pillow(kit), soft = w.place(cushion.o, -53.5, 45, { heading: 0 })
    w.trigger(soft, 1.15, () => {
      w.player.launch(13.5)
      w.audio.play('boing')
      w.puff(soft.position, C.snow, 10)
      cushion.face.setMood('wow')
      void w.tween(0.8, (k) => soft.scale.set(1, 1 - Math.cos(k * 14) * 0.45 * (1 - k), 1), (k) => k).then(() => cushion.face.setMood('sleepy'))
    })

    // --- the wobbly tray by game 1 ---
    const tray = kit.group(kit.at(kit.box(3.4, 0.22, 3.4, C.wood), 0, 0, 0)), pebble = kit.group(kit.ball(0.34, C.snow, { lumpy: 0.1 }), kit.at(kit.face(0.56, 'happy', { eyes: 'dot' }, 0.35), 0, 0, 0))
    for (const s of [-1, 1]) tray.add(kit.at(kit.box(3.6, 0.5, 0.22, C.brown), 0, 0.12, s * 1.7), kit.at(kit.box(0.22, 0.5, 3.4, C.brown), s * 1.7, 0.12, 0))
    const tiny = igloo(kit)
    tiny.o.remove(tiny.o.children[tiny.o.children.length - 1])
    tiny.o.scale.setScalar(0.6)
    tray.add(kit.at(tiny.o, 0.9, 0.12, -0.8), pebble)
    tray.position.y = 1.45
    w.place(kit.group(kit.at(kit.ball(0.85, C.pale), 0, 0.62, 0), tray), 12, -64, { heading: 300, solid: 1.9 })
    w.onUpdate((_dt, t) => {
      const x = Math.sin(t * 1.1), z = Math.cos(t * 0.8)
      tray.rotation.set(z * 0.1, 0, -x * 0.1)
      pebble.position.set(Math.sin(t * 1.1 - 0.7) * 0.9 - 0.4, 0.45, Math.cos(t * 0.8 - 0.7) * 0.5 + 0.7)
      pebble.rotation.set(z * 0.8 - 0.4, 0, -x * 1.2)
    })

    // --- the pond ---
    const rim = 30, up = new Vector3()
    w.root.add(kit.many(kit.ball(1, C.snow, { lumpy: 0.3 }).geometry, rim, C.snow, (i, o) => {
      const t = ((i + 0.5) / rim) * Math.PI * 2, d = 25.6 + (i % 3) * 0.7
      const lat = Math.cos(t) * d, lon = POND.lon + (Math.sin(t) * d) / Math.cos((lat * Math.PI) / 180)
      o.position.copy(w.point(lat, lon, 0.02))
      o.quaternion.setFromUnitVectors(up.set(0, 1, 0), o.position.clone().normalize())
      // leave a little gate where the game starts
      const s = Math.cos(t) > 0.965 ? 0.001 : 0.42 + ((i * 5) % 7) * 0.05
      o.scale.set(s * 1.25, s * 0.8, s * 1.1)
    }))

    // --- characters ---
    const gem = w.gem(1, 32, 55, { hidden: true, hint: { en: 'Bobo’s nose has been itchy all day.', bg: 'Бобо го сърби носът от сутринта.' } })
    const bobo = snowman(kit)
    let sneezed = false
    w.npc({
      object: bobo.o, face: bobo.face, at: [40, 46], heading: 235, speaker: BOBO, solid: 1.35, label: { en: 'Talk', bg: 'Поговори' },
      lines: () => {
        if (sneezed || gem.found) return [{ who: BOBO, mood: 'happy', text: { en: 'My nose is empty now. Very roomy.', bg: 'Вече нищо няма в носа ми. Толкова е просторно!' } }]
        sneezed = true
        return (async () => {
          await w.say(
            { who: BOBO, mood: 'happy', text: { en: 'Look how straight I stand! Uranus taught me.', bg: 'Виж ме колко съм изправен! Уран ме научи.' } },
            { who: BOBO, mood: 'wow', text: { en: 'Aa… aaa…', bg: 'Аа… ааа…' } },
          )
          w.audio.play('sneeze')
          await w.tween(0.5, (k) => {
            bobo.head.scale.setScalar(1 + k * 0.25)
            bobo.nose.rotation.z = Math.sin(k * 40) * 0.3
          })
          bobo.head.scale.setScalar(1)
          const from = bobo.nose.getWorldPosition(new Vector3()), to = w.point(32, 55, 1), shot = kit.gem(0.3, '#8ff0ff', { always: true })
          w.root.add(shot)
          w.puff(from, C.snow, 26, 0.4)
          w.shake(0.4)
          await w.tween(0.7, (k) => {
            shot.position.lerpVectors(from, to, k).addScaledVector(w.player.up, Math.sin(k * Math.PI) * 2)
            shot.rotation.x = k * 12
            bobo.nose.rotation.z = Math.sin(k * 30) * 0.4 * (1 - k)
          }, (k) => k)
          shot.removeFromParent()
          gem.reveal()
          await w.say({ who: BOBO, mood: 'silly', text: { en: 'AAPCHOO! Oh! Was that in my nose?', bg: 'АПЧИХУУУ! Ох! Това в носа ми ли е било?' } })
        })()
      },
    })
    const coach = penguin(kit)
    pondside.coach = coach.o
    let lying = 1
    w.npc({
      object: coach.o, face: coach.face, at: [29, 112], heading: 270, speaker: PENKA, solid: 0.8,
      lines: () => (w.isRestored()
        ? [{ who: PENKA, mood: 'joy', text: { en: 'I stood up for two whole seconds! Did you see?!', bg: 'Стоях права цели две секунди! Видя ли?!' } }]
        : [
            { who: PENKA, text: { en: 'Lesson one: don’t fall. I’m still on lesson one.', bg: 'Урок първи: не падай. Още съм на урок първи.' } },
            { who: PENKA, mood: 'silly', text: { en: 'Stop early! The ice never listens.', bg: 'Спирай отрано! Ледът никога не слуша.' } },
          ]),
    })
    w.onUpdate((dt, time) => {
      const near = !pondside.lesson && coach.o.position.distanceTo(w.player.position) < 4.2
      lying += ((near ? 0 : 1) - lying) * Math.min(1, dt * 5)
      coach.lie(lying)
      coach.body.rotation.z = near ? Math.sin(time * 5) * 0.1 : 0
      // the pond is slippery outside of the game too
      if (!pondside.lesson && w.player.onGround && w.input.axis.lengthSq() > 0.2 && !w.input.locked && w.player.position.angleTo(pondMiddle) < 0.4) w.player.shove(w.player.forward, 3.5)
    })
    const pondMiddle = w.point(POND.lat, POND.lon)

    // --- treasures ---
    w.gem(0, 69, 150, { hint: { en: 'Something sparkles near the top, behind a lazy tree.', bg: 'Нещо блести горе до върха, зад едно мързеливо дърво.' } })
    w.gem(2, -62, 45, { h: 4, hint: { en: 'Look far down south, on top of the pointy ice. Bounce on the pillow!', bg: 'Погледни далеч на юг, на върха на острия лед. Скочи на възглавницата!' } })

    // --- scenery ---
    const leaves = ['#7fb93e', '#5aa88f', '#8fc65a']
    w.place(lazyTree(kit, 77, leaves[0]), 73, 118, { heading: 110, solid: 0.7 })
    const avoid: [number, number, number][] = [[0, 90, 31], [-18, -42, 13], [-60, 45, 17], [40, 46, 14], [32, 55, 9], [29, 112, 11], [12, -64, 15], [69, 150, 9], [73, 118, 12], [37, 2, 15], [30, -24, 13]]
    w.scatter(9, (i) => lazyTree(kit, i, leaves[i % 3]), { solid: 0.7, avoid, minScale: 0.85, maxScale: 1.15 })
    w.scatter(8, (i) => lolly(kit, i), { solid: 0.45, avoid, minScale: 0.85, maxScale: 1.3 })
    // lumpy snow piles, one draw call
    const spots = w.scatter(36, () => kit.group(), { avoid: [[0, 90, 28], [12, -64, 9], [40, 46, 8], [32, 55, 6]] })
    w.root.add(kit.many(kit.ball(1, C.snow, { lumpy: 0.3 }).geometry, spots.length, C.snow, (i, o) => {
      o.position.copy(spots[i].position)
      o.quaternion.copy(spots[i].quaternion)
      const s = 0.28 + (i % 5) * 0.11
      o.scale.set(s * 1.4, s * 0.8, s)
      spots[i].removeFromParent()
      return i % 4 ? C.snow : C.pale
    }))
  },
}
export default world
