import { Vector3 } from 'three'
import type { WorldDef } from '../../game/api'
import { GIRL } from '../../game/ui'
import { type Actor, bakeTogether, like, makeCart, makeChef, makePinko, makeVent } from './cast'
import { CART, CHEF_AT, COOL, icecream, PINKO_AT } from './icecream'
import { pancakes } from './pancakes'
import { CHEF, PINKO, SUN, T } from './text'

const A = { always: true } as const
/** The characters of the visit that is running; the ice cream game borrows them. */
let cast: { chef: Actor; pinko: Actor }

const world: WorldDef = {
  id: 'sun',
  radius: 20,
  paint(p) {
    p.fill('#ffd21f')
    p.blob({ color: '#ffe766', lat: 52, lon: -20, r: 20, squash: 1.8 })
    p.blob({ color: '#ffe766', lat: 6, lon: 172, r: 24, squash: 1.8 })
    p.blob({ color: '#ffe766', lat: -55, lon: -60, r: 18, squash: 1.8 })
    p.blob({ color: '#f3a043', lat: 65, lon: 60, r: 17, wobble: 0.5 })
    p.blob({ color: '#f3a043', lat: -40, lon: -130, r: 22, wobble: 0.5 })
    p.blob({ color: '#f3a043', lat: -72, lon: 95, r: 16, wobble: 0.5 })
    p.blob({ color: '#f3a043', lat: 25, lon: -115, r: 16, wobble: 0.5 })
    p.blob({ color: '#fff0bd', lat: PINKO_AT[0], lon: PINKO_AT[1], r: 12, wobble: 0.4 })
    for (const [lat, lon] of COOL) p.blob({ color: '#d98148', lat, lon, r: 7.5, wobble: 0.25 })
    for (const [lat, lon, r] of [[35, 105, 4], [-12, -62, 5], [-52, 172, 4], [44, -70, 3]]) p.blob({ color: '#d98148', lat, lon, r, wobble: 0.3 })
  },
  sky: { paper: '#fff6dc', scribble: '#ffc857', amount: 0.5 },
  face: { at: [10, 0], width: 66, lashes: false, ink: '#625d66', cheeks: '#f3a043' },
  speaker: SUN,
  spaceExtras(k, r) {
    // Rays everywhere except in front of his face; they turn slowly around it.
    const face = new Vector3(0, Math.sin(0.17), Math.cos(0.17)), up = new Vector3(0, 1, 0), d = new Vector3(), dirs: Vector3[] = []
    for (let i = 0; i < 44; i++) {
      const y = 1 - (2 * (i + 0.5)) / 44, q = Math.sqrt(1 - y * y), t = i * 2.39996
      d.set(Math.cos(t) * q, Math.sin(t) * q, y) // y runs along the face axis
      if (y < 0.5) dirs.push(d.clone())
    }
    const rays = k.many(k.cone(r * 0.058, 1, '#fff').geometry, dirs.length, '#ffffff', (i, o) => {
      o.position.copy(dirs[i]).multiplyScalar(r * 0.985)
      o.quaternion.setFromUnitVectors(up, dirs[i])
      o.scale.set(1, r * (i % 2 ? 0.28 : 0.5), 1)
      return i % 2 ? '#f3a043' : '#ffd21f'
    })
    const turn = k.group(rays), object = k.group(turn)
    object.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), face)
    return { object, update: (dt) => void (turn.rotation.z += dt * 0.06) }
  },
  tune: { bpm: 108, root: 55, scale: 'lydian', lead: 'wobble', drums: 'bouncy', melody: '0 . 2 4 7 - . . 6 . 4 3 4 - . . 0 . 2 4 7 . 9 . 8 - 7 - - . . .', bass: '0 1 0 4' },
  land: [55, 150],
  treat: {
    name: { en: 'sunny peach', bg: 'слънчева праскова' },
    build(k) {
      const cheek = k.at(k.ball(0.24, '#e9806e', A), 0.12, 0.02, 0.15)
      const leaf = k.at(k.ball(0.15, '#7fb93e', A), 0.13, 0.4, 0, 0, 0, 0.4)
      leaf.scale.set(1.4, 0.35, 0.7)
      return k.group(k.ball(0.34, '#f3a043', { ...A, lumpy: 0.1 }), cheek, leaf)
    },
  },
  gem: { name: { en: 'Sunstone', bg: 'Слънчев камък' }, color: '#e9577f' },
  arrival: [
    { who: SUN, mood: 'sad', text: { en: 'Aaa… CHOO! Oh no. That was me. I sneezed all the hearts away. Even mine!', bg: 'Аааа… ПЧИХУ! Олеле. Това бях аз. Издухах всички сърца. Даже моето!' } },
    { who: GIRL, text: { en: 'Bless you! Don’t be sad. I’ll find your heart.', bg: 'Наздраве! Не тъжи. Ще ти намеря сърцето.' } },
    { who: SUN, mood: 'sad', text: { en: 'Hurry! A grey Sun looks like a boiled potato.', bg: 'По-бързо! Сивото слънце прилича на варен картоф.' } },
  ],
  restored: [
    { who: SUN, mood: 'joy', text: { en: 'My heart! I’m shining! Quick, everybody, look at me!', bg: 'Сърцето ми! Пак грея! Бързо, всички да ме гледат!' } },
    { who: SUN, mood: 'happy', text: { en: 'Thank you, {name}. Next time I sneeze, I’ll use a very big tissue.', bg: 'Благодаря ти, {name}. Другия път ще кихам в много, много голяма кърпичка.' } },
  ],
  chatter: {
    before: [
      { en: 'Is something tickling me? Don’t look at me like that! Ah…', bg: 'Гъделичка ли ме нещо? Не ме гледай така! Аа…' },
      { en: 'I’m grey! GREY! Has anyone seen a yellow crayon?', bg: 'Аз съм сиво! СИВО! Някой да е виждал жълт пастел?' },
      { en: 'A million Earths could fit inside me. And not one tissue.', bg: 'В мен се побират един милион Земи. И нито една носна кърпичка.' },
    ],
    after: [
      { en: 'I’m the biggest star here. Also the only one.', bg: 'Аз съм най-голямата звезда наоколо. И единствената.' },
      { en: 'Sunglasses on, please. I’m brilliant today.', bg: 'Сложи си слънчевите очила, моля. Днес съм просто блестящо!' },
      { en: 'My light needs eight minutes to reach Earth. It stops for snacks.', bg: 'Светлината ми пътува до Земята осем минути. Спира по пътя да хапне.' },
    ],
  },
  activities: [
    {
      id: 'pancakes', kind: 'stage', at: [-42, 32], controls: ['go'],
      title: { en: 'Sunspot Pancakes', bg: 'Слънчеви палачинки' },
      how: { en: 'Press when the pancake turns golden. Flip it!', bg: 'Щом палачинката стане златиста, натисни и я обърни!' },
      prompt: { en: 'Cook', bg: 'Готви' },
      praise: [
        { en: 'A tasty start! The bin liked them too.', bg: 'Вкусно начало! И на кофата ѝ хареса.' },
        { en: 'What a stack! Chef Freckle is wiping away a tear.', bg: 'Каква купчина! Луничка си бърше сълзите.' },
        { en: 'Pancake Queen of the whole Sun!', bg: 'Ти си кралицата на палачинките!' },
      ],
      start: pancakes,
    },
    {
      id: 'icecream', kind: 'surface', at: CART, controls: ['move', 'jump'],
      title: { en: 'Melty Express', bg: 'Сладоледен експрес' },
      how: { en: 'Bring the ice cream before it melts! It freezes again on the brown spots with snowflakes.', bg: 'Занеси сладоледа, преди да се разтопи! На кафявите петна със снежинки той пак замръзва.' },
      prompt: { en: 'Deliver ice cream', bg: 'Разнасяй сладолед' },
      praise: [
        { en: 'Drippy, sticky and very brave!', bg: 'Капещо, лепкаво и много смело!' },
        { en: 'Cool work! Pinko can’t feel his feet. He loves it!', bg: 'Ледена работа! Пинко не си усеща краката. Във възторг е!' },
        { en: 'Fastest scoops in the solar system!', bg: 'Ти си най-бързата сладоледаджийка в Слънчевата система!' },
      ],
      start: (a) => icecream(a, cast),
    },
  ],
  build(w) {
    const { kit: k } = w
    const beach: [number, number, number] = [...PINKO_AT, 13], camp: [number, number, number] = [-43, 37, 14]
    const avoid: [number, number, number][] = [beach, camp, [25, 176, 9], [-36, -20, 12], [-31, 0, 13], [-60, -130, 9], [...CART, 15], ...COOL.map(([a, b]): [number, number, number] => [a, b, 9])]

    // --- scenery, repeated with instancing ---
    const spots = (n: number, more: Parameters<typeof w.scatter>[2] = {}) => {
      const s = w.scatter(n, () => k.group(), { avoid, ...more })
      s.forEach((o) => o.removeFromParent())
      return s
    }
    const tufts = spots(46, { minScale: 0.7, maxScale: 1.5 })
    const flames: [string, number, number, number][] = [['#f3a043', 1.1, 0, 0], ['#ffe766', 0.75, 0.42, -0.3], ['#e9806e', 0.65, -0.4, 0.3]]
    for (const [c, size, x, tilt] of flames) {
      const outline = [[0, -0.1], [0.3, 0.05], [0.4, 0.35], [0.33, 0.7], [0.16, 1.1], [0, 1.6]].map(([r, y]): [number, number] => [r * size, y * size])
      w.root.add(k.many(bakeTogether(k.at(k.lathe(outline, c), x, 0, 0, 0, 0, tilt)), tufts.length, c, like(tufts), { sway: 0.1 }))
    }

    const flowers = spots(18, { minScale: 0.85, maxScale: 1.3, solid: 0.2 })
    const petals = Array.from({ length: 9 }, (_, i) => {
      const t = (i / 9) * Math.PI * 2, m = k.at(k.ball(0.26, '#fff'), Math.cos(t) * 0.46, 1.9 + Math.sin(t) * 0.46, 0.1, 0, 0, t)
      m.scale.set(1.25, 0.72, 0.4)
      return m
    })
    const middle = k.at(k.ball(0.36, '#fff'), 0, 1.9, 0.16)
    middle.scale.z = 0.5
    const leaves = [-1, 1].map((s) => {
      const m = k.at(k.ball(0.28, '#fff'), s * 0.26, 0.6 + s * 0.12, 0, 0, 0, s * 0.5)
      m.scale.set(1.2, 0.3, 0.7)
      return m
    })
    for (const [geo, c] of [[bakeTogether(...petals), '#ff9f2e'], [bakeTogether(middle), '#7a4a2b'], [bakeTogether(k.cyl(0.06, 0.08, 1.9, '#fff'), ...leaves), '#7fb93e']] as const) w.root.add(k.many(geo, flowers.length, c, like(flowers), { sway: 0.035 }))

    // --- flare loops, like croquet hoops ---
    const loops: [number, number, number, number, number][] = [[-60, -130, 3, 3.3, 40], [40, -60, 1.8, 4.2, 20], [15, -150, 2, 3.6, 80], [-42, 178, 1.7, 3.2, 100], [33, 137, 2, 3.7, 10]]
    for (const [lat, lon, half, tall, turn] of loops) {
      const arch = (s: number, r: number, c: string) => k.tube([[-half * s, -0.5, 0], [-half * s * 1.05, tall * 0.5 * s, 0], [-half * 0.55 * s, tall * 0.93 * s, 0], [half * 0.55 * s, tall * 0.93 * s, 0], [half * s * 1.05, tall * 0.5 * s, 0], [half * s, -0.5, 0]], r, c, { sway: 0.012 })
      const g = w.place(k.group(arch(1, 0.42, '#f3a043'), arch(0.76, 0.17, '#e9806e')), lat, lon, { heading: turn })
      g.updateMatrixWorld()
      for (const s of [-1, 1]) w.solid(g.localToWorld(new Vector3(s * half, 0, 0)), 0.5, tall)
    }
    w.gem(2, -60, -130, { h: 3.7, hint: { en: 'Something sparkles above the biggest fire loop. Hop on the puffing hole below it!', bg: 'Нещо блещука над най-голямата огнена дъга. Скочи върху пухтящата дупка под нея!' } })

    // The hot puff under the biggest loop throws her up to the gem.
    const vent = w.place(makeVent(k, '#e9577f'), -60, -130)
    const mouth = w.point(-60, -130, 0.6)
    let push = 0
    w.onUpdate((dt, t) => {
      push = Math.max(0, push - dt * 3)
      vent.scale.set(1 + push * 0.3, 1 + Math.sin(t * 5) * 0.08 - push * 0.4, 1 + push * 0.3)
    })
    w.every(0.7, () => w.puff(mouth, '#ffb74d', 3, 0.35))
    w.trigger(mouth, 1.2, () => {
      push = 1
      w.player.launch(13.5)
      w.audio.play('boing')
      w.puff(mouth, '#e9806e', 16, 0.5)
    })

    // --- giant sunglasses somebody dropped ---
    const glasses = k.group()
    for (const s of [-1, 1]) {
      const lens = k.at(k.ball(1.2, '#3f94d6'), s * 1.75, 0.12, 0)
      lens.scale.set(1, 0.22, 0.85)
      const rim = k.at(k.ring(1.22, 0.16, '#d98148'), s * 1.75, 0.16, 0, Math.PI / 2, 0, 0)
      rim.scale.y = 0.86
      glasses.add(lens, rim, k.tube([[s * 2.95, 0.2, 0], [s * 3.1, 0.22, -1.6], [s * 2.8, 0.05, -3.2]], 0.15, '#d98148'))
    }
    glasses.add(k.tube([[-0.62, 0.2, 0], [0, 0.5, 0], [0.62, 0.2, 0]], 0.15, '#d98148'))
    w.place(glasses, 25, 176, { heading: 150 })
    w.gem(0, 25, 176, { h: 0.3, hint: { en: 'Somebody left their giant sunglasses lying around…', bg: 'Някой си е забравил огромните слънчеви очила…' } })

    // --- beach corner ---
    const towel = k.group(k.at(k.box(2.2, 0.16, 3.4, '#c92fa0'), 0, 0.04, 0.4))
    for (const z of [-0.8, 0.4, 1.6]) towel.add(k.at(k.box(2.24, 0.17, 0.32, '#fff8e8'), 0, 0.045, z))
    w.place(towel, ...PINKO_AT, { heading: -70 })
    const umbrella = k.group(k.cyl(0.07, 0.07, 3.4, '#fff8e8'), k.at(k.cone(2, 0.85, '#c92fa0', { sides: 8 }), 0, 2.85, 0), k.at(k.ball(0.16, '#ffd21f'), 0, 3.75, 0))
    w.place(k.group(k.at(umbrella, 0, 0, 0, 0.1, 0, 0.16)), PINKO_AT[0] - 4, PINKO_AT[1] + 7, { solid: 0.25 })
    const bucket = k.group(k.cyl(0.42, 0.3, 0.6, '#3f94d6'), k.at(k.ball(0.38, '#ffe9a8'), 0, 0.55, 0), k.at(k.capsule(0.05, 0.7, '#e9806e'), 0.15, 0.95, 0, 0, 0, -0.35))
    w.place(bucket, PINKO_AT[0] + 6, PINKO_AT[1] + 6, { solid: 0.4 })
    w.place(k.tree({ style: 'palm', h: 4 }), PINKO_AT[0] - 9, PINKO_AT[1] - 5, { solid: 0.3 })

    // --- ice cream cart ---
    const cart = makeCart(k)
    w.place(cart.object, CART[0] + 9, CART[1], { heading: 180, solid: 1.35 })
    w.onUpdate((dt) => cart.face.update(dt))

    // --- pancake kitchen ---
    const pan = k.group(k.at(k.cyl(1.7, 1.8, 0.2, '#8a4f2c', { press: 0.25 }), 0, -0.05, 0), k.at(k.ring(1.68, 0.11, '#d98148'), 0, 0.17, 0, Math.PI / 2, 0, 0), k.at(k.capsule(0.16, 1.3, '#d98148'), 0, 0.12, -2.4, Math.PI / 2, 0, 0), k.at(k.cyl(0.85, 0.9, 0.2, '#ffc45e'), 0.2, 0.16, 0.1))
    w.place(pan, -37, 26, { heading: 20 })
    const stack = k.group(k.cyl(0.95, 0.65, 0.14, '#3f94d6'))
    for (let i = 0; i < 5; i++) stack.add(k.at(k.cyl(0.72, 0.76, 0.19, i % 2 ? '#ffc45e' : '#f3a043'), Math.sin(i * 2) * 0.07, 0.14 + i * 0.19, 0))
    stack.add(k.at(k.box(0.3, 0.14, 0.3, '#ffe766'), 0, 1.15, 0, 0, 0.4, 0.1))
    w.place(stack, -51, 36, { solid: 0.8 })

    // --- characters ---
    const chef = makeChef(k), pinko = makePinko(k)
    cast = { chef, pinko }
    w.npc({
      object: chef.object, face: chef.face, at: CHEF_AT, heading: -60, speaker: CHEF, solid: 0.8,
      lines: () => [
        { who: CHEF, text: { en: 'A pancake is not food. A pancake is ART.', bg: 'Палачинката не е храна. Палачинката е ИЗКУСТВО.' } },
        w.isDone('pancakes')
          ? { who: CHEF, mood: 'wow', text: { en: 'One pancake is stuck on the Sun’s forehead. We don’t talk about it.', bg: 'Една палачинка още е залепена на челото на Слънцето. Не говорим за това.' } }
          : { who: CHEF, mood: 'joy', text: { en: 'Golden! Not pale. Not black. GOLDEN. I cried once.', bg: 'Златиста! Не бледа. Не черна. ЗЛАТИСТА. Веднъж чак се разплаках.' } },
      ],
    })
    w.npc({
      object: pinko.object, face: pinko.face, at: PINKO_AT, heading: -70, speaker: PINKO, solid: 0.55,
      lines: [
        { who: PINKO, text: { en: 'I booked a beach holiday. It is… a bit warm. I’m FINE.', bg: 'Резервирах си почивка на море. Малко е… топличко. Нищо ми няма. НИЩО!' } },
        { who: PINKO, mood: 'dizzy', text: { en: 'My sunscreen is factor one million. It’s not enough.', bg: 'Мажа се с крем с фактор един милион. Не стига.' } },
      ],
    })

    // --- the feather that should not be touched ---
    const gem = w.gem(1, -47, -22, { hidden: true, hint: { en: 'What happens if you tickle the Sun with a feather?', bg: 'Какво ли ще стане, ако погъделичкаш Слънцето с перо?' } })
    const vane: [number, number][] = [[0, 0.7], [0.42, 1.05], [0.3, 1.2], [0.6, 1.6], [0.45, 1.75], [0.62, 2.3], [0.4, 2.9], [0, 3.3], [-0.4, 2.85], [-0.55, 2.3], [-0.42, 1.8], [-0.52, 1.5], [-0.28, 1.25], [-0.36, 1]]
    const barbs = [0, 1, 2, 3, 4, 5].map((i) => k.at(k.capsule(0.07, 0.3, '#fff'), (i % 2 ? 1 : -1) * 0.2, 1.3 + i * 0.28, 0, 0, 0, i % 2 ? -0.8 : 0.8))
    const plume = k.group(k.mesh(bakeTogether(...barbs.map((b) => (b.scale.z = 4, b))), '#f58fb0', A), k.cutout(vane, 0.12, '#c92fa0', { ...A, glow: '#ffffff' }), k.tube([[0, -0.2, 0], [0.05, 1.2, 0], [0, 2.9, 0]], 0.08, '#fff8e8', { ...A, taper: 0.6 }))
    const feather = w.place(k.group(k.at(plume, 0, 0, 0, 0, 0, -0.2)), -36, -21, { heading: 180, solid: 0.3 })
    let wiggle = 0.12
    w.onUpdate((_dt, t) => void (plume.rotation.z = -0.2 + Math.sin(t * (wiggle > 0.2 ? 24 : 2.2)) * wiggle))
    const tickle = w.interact(feather, 2.8, T.tickle, () => {
      tickle.enabled = false
      wiggle = 0.35
      w.audio.play('giggle')
      void w.say({ who: SUN, mood: 'silly', text: { en: 'Hee hee… no… not there… Ah… aah…', bg: 'Хи-хи… не… не там… Аа… ааа…' } }).then(() => {
        w.planetFace.setMood('wow')
        w.audio.play('sneeze')
        w.after(0.45, () => {
          w.planetFace.setMood('sneeze')
          w.toast(T.choo)
          w.shake(1)
          w.confetti(w.point(-30, -10, 1.5), undefined, 70, 1.6)
          w.player.launch(16)
          gem.reveal()
          wiggle = 0.12
        })
        w.after(1.5, () => w.planetFace.setMood('wow'))
        w.after(2.6, () => {
          w.planetFace.setMood(w.isRestored() ? 'happy' : 'sad')
          tickle.enabled = true
        })
      })
    })

    for (const [lat, lon] of COOL) w.trigger(w.point(lat, lon), 2.75, () => {
      w.audio.play('sparkle')
      w.puff(w.player.position, '#8fd0ef', 10)
    })
  },
}
export default world
