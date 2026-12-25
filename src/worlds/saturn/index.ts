import { Group, type Object3D } from 'three'
import type { Surface, WorldDef } from '../../game/api'
import { GIRL, type Speaker } from '../../game/ui'
import { hoopla } from './hoopla'
import { C, donut, duck, hoop, HOOPS, hoopTree, hula, SATURN_FACE, saturnRings, topHat } from './props'
import { ringskate } from './ringskate'

const SATURN: Speaker = { name: { en: 'Saturn', bg: 'Сатурн' }, color: '#b8862b', face: SATURN_FACE, voice: 260 }
const TITAN: Speaker = { name: { en: 'Titan the butler', bg: 'Икономът Титан' }, color: '#e8963f', face: { eyes: 'dot' }, voice: 140 }
const QUACK: Speaker = { name: { en: 'Captain Quack', bg: 'Капитан Кряк' }, color: '#ffd21f', face: { eyes: 'dot' }, voice: 560 }
const A = { always: true } as const
const HALF = Math.PI / 2

function titan(w: Surface) {
  const { kit } = w, suit = '#e8963f'
  const face = kit.at(kit.face(1.1, 'happy', { eyes: 'dot', cheeks: '#f0766a' }, 0.77), 0, 1.12, 0)
  face.rotation.x = -0.12
  const tray = kit.group(kit.cyl(0.5, 0.42, 0.07, '#e6e9ef', A)), ring = hoop(kit, C.magenta, 0.26, 0.06)
  ring.position.y = 0.36
  ring.rotation.x = HALF
  tray.add(ring)
  tray.position.set(1.12, 1.34, 0.3)
  const bow = kit.group(
    kit.at(kit.cone(0.17, 0.34, C.dark, A), 0.34, 0, 0, 0, 0, HALF), kit.at(kit.cone(0.17, 0.34, C.dark, A), -0.34, 0, 0, 0, 0, -HALF), kit.ball(0.09, C.magenta, A),
  )
  bow.position.set(0, 0.56, 0.62)
  const g = kit.group(kit.at(kit.ball(0.75, suit, A), 0, 1.12, 0), face, tray, bow)
  g.add(kit.tube([[0.6, 0.9, 0.1], [0.9, 0.9, 0.2], [1.1, 1.2, 0.3]], 0.07, suit, A), kit.at(kit.ball(0.15, C.white, A), 1.12, 1.24, 0.3))
  g.add(kit.tube([[-0.6, 0.95, 0.1], [-0.95, 0.7, 0.2], [-0.72, 0.42, 0.42]], 0.07, suit, A), kit.at(kit.ball(0.15, C.white, A), -0.7, 0.42, 0.45))
  for (const s of [-1, 1]) {
    const shoe = kit.at(kit.ball(0.17, C.dark, A), s * 0.27, 0.12, 0.1)
    shoe.scale.set(1, 0.7, 1.5)
    g.add(kit.at(kit.cyl(0.06, 0.06, 0.4, C.dark, A), s * 0.27, 0.12, 0), shoe)
  }
  w.onUpdate((dt) => void (ring.rotation.z += dt * 3))
  w.npc({
    object: g, face, at: [-62, 36], heading: 0, speaker: TITAN, solid: 0.85,
    lines: () => w.isRestored()
      ? [{ who: TITAN, mood: 'dizzy', text: { en: 'Master is spinning again. I am dizzy just looking.', bg: 'Господарят пак се върти. Само го гледам и ми се завива свят.' } }]
      : [
          { who: TITAN, text: { en: 'Good day, miss. Master owns thousands of rings. I polish each one. I am on number six.', bg: 'Добър ден, госпожице. Господарят има хиляди пръстени. Лъскам ги един по един. Стигнал съм до шестия.' } },
          { who: TITAN, mood: 'wink', text: { en: 'A donut is just a ring you can eat. Do not tell Master.', bg: 'Поничката е пръстен, който се яде. Не казвайте на господаря.' } },
        ],
  })
}

