import { type Object3D, Vector3 } from 'three'
import type { WorldDef } from '../../game/api'
import { GIRL, type Speaker } from '../../game/ui'
import { buildTower, cloudHop } from './clouds'
import { bottleTree, C, CLOUD, FACE, handMirror, lipstick, poodle, puffGeometry, tiara, volcano } from './parts'
import { perfume } from './perfume'

const VENUS: Speaker = { name: { en: 'Venus', bg: 'Венера' }, color: '#e0679e', face: FACE, voice: 270 }
const FIFI: Speaker = { name: { en: 'Fifi the cloud poodle', bg: 'Облачната пуделка Фифи' }, color: '#f29ac0', face: { eyes: 'dot', cheeks: '#f7a8c8' }, voice: 560 }
const BUBU: Speaker = { name: { en: 'Bubu the volcano', bg: 'Вулканчето Бубу' }, color: C.coral, face: { eyes: 'dot', cheeks: '#f7b0a0' }, voice: 420 }

const VOLCANOES: [number, number][] = [[48, -60], [-20, 150], [10, -160], [-55, -90], [62, 40]]
const BUBU_AT = [-40, 75] as const, PILLOW = [-60, -40] as const, MIRROR = [-16, 45] as const

const world: WorldDef = {
  id: 'venus',
  radius: 17,
  sky: { paper: '#fff1e6', scribble: '#f4a9c4', amount: 0.55 },
  paint(p) {
    p.fill(C.apricot)
    p.band({ color: C.cream, from: 52, to: 64 })
    p.band({ color: C.peach, from: -38, to: -26 })
    p.blob({ color: C.rose, lat: -25, lon: 30, r: 16 })
    p.blob({ color: C.rose, lat: 40, lon: -125, r: 13 })
    p.blob({ color: C.lilac, lat: 55, lon: 75, r: 15 })
    p.blob({ color: C.lilac, lat: -45, lon: -140, r: 20 })
    p.blob({ color: C.cream, lat: 75, lon: -30, r: 18, wobble: 0.55 })
    p.blob({ color: C.cream, lat: 0, lon: 130, r: 14, wobble: 0.55 })
    p.blob({ color: C.cream, lat: -70, lon: 40, r: 22, wobble: 0.55 })
    // Lipstick kisses: she signs everything.
    for (const [lat, lon] of [[37, 112], [-35, -20], [10, 170], [-55, 110]]) {
      p.blob({ color: C.magenta, lat: lat + 1.7, lon: lon - 2.2, r: 3.4, squash: 1.5, wobble: 0.1, line: false })
      p.blob({ color: C.magenta, lat: lat + 1.7, lon: lon + 2.2, r: 3.4, squash: 1.5, wobble: 0.1, line: false })
      p.blob({ color: C.magenta, lat: lat - 1.6, lon, r: 3.8, squash: 1.9, wobble: 0.1, line: false })
      p.blob({ color: C.cream, lat: lat + 0.2, lon, r: 1, squash: 5, wobble: 0.1, line: false })
    }
  },
  face: { at: [18, 0], width: 60, ...FACE },
  speaker: VENUS,
  spaceExtras(kit, r) {
    // Cloud hairdo with a tiara, and clouds that go round the wrong way.
    const curls: [number, number, number, number][] = []
    for (let i = 0; i < 15; i++) {
      const a = Math.PI * (0.02 + (i / 14) * 0.96), b = i % 2 ? 0.3 : 0
      curls.push([Math.cos(a) * r * 0.98, r * (0.34 + b * 0.3) + Math.sin(a) * r * 0.62, -r * (0.18 + b * 0.5), r * (0.21 + (i % 3) * 0.03)])
    }
    curls.push([-r * 0.34, r * 1.02, 0, r * 0.26], [r * 0.34, r * 1.02, 0, r * 0.26], [0, r * 1.12, -r * 0.1, r * 0.3])
    const crown = kit.at(tiara(kit, r * 0.3), 0, r * 1.08, r * 0.28)
    const orbit = kit.many(puffGeometry(CLOUD), 6, '#ffffff', (i, o) => {
      const a = (i / 6) * Math.PI * 2
      o.position.set(Math.cos(a) * r * 1.42, Math.sin(i * 2.4) * r * 0.32 - r * 0.15, Math.sin(a) * r * 1.42)
      o.rotation.y = -a + Math.PI / 2
      o.scale.setScalar(r * 0.22)
      return i % 2 ? '#fbd3e2' : '#fffaf0'
    })
    return {
      object: kit.group(kit.mesh(puffGeometry(curls), C.cream, { press: 0.12 }), crown, orbit),
      update: (dt) => void (orbit.rotation.y -= dt * 0.35),
    }
  },
  tune: { bpm: 96, root: 58, scale: 'lydian', lead: 'flute', drums: 'bouncy', melody: '4 - 3 4 7 - . . 6 4 3 - 1 . . . 2 3 4 - 8 7 4 - 3 . 1 3 0 - . .', bass: '0 1 0 4' },
  land: [52, 165],
  treat: {
    name: { en: 'peach', bg: 'праскова' },
    build(k) {
      const o = { always: true }
      const leaf = k.at(k.ball(0.14, '#6fae3a', o), 0.16, 0.38, 0, 0, 0, 0.4)
      leaf.scale.set(1.3, 0.4, 0.8)
      return k.group(k.mesh(puffGeometry([[-0.1, 0, 0, 0.29], [0.1, 0, 0, 0.29]]), '#f79a6b', { ...o, glow: '#f06fa8' }), leaf, k.at(k.cyl(0.03, 0.03, 0.16, '#7a4a2b', o), 0, 0.25, 0))
    },
  },
  gem: { name: { en: 'Rose Diamond', bg: 'Розов диамант' }, color: '#ff7fc4' },
  arrival: [
    { who: VENUS, mood: 'sad', text: { en: 'Darling, don’t look! My heart flew away and now I’m GREY. Grey is so last year!', bg: 'Съкровище, не ме гледай! Сърцето ми отлетя и сега съм СИВА. Сивото е толкова демоде!' } },
    { who: GIRL, text: { en: 'You’re still pretty. A bit like a dust bunny.', bg: 'Пак си хубава. Само малко приличаш на кълбо прах.' } },
    { who: VENUS, mood: 'wow', text: { en: 'A DUST BUNNY?! Quick, find my heart! Mix my perfume, climb my clouds!', bg: 'КЪЛБО ПРАХ?! Бързо, намери сърцето ми! Забъркай ми парфюм, изкачи облаците ми!' } },
  ],
  restored: [
    { who: VENUS, mood: 'joy', text: { en: 'Pink! Peach! Sparkle! I am FABULOUS again! Kisses, {name}! Mwah!', bg: 'Розово! Прасковено! Блясък! Пак съм РАЗКОШНА! Целувки, {name}! Цмок!' } },
    { who: FIFI, mood: 'joy', text: { en: 'And her curls are bouncing again. I may cry.', bg: 'И къдриците ѝ пак подскачат. Ще се разплача.' } },
  ],
  chatter: {
    before: [
      { en: 'I spin backwards. Forwards is so ordinary, darling.', bg: 'Въртя се наобратно. Напред се въртят всички, съкровище.' },
      { en: 'Is that a wrinkle? Oh no, it’s a crater. Phew. No, not phew!', bg: 'Това бръчка ли е? А, кратер. Уф. Не, никакво „уф“!' },
      { en: 'I’m the hottest planet of all! And not one ice cream.', bg: 'Аз съм най-горещата планета! И никакъв сладолед.' },
    ],
    after: [
      { en: 'Here the Sun comes up in the west. I like to surprise it.', bg: 'Тук Слънцето изгрява от запад. Обичам да го изненадвам.' },
      { en: 'My day is longer than my year. Plenty of time to do my lashes.', bg: 'Денят ми е по-дълъг от годината ми. Тъкмо имам време за миглите.' },
      { en: 'Autograph? Of course! …Oh, you didn’t ask. Have one anyway.', bg: 'Автограф? Разбира се! …А, не си искала? Ето ти един все пак.' },
    ],
  },
  activities: [perfume, cloudHop],
  build(w) {
    const { kit } = w
    buildTower(w)

    // --- scenery ---
    const avoid: [number, number, number][] = [...VOLCANOES.map(([a, b]): [number, number, number] => [a, b, 9]), [-8, -95, 26], [6, 72, 11], [34, 135, 9], [...BUBU_AT, 12], [BUBU_AT[0], BUBU_AT[1] + 17, 8], [MIRROR[0] - 6, MIRROR[1] - 3, 8], [...PILLOW, 9], [...MIRROR, 10]]
    const craters = VOLCANOES.map(([lat, lon], i) => {
      const v = volcano(kit, (['happy', 'sleepy', 'wow'] as const)[i % 3])
      w.place(v.object, lat, lon, { heading: i * 80, solid: 1.45 })
      return { v, top: w.point(lat, lon, 3) }
    })
    let turn = 0
    w.every(0.7, () => {
      const c = craters[turn++ % craters.length]
      w.puff(c.top, C.rose, 5, 0.4)
      void w.tween(0.5, (k) => c.v.foam.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.3))
    })
    w.scatter(13, (i) => bottleTree(kit, i), { avoid, solid: 0.8, minScale: 0.85, maxScale: 1.35 })
    w.scatter(5, () => lipstick(kit), { avoid, solid: 0.6, minScale: 0.9, maxScale: 1.4 })
    // Curls along the hairline, and little fluff everywhere.
    const spots: Object3D[] = []
    w.scatter(26, () => (spots.push(kit.group()), spots[spots.length - 1]), { avoid, minScale: 0.7, maxScale: 1.3 })
    for (let i = 0; i < 16; i++) {
      const lon = -128 + i * 16
      if (Math.abs(lon + 60) < 14 || Math.abs(lon - 40) < 14) continue
      spots.push(w.place(kit.group(), 57 + (i % 3) * 4, lon, { heading: i * 50, scale: 1.7 + (i % 2) * 0.5, solid: 0.8 }))
    }
    w.root.add(kit.many(puffGeometry([[0, 0.3, 0, 0.42], [0.46, 0.2, 0.05, 0.32], [-0.44, 0.22, 0, 0.34], [0.1, 0.62, 0, 0.28]]), spots.length, '#ffffff', (i, o) => {
      o.position.copy(spots[i].position)
      o.quaternion.copy(spots[i].quaternion)
      o.scale.copy(spots[i].scale)
      return ['#fffaf0', '#fbd3e2', '#e6d8f7'][i % 3]
    }))
    spots.forEach((s) => s.removeFromParent())
    // High clouds drift westwards, like everything stylish here.
    const drift = kit.many(puffGeometry(CLOUD), 9, '#ffffff', (i, o) => {
      w.shape.point(-50 + i * 13, i * 137.5, 8 + (i % 3) * 1.6, o.position)
      o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), w.shape.up(o.position))
      o.scale.setScalar(1.7 + (i % 3) * 0.4)
      return i % 2 ? '#fbd3e2' : '#fffaf0'
    })
    w.root.add(drift)
    w.onUpdate((dt) => void (drift.rotation.y -= dt * 0.03))

    // The dressing table at the perfume game.
    const bottle = bottleTree(kit, 0)
    bottle.scale.setScalar(0.62)
    const table = kit.group(
      kit.cyl(0.3, 0.7, 0.95, C.gold), kit.at(kit.cyl(1.5, 1.5, 0.22, C.magenta), 0, 0.95, 0), kit.at(bottle, 0.1, 1.17, 0.35),
      kit.at(kit.ring(1.05, 0.15, C.gold), 0, 2.55, -0.65), kit.at(kit.cyl(1, 1, 0.1, C.glass, { press: -0.1 }), 0, 2.55, -0.7, Math.PI / 2),
      kit.at(kit.ball(0.24, '#e2453a'), -0.85, 1.4, 0.45), kit.at(kit.ball(0.22, '#f7e233'), 0.95, 1.38, 0.5),
    )
    w.place(table, 8, 72, { heading: 0, solid: 1.5 })

    // --- gem 0: behind the giant hand mirror ---
    const mirror = handMirror(kit)
    w.place(mirror, MIRROR[0], MIRROR[1], { heading: 25, solid: 0.45 })
    w.gem(0, MIRROR[0] - 6, MIRROR[1] - 3, { hint: { en: 'Venus never stays far from her mirror. Look behind it!', bg: 'Венера не се дели от огледалото си. Надникни зад него!' } })
    w.interact(mirror, 2.8, { en: 'Look in the mirror', bg: 'Огледай се' }, () => {
      w.audio.play('sparkle')
      w.toast({ en: 'GORGEOUS!', bg: 'РАЗКОШНА СИ!' })
      w.puff(w.point(MIRROR[0], MIRROR[1], 3.4), C.gold, 16)
    })

    // --- Fifi ---
    const dog = poodle(kit)
    w.onUpdate((_, t) => {
      dog.tail.rotation.z = Math.sin(t * 9) * 0.45
      dog.head.rotation.z = Math.sin(t * 1.7) * 0.08
    })
    w.npc({
      object: dog.object, face: dog.face, at: [34, 135], heading: 45, speaker: FIFI,
      lines: () => [w.isRestored()
        ? { who: FIFI, mood: 'joy', text: { en: 'Your braids! So long! May I fluff them? Just a tiny bit?', bg: 'Какви дълги плитки! Може ли да ги бухна? Съвсем мъничко?' } }
        : { who: FIFI, text: { en: 'One thousand and two curls. I counted. Twice. Don’t sneeze.', bg: 'Хиляда и две къдрици. Броих ги. Два пъти. Само не кихай!' } }],
    })

    // --- Bubu and gem 1 ---
    const gem = w.gem(1, BUBU_AT[0], BUBU_AT[1] + 17, { hidden: true, hint: { en: 'Someone down south has sparkly hiccups.', bg: 'Някой на юг хълца много лъскаво.' } })
    const b = volcano(kit, 'wow', true), crater = w.point(BUBU_AT[0], BUBU_AT[1], 3.1)
    let tickles = gem.found ? 4 : 0, jolt = 0
    const hic = (size: number) => {
      jolt = 1
      w.audio.play('squeak', 1.4 - size * 0.12)
      w.puff(crater, C.rose, 6 + size * 8, 0.3 + size * 0.1)
    }
    w.every(3.2, () => tickles < 4 && jolt <= 0 && w.player.position.distanceTo(crater) < 14 && hic(0))
    w.onUpdate((dt) => {
      jolt = Math.max(0, jolt - dt * 2)
      const s = Math.sin(jolt * 14) * jolt * 0.16
      b.object.scale.set(1.2 - s, 1.2 + s, 1.2 - s)
      b.foam.position.y = 2.3 + jolt * 0.4
    })
    w.npc({
      object: b.object, face: b.face, at: [...BUBU_AT], heading: 330, speaker: BUBU, solid: 1.6, label: { en: 'Tickle', bg: 'Гъделичкай' },
      lines: () => {
        if (tickles >= 4) {
          hic(1)
          return [{ who: BUBU, mood: 'joy', text: { en: 'Hee-hee, stop! There’s nothing left in there!', bg: 'Хи-хи, стига! Вътре вече няма нищо!' } }]
        }
        tickles++
        if (tickles === 1) return [{ who: BUBU, mood: 'wow', text: { en: 'Hic! I swallowed something sparkly. Hic! Tickle me!', bg: 'Хлъц! Глътнах нещо лъскаво. Хлъц! Погъделичкай ме!' } }]
        w.audio.play('giggle')
        hic(tickles)
        if (tickles < 4) return Promise.resolve()
        w.audio.play('burp')
        w.shake(0.4)
        gem.reveal()
        const to = gem.object.position.clone(), up = w.shape.up(to)
        void w.tween(0.9, (k) => {
          if (!gem.found) gem.object.position.lerpVectors(crater, to, k).addScaledVector(up, Math.sin(k * Math.PI) * 3)
        })
        return w.tween(1, () => {}).then(() => w.say({ who: BUBU, mood: 'joy', text: { en: 'HIC-BOOM! Oh, much better. Pardon me.', bg: 'ХЛЪЦ-БУМ! Ох, олекна ми! Извинявай.' } }))
      },
    })

    // --- gem 2: pillow trampoline ---
    const cushion: [number, number][] = [-1, 1].flatMap((s) => [[s * 1.15, s * 1.15], [0, s * 0.92], [-s * 1.15, s * 1.15], [-s * 0.92, 0]] as [number, number][])
    const pillow = kit.group(kit.at(kit.cutout(cushion, 0.08, '#f58fb8', { always: true, bevel: 0.3 }), 0, 0.32, 0, -Math.PI / 2), kit.at(kit.heart(0.42, C.magenta, { always: true, string: false, depth: 0.2 }), 0, 0.66, 0, -Math.PI / 2))
    const pg = kit.group(pillow, ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => kit.at(kit.ball(0.2, C.gold, { always: true }), x * 1.36, 0.32, z * 1.36)))
    w.place(pg, ...PILLOW, { heading: 30 })
    let squash = 0
    const middle = w.point(...PILLOW)
    w.onUpdate((dt) => {
      squash = Math.max(0, squash - dt * 2)
      pillow.scale.y = 1 - Math.sin(squash * 9) * squash * 0.5
      const p = w.player
      if (squash > 0.6 || p.height > 0.6 || p.position.distanceTo(middle) > 1.6) return
      squash = 1
      p.launch(15.5)
      w.audio.play('boing', 1.1)
      w.puff(p.position, '#fbd3e2', 10)
    })
    w.gem(2, ...PILLOW, { h: 4.6, hint: { en: 'A pink pillow, a big bounce, and look up!', bg: 'Розова възглавничка, голям скок и поглед нагоре!' } })
  },
}
export default world