function captainQuack(w: Surface) {
  const { kit } = w, tub = new Group()
  const bath = kit.lathe([[0, 0.2], [0.75, 0.22], [1.0, 0.55], [1.1, 1.0], [1.22, 1.04], [1.2, 1.12], [1.0, 1.1], [0.9, 0.85], [0, 0.85]], '#ffffff', { ...A, press: 0.1 })
  bath.scale.x = 1.4
  tub.add(bath)
  for (const [x, z] of [[-0.85, 0.5], [0.85, 0.5], [-0.85, -0.5], [0.85, -0.5]]) tub.add(kit.at(kit.ball(0.17, C.honey, A), x, 0.15, z))
  const { object: bird, face } = duck(kit)
  bird.scale.setScalar(1.25)
  tub.add(bird)
  const foam: [number, number, number, number][] = [[-0.95, 1.06, 0.35, 0.3], [-0.55, 1.05, 0.68, 0.26], [0.95, 1.08, 0.25, 0.33], [0.6, 1.02, 0.7, 0.24], [0.8, 1.05, -0.5, 0.3], [-0.8, 1.05, -0.45, 0.32]]
  for (const [x, y, z, r] of foam) tub.add(kit.at(kit.ball(r, '#e6f6ff', { ...A, id: 0.42, press: -0.1 }), x, y, z))
  // tap at the end of the bath
  tub.add(kit.tube([[1.6, 0.05, 0], [1.75, 1.1, 0], [1.6, 1.65, 0], [1.25, 1.5, 0]], 0.09, C.honey, A))
  const bubbles = Array.from({ length: 5 }, (_, i) => {
    const b = kit.ball(0.12 + (i % 3) * 0.05, '#cfeefb', { ...A, press: -0.2, glow: '#ffffff' })
    tub.add(b)
    return b
  })
  let wild = 0
  w.onUpdate((dt, t) => {
    wild = Math.max(0, wild - dt)
    bird.position.set(0, 0.72 + Math.sin(t * 2) * 0.05 + Math.abs(Math.sin(wild * 9)) * 0.6, 0)
    bird.rotation.z = Math.sin(t * 1.6) * 0.07 + Math.sin(wild * 14) * 0.2
    bubbles.forEach((b, i) => {
      const k = (t * 0.28 + i / 5) % 1
      b.position.set(Math.sin(i * 2.4 + t) * 0.8, 1.2 + k * 2.2, Math.cos(i * 2.4) * 0.45)
      b.scale.setScalar(Math.sin(k * Math.PI))
    })
  })
  const gem = w.gem(1, -52, -66, { hidden: true, hint: { en: 'Somebody in a bathtub splashes very hard…', bg: 'Някой в една вана пляска много силно…' } })
  w.npc({
    object: tub, face, at: [-66, -14], heading: 0, speaker: QUACK, solid: 1.45, turn: false,
    lines: async () => {
      if (w.isRestored() && gem.found) return w.say({ who: QUACK, text: { en: 'Quack! I tried the bath. Only his left toe fit.', bg: 'Кряк! Пробвах с ваната. Влезе само палецът на левия му крак.' } })
      await w.say({ who: QUACK, text: { en: 'Quack! I brought my bath. Planet goes in, planet floats. I just need more water.', bg: 'Кряк! Нося си ваната. Слагам планетата вътре и тя плува. Само още малко вода ми трябва.' } })
      if (gem.found) return
      wild = 1.4
      w.audio.play('quack')
      w.audio.play('splash')
      const at = tub.position.clone().addScaledVector(tub.position.clone().normalize(), 1.4)
      w.puff(at, '#cfeefb', 26, 0.4)
      gem.reveal()
      await w.say({ who: QUACK, mood: 'wow', text: { en: 'SPLASH! Oh. Something shiny jumped out. Over that way!', bg: 'ПЛЯС! Опа! Нещо лъскаво изхвръкна. Ей натам!' } })
    },
  })
}

const world: WorldDef = {
  id: 'saturn',
  radius: 18,
  paint(p) {
    p.fill(C.butter)
    p.band({ color: C.honey, from: 46, to: 58, wobble: 0.3 })
    p.band({ color: C.cream, from: 28, to: 36, wobble: 0.3 })
    p.band({ color: C.orange, from: 12, to: 18, wobble: 0.3 })
    p.band({ color: C.coral, from: -10, to: -2, wobble: 0.3 })
    p.band({ color: C.cream, from: -30, to: -18, wobble: 0.3 })
    p.band({ color: C.honey, from: -54, to: -40, wobble: 0.3 })
    p.blob({ color: C.cream, lat: 40, lon: -60, r: 7, squash: 1.6 })
    p.blob({ color: C.coral, lat: -42, lon: 110, r: 9, squash: 1.4 })
    p.blob({ color: C.lilac, lat: -84, lon: 0, r: 13 })
    // Saturn really has a six-sided storm on its north pole
    p.custom(C.lilac, (_d, lat, lon) => lat > 90 - 15.6 / Math.cos(((((lon % 60) + 60) % 60) - 30) * (Math.PI / 180)))
    p.custom('#d9c4f2', (_d, lat, lon) => lat > 90 - 8 / Math.cos(((((lon % 60) + 60) % 60) - 30) * (Math.PI / 180)))
  },
  sky: { paper: '#fbf6ee', scribble: '#c6b2e8', amount: 0.45 },
  face: { at: [22, 0], width: 56, ...SATURN_FACE },
  speaker: SATURN,
  spaceExtras(kit, r) {
    const { object, spin } = saturnRings(kit, r, [[1.34, 0.075, C.magenta], [1.5, 0.085, C.orange], [1.68, 0.09, C.cream], [1.86, 0.075, C.blue], [2.0, 0.05, C.lilac]], true)
    return {
      object,
      update(dt, t) {
        spin.rotation.y += dt * 0.08
        object.rotation.set(0.42 + Math.sin(t * 1.3) * 0.05, 0, 0.18 + Math.cos(t * 1.3) * 0.05)
      },
    }
  },
  tune: {
    bpm: 100, root: 62, scale: 'lydian', lead: 'bell', drums: 'soft',
    melody: '0 . 2 4 7 - 4 . 6 . 4 3 4 - . . 5 . 4 2 4 - 1 . 2 3 2 1 0 - . .', bass: '0 1 3 4',
  },
  land: [-40, 0],
  treat: { name: { en: 'donut', bg: 'поничка' }, build: donut },
  gem: { name: { en: 'Violet Sequin', bg: 'Виолетова пайета' }, color: '#9b6fd6' },
  arrival: [
    { who: SATURN, mood: 'sad', text: { en: 'Darling, don’t look! I’m grey. My heart is gone and my hips simply will not swing.', bg: 'Миличка, не гледай! Целият съм сив. Сърчицето ми го няма, а кръстът ми хич не иска да се върти.' } },
    { who: GIRL, text: { en: 'You still have very nice rings.', bg: 'Но пръстените ти пак са много хубави.' } },
    { who: SATURN, mood: 'wow', text: { en: 'Nice? NICE? They are MAGNIFICENT. Help me, and you may skate on them.', bg: 'Хубави ли? ХУБАВИ?! Великолепни са! Помогни ми и ще ти дам да караш кънки по тях.' } },
  ],
  restored: [
    { who: SATURN, mood: 'joy', text: { en: 'My heart! My hips! Round and round and round! Watch me, darling!', bg: 'Сърцето ми! Кръстът ми! Въртя се, въртя се и пак се въртя! Гледай ме, миличка!' } },
    { who: SATURN, mood: 'wink', text: { en: '{name}, you are now Official Best Hooper. Second best. After me.', bg: '{name}, от днес си Първа шампионка по обръчи! Е, втора. Първият съм аз.' } },
  ],
  chatter: {
    before: [
      { en: 'One cannot hula without a heart. One has tried.', bg: 'Без сърце обръч не се върти. Пробвах. Три пъти.' },
      { en: 'Grey is NOT my colour.', bg: 'Сивото изобщо не ми отива!' },
      { en: 'My rings are drooping. Don’t tell Jupiter.', bg: 'Пръстените ми провиснаха. Само не казвай на Юпитер.' },
    ],
    after: [
      { en: 'Put me in a big enough bath and I float. True!', bg: 'Ако ме сложиш в много голяма вана, ще плувам. Честна дума!' },
      { en: 'Admire me from the left. Now from the right.', bg: 'Възхищавай ми се отляво. А сега и отдясно.' },
      { en: 'Jupiter only has a belt. A BELT!', bg: 'Юпитер има само колан. КОЛАН!' },
    ],
  },
  activities: [ringskate, hoopla],
  build(w) {
    const { kit } = w

    // His rings hang in the sky all around: grey while he is sad, bright when his heart is back.
    const sky = saturnRings(kit, w.radius, [[1.95, 0.075, C.magenta], [2.13, 0.085, C.orange], [2.33, 0.09, C.cream], [2.52, 0.075, C.blue]], false)
    w.root.add(sky.object)
    w.onUpdate((_dt, t) => {
      const k = w.isRestored() ? 0.07 : 0.015
      sky.object.rotation.set(0.42 + Math.sin(t * 1.3) * k, 0, 0.18 + Math.cos(t * 1.3) * k)
    })

    // Game 1: a ramp that climbs up towards the rings, with a big hoop as its gate
    const ramp = kit.group()
    ;[C.magenta, C.cream, C.blue].forEach((c, i) => {
      const x = (i - 1) * 0.95
      ramp.add(kit.tube([[x, -0.9, 1.2], [x, 0.05, 3], [x, 1.5, 5.2], [x, 4.4, 7]], 0.45, c, { press: 0.1 }))
    })
    const gate = kit.at(kit.ring(2.3, 0.28, C.orange), 0, 2, 2.8)
    ramp.add(gate, kit.at(kit.star(0.6, '#ffd21f', A), 0, 4.6, 2.8))
    const [la1, lo1] = ringskate.at
    w.place(ramp, la1, lo1, { heading: 90 })
    for (const h of [3.6, 4.6, 5.6]) w.solid(w.point(la1, lo1 + h / (w.radius * 0.01745)), 1.2, 5)

    // Game 2: a proud pole with a stack of spare hoops
    const pole = kit.group(kit.cyl(0.95, 1.05, 0.3, C.plum), kit.cyl(0.13, 0.13, 2.7, '#a4622f'), kit.at(kit.ball(0.42, '#ffd21f', A), 0, 2.95, 0))
    const poleFace = kit.at(kit.face(0.58, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }, 0.43), 0, 2.95, 0)
    pole.add(poleFace)
    HOOPS.forEach((c, i) => pole.add(kit.at(kit.ring(0.72 - (i % 2) * 0.08, 0.15, c, A), 0.06 * Math.sin(i * 2), 0.46 + i * 0.29, 0.06 * Math.cos(i * 2), HALF)))
    const [la2, lo2] = hoopla.at
    w.place(pole, la2 - 1, lo2 - 21, { heading: 90, solid: 1 })
    w.onUpdate((dt) => poleFace.update(dt))

    // scenery
    const free: [number, number, number][] = [[la2 + 13, lo2, 29], [la1, lo1 + 12, 12], [-64, 10, 24], [40, 170, 10], [-5, 150, 9], [50, 55, 9], [-52, -66, 6], [88, 0, 9], [-15, 40, 8]]
    const rings: Object3D[] = []
    w.scatter(14, (i) => {
      const t = hoopTree(kit, i)
      rings.push(t.ring)
      return t.object
    }, { solid: 0.3, avoid: free })
    w.scatter(22, (i) => kit.rock(0.32, i % 2 ? '#ffffff' : C.ice, { seed: i + 1 }), { avoid: [[-64, 10, 18], [la2 + 13, lo2, 27]] })
    w.scatter(18, (i) => {
      const c = i % 2 ? C.coral : C.lilac
      return kit.tube([[0, -0.1, 0], [0.18, 0.25, 0], [-0.14, 0.5, 0.08], [0.16, 0.78, 0], [0, 1.0, -0.05]], 0.08, c, { taper: 0.5, sway: 0.06 })
    }, { avoid: free })
    w.onUpdate((dt) => rings.forEach((r, i) => (r.rotation.y += dt * (0.5 + (i % 3) * 0.25))))

    // hat tower
    const hats = kit.group(topHat(kit, 1.35))
    hats.add(kit.at(topHat(kit, 0.98, C.orange), 0.12, 1.42, 0, 0, 0, -0.1), kit.at(topHat(kit, 0.68, C.blue), 0.02, 2.46, 0, 0, 0, 0.14))
    const hatFace = kit.at(kit.face(1.5, 'sleepy', { eyes: 'dot', cheeks: '#f59ab0' }, 1.02), 0, 0.8, 0)
    hats.add(hatFace)
    w.place(hats, 40, 170, { heading: 200, solid: 1.5 })

    // fancy mirror
    const glass = kit.at(kit.ball(0.98, '#d6effb', { press: -0.1 }), 0, 1.75, 0)
    glass.scale.set(0.74, 1.12, 0.09)
    const frame = kit.at(kit.ring(1, 0.17, C.honey), 0, 1.75, 0)
    frame.scale.set(0.76, 1.12, 1)
    const mirrorFace = kit.at(kit.face(1.05, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }), 0, 1.8, 0.12)
    const mirror = kit.group(glass, frame, mirrorFace, kit.at(kit.heart(0.24, C.magenta, { face: false, string: false }), 0, 3.02, 0.05), kit.at(kit.cone(0.24, 0.7, C.honey), -0.45, 0, 0), kit.at(kit.cone(0.24, 0.7, C.honey), 0.45, 0, 0))
    w.place(mirror, -5, 150, { heading: 180, solid: 0.9 })
    w.interact(mirror, 2.8, { en: 'Look', bg: 'Погледни се' }, () => {
      mirrorFace.setMood('joy')
      w.audio.play('sparkle')
      w.player.pose = 'wave'
      w.confetti(mirror.position.clone().addScaledVector(mirror.position.clone().normalize(), 2.6), ['#ffd21f', '#f58fb0', '#ffffff'], 24, 0.7)
      w.toast({ en: 'Mirror says: magnificent!', bg: 'Огледалото казва: великолепна си!' })
      w.after(1.6, () => {
        w.player.pose = 'auto'
        mirrorFace.setMood('happy')
      })
    })

    // spare hoops lying about: try one on
    ;([[-15, 40, 0], [58, -80, 1], [-30, 178, 3]] as const).forEach(([la, lo, c]) => {
      const h = kit.group(kit.at(hoop(kit, HOOPS[c], 0.85, 0.1), 0, 0.1, 0))
      w.place(h, la, lo)
      const it = w.interact(h, 1.9, { en: 'Hula!', bg: 'Завърти обръча!' }, () => {
        it.enabled = h.visible = false
        hula(w, w.player, HOOPS[c])
        w.audio.play('giggle')
        w.toast({ en: 'Saturn: “Elbows in, darling!”', bg: 'Сатурн: „Прибери лактите, миличка!“' })
        w.after(2.3, () => (it.enabled = h.visible = true))
      })
    })

    // characters and treasures
    titan(w)
    captainQuack(w)
    const lonely = hoopTree(kit, 0, 2.1)
    rings.push(lonely.ring)
    w.place(lonely.object, 54, 55, { scale: 1.25, solid: 0.35 })
    w.gem(0, 48, 55, { hint: { en: 'A sequin is resting under a lonely hoop tree up north.', bg: 'На север, под едно самотно дърво с обръч, си почива една пайета.' } })
    w.gem(2, 88, 0, { h: 3.6, hint: { en: 'At the very top, on the purple six-sided hat. Fly!', bg: 'Най-горе, над лилавата шапка с шест ъгъла. Литни!' } })
  },
}
export default world
