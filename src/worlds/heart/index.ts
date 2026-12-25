import { ConeGeometry, type InstancedMesh, Object3D, Vector3 } from 'three'
import type { Kit } from '../../art/kit'
import { heartWorld } from '../../art/shape'
import { DEG, dirFromLatLon, TAU } from '../../core/math'
import type { Surface, WorldDef } from '../../game/api'
import { GIRL } from '../../game/ui'
import { pairs } from './pairs'
import { C, GRANNY, granny, HEART, heartGeo, MAILBOX, PRICKLES, weld } from './parts'
import { buildNest, HOME, train } from './train'

const R = 17, SHAPE = heartWorld(R)
const PATCH = dirFromLatLon(22, 180)

/** Scatters cheap copies: one draw call per part, however many there are. */
function sow(w: Surface, count: number, parts: [geo: Parameters<Kit['many']>[0], colors: string[], sway?: number][], opts: Parameters<Surface['scatter']>[2]) {
  const spots = w.scatter(count, () => w.kit.group(), opts)
  for (const [geo, colors, sway] of parts) {
    w.root.add(w.kit.many(geo, spots.length, '#fff', (i, o) => {
      o.position.copy(spots[i].position)
      o.quaternion.copy(spots[i].quaternion)
      o.scale.copy(spots[i].scale)
      return colors[i % colors.length]
    }, { sway }))
  }
}

function strawberry(kit: Kit) {
  const A = { always: true } as const
  const body = kit.lathe([[0, -0.4], [0.1, -0.36], [0.22, -0.18], [0.31, 0.04], [0.32, 0.18], [0.24, 0.29], [0, 0.33]], C.red, A)
  const leaves = Array.from({ length: 5 }, (_, i) => {
    const b = kit.at(kit.ball(0.13, C.leaf), Math.cos((i / 5) * TAU) * 0.15, 0.32, Math.sin((i / 5) * TAU) * 0.15, 0, -(i / 5) * TAU, 0)
    b.scale.set(1.25, 0.35, 0.7)
    return b
  })
  const seeds = Array.from({ length: 14 }, (_, i) => {
    const row = i % 3, a = i * 2.4
    const s = kit.at(kit.ball(0.03, C.cream), Math.sin(a) * [0.3, 0.315, 0.21][row], [0.0, 0.17, -0.18][row], Math.cos(a) * [0.3, 0.315, 0.21][row])
    s.scale.y = 1.6
    return s
  })
  return kit.group(body, kit.mesh(weld(...leaves, kit.at(kit.cyl(0.03, 0.03, 0.16, C.leaf), 0, 0.3, 0)), '#5d9a34', A), kit.mesh(weld(...seeds), '#ffe9a8', A))
}

function cactus(kit: Kit) {
  const A = { always: true } as const, g = kit.group()
  const arm = (s: number, y: number) => [kit.at(kit.capsule(0.19, 0.35, C.leaf), s * 0.62, y, 0, 0, 0, 1.57), kit.at(kit.capsule(0.19, 0.4, C.leaf), s * 0.86, y + 0.25, 0)]
  g.add(kit.mesh(weld(kit.at(kit.capsule(0.55, 1.1, C.leaf), 0, 1.1, 0), ...arm(-1, 1), ...arm(1, 1.25)), C.leaf, A))
  const d = new Vector3(), up = new Vector3(0, 1, 0)
  g.add(kit.many(new ConeGeometry(0.045, 0.2, 6), 44, C.cream, (i, o) => {
    if (i < 36) {
      const a = i * 2.4, y = 0.45 + (i / 36) * 1.45
      const front = Math.cos(a) > 0.35 && y > 0.95
      d.set(Math.sin(a), 0, Math.cos(a))
      if (front) d.z = -d.z
      o.position.set(d.x * 0.6, y, d.z * 0.6)
    } else {
      const s = i % 2 ? 1 : -1, k = (i - 36) >> 1
      d.set(s, 0.15, 0)
      o.position.set(s * 1.08, (s > 0 ? 1.35 : 1.1) + k * 0.14, 0)
    }
    o.quaternion.setFromUnitVectors(up, d.normalize())
  }, A))
  // his flower hat
  const petals = Array.from({ length: 6 }, (_, i) => {
    const p = kit.at(kit.ball(0.2, C.yellow), Math.cos((i / 6) * TAU) * 0.25, 2.24, Math.sin((i / 6) * TAU) * 0.25)
    p.scale.y = 0.55
    return p
  })
  g.add(kit.mesh(weld(...petals), C.yellow, A), kit.at(kit.ball(0.17, C.coral, A), 0, 2.32, 0))
  const face = kit.face(1, 'sad', { ...PRICKLES.face }, 0.57)
  face.position.y = 1.45
  g.add(face)
  return { object: g, face }
}

function mailbox(kit: Kit) {
  const A = { always: true } as const
  const letters = [kit.at(kit.box(0.5, 0.34, 0.04, '#fff'), -0.12, 1.98, 0.1, 0, 0, 0.25), kit.at(kit.box(0.5, 0.34, 0.04, '#fff'), 0.2, 2.0, -0.12, 0, 0, -0.3)]
  const face = kit.at(kit.face(0.95, 'happy', MAILBOX.face), 0, 1.48, 0.39)
  const g = kit.group(
    kit.cyl(0.09, 0.11, 1.2, '#c98a4b', A), kit.at(kit.box(1.15, 0.85, 0.74, C.magenta, { ...A, lumpy: 0.08 }), 0, 1.5, 0),
    kit.mesh(weld(...letters), '#fffdf6', A), kit.at(kit.mesh(heartGeo(kit, 0.16, 0.03, 0.02), C.red, A), 0.24, 2.04, -0.07, 0, 0, -0.3),
    kit.mesh(weld(kit.at(kit.box(0.07, 0.75, 0.07, C.yellow), 0.66, 1.85, 0), kit.at(kit.box(0.34, 0.24, 0.07, C.yellow), 0.8, 2.12, 0)), C.yellow, A), face,
  )
  return { object: g, face }
}

const world: WorldDef = {
  id: 'heart',
  radius: R,
  shape: () => SHAPE,
  paint(p) {
    p.fill(C.magenta)
    p.blob({ color: C.pale, lat: -30, lon: 0, r: 17, wobble: 0.25 })
    for (const [lat, lon, r] of [[38, -52, 14], [42, 56, 12], [-12, -78, 13], [22, 180, 24], [-40, 140, 14]]) p.blob({ color: C.pink, lat, lon, r })
    for (const [lat, lon, r] of [[-34, -150, 12], [52, 150, 11], [-52, 40, 9]]) p.blob({ color: C.coral, lat, lon, r })
    for (const [lat, lon] of [[60, -14], [-5, 105], [2, -130], [48, -160], [-55, -80], [18, 82], [70, 95], [66, -88]]) p.blob({ color: C.pale, lat, lon, r: 4.5, wobble: 0.2 })
    // Quilt stitches: along both sides, and around the big patch on the back.
    p.custom(C.pale, (d, lat) => Math.abs(d.z) < 0.02 && Math.abs(lat) < 74 && (lat + 360) % 7 < 4.2)
    p.custom(C.pale, (d, lat, lon) => {
      const ang = Math.acos(Math.min(1, d.dot(PATCH))) / DEG
      if (ang < 29.5 || ang > 31.5) return false
      const turn = Math.atan2(lat - 22, ((lon + 360) % 360) - 180) / DEG
      return (turn + 360) % 15 < 9
    })
  },
  sky: { paper: '#fff4f8', scribble: '#f5a9cd', amount: 0.45 },
  face: { at: [12, 0], width: 56, lashes: true, cheeks: '#ff9db0' },
  speaker: HEART,
  spaceExtras(kit) {
    // The ring of little hearts from the drawing, following the big heart's outline.
    const n = 18, place = (i: number, t: number, o: Object3D) => {
      const a = (i / n) * TAU + t * 0.05, bob = Math.sin(t * 1.7 + i * 2.1)
      const x = Math.sin(a), y = Math.cos(a), lat = Math.asin(y) / DEG, r = SHAPE.point(lat, x < 0 ? -90 : 90).length() + 4.3 + bob * 0.5
      o.position.set(x * r, y * r, 0)
      o.rotation.set(0, Math.sin(t + i) * 0.3, Math.sin(t * 1.3 + i * 1.7) * 0.14)
      o.scale.setScalar(1)
    }
    const S = 1.55
    const hearts = kit.many(heartGeo(kit, S, 0.5 * S), n, C.pink, (i, o) => place(i, 0, o), { always: true })
    const strings = kit.many(weld(kit.tube([[0, -1.1 * S, 0], [0.14 * S, -1.4 * S, 0], [-0.1 * S, -1.7 * S, 0], [0.06 * S, -2 * S, 0]], 0.09, C.ink)), n, C.ink, (i, o) => place(i, 0, o), { always: true })
    const d = new Object3D()
    return {
      object: kit.group(hearts, strings),
      update(_dt, t) {
        for (let i = 0; i < n; i++) {
          place(i, t, d)
          d.updateMatrix()
          hearts.setMatrixAt(i, d.matrix)
          strings.setMatrixAt(i, d.matrix)
        }
        for (const m of [hearts, strings] as InstancedMesh[]) m.instanceMatrix.needsUpdate = true
      },
    }
  },
  tune: { bpm: 108, root: 62, scale: 'lydian', lead: 'bell', drums: 'soft', melody: '4 . 2 . 4 7 - . 6 . 4 . 5 - . . 3 . 1 . 3 5 - . 4 . 2 . 0 - . .', bass: '0 1 3 4' },
  land: [60, 0],
  treat: { name: { en: 'strawberry', bg: 'ягода' }, build: strawberry },
  gem: {
    name: { en: 'Cuddle Ruby', bg: 'Гушкав рубин' },
    color: '#ff4f7b',
    build: (kit) => kit.mesh(heartGeo(kit, 0.4, 0.1, 0.15, 3), '#ff4f7b', { always: true, glow: '#ffffff' }),
  },
  arrival: [
    { who: HEART, mood: 'sad', text: { en: 'Hello, sweet pea! I want to hug you, but my heart is gone and my hugs come out… flat.', bg: 'Здравей, миличка! Искам да те гушна, ама сърцето ми го няма и прегръдките ми излизат… плоски.' } },
    { who: HEART, mood: 'sad', text: { en: 'And all my little hearts got lost. Some are crying. One is just yelling.', bg: 'И малките ми сърчица се изгубиха. Някои плачат. Едно само вика.' } },
    { who: GIRL, text: { en: 'Don’t worry. I’m a very good finder.', bg: 'Спокойно. Много ме бива да намирам неща.' } },
  ],
  restored: [
    { who: HEART, mood: 'joy', text: { en: 'My heart! It’s back! Come here… HUUUG!', bg: 'Сърцето ми! Върна се! Ела тук… ГУУУШКА!' } },
    { who: GIRL, mood: 'silly', text: { en: 'Mmph! Can’t… breathe… but it’s nice!', bg: 'Мммф! Не мога… да дишам… ама е хубаво!' } },
  ],
  chatter: {
    before: [
      { en: 'I tried to hug a comet. It didn’t stay.', bg: 'Опитах да гушна една комета. Тя не остана.' },
      { en: 'My pink feels a bit grey today.', bg: 'Днес розовото ми е някак сиво.' },
      { en: 'Could you stand right there? It’s almost a hug.', bg: 'Постой точно там, моля те. Почти е като прегръдка.' },
    ],
    after: [
      { en: 'One hug for you! And one for your left boot!', bg: 'Една гушка за теб! И една за левия ти ботуш!' },
      { en: 'I love you more than strawberries. And that’s a LOT.', bg: 'Обичам те повече и от ягоди. А ягодите ги обичам МНОГО.' },
      { en: 'I hugged a meteor today. He was very surprised.', bg: 'Днес гушнах един метеорит. Много се изненада.' },
    ],
  },
  activities: [pairs, train],
  build(w) {
    const { kit } = w

    // --- balloon hearts, lollipop trees, heart flowers ---
    const string = weld(kit.tube([[0, 0, 0], [0.12, 0.7, 0], [-0.08, 1.4, 0], [0, 2.1, 0]], 0.03, C.ink))
    const quiet: [number, number, number][] = [[38, 13, 14], [-35, 180, 16], [HOME[0], HOME[1], 24], [-14, -62, 14], [22, -118, 14], [40, -55, 9], [-20, 180, 8]]
    sow(w, 16, [[heartGeo(kit, 0.62, 0.26).translate(0, 2.75, 0), [C.pink, C.coral, C.pale, '#f0668d'], 0.03], [string, [C.ink], 0.03]], { avoid: quiet, latRange: [-52, 74] })
    sow(w, 13, [
      [heartGeo(kit, 0.85, 0.34).translate(0, 2.75, 0), [C.red, C.pale, C.coral, C.yellow]],
      [weld(kit.cyl(0.09, 0.11, 2.2, C.cream)), [C.cream]],
    ], { avoid: quiet, solid: 0.35, latRange: [-52, 74] })
    const petals = [0, 1, 2, 3].map((i) => {
      const h = kit.mesh(heartGeo(kit, 0.17, 0.05, 0.03), C.pink)
      h.geometry.translate(0, 0.19, 0)
      h.rotation.z = (i / 4) * TAU + 0.4
      return h
    })
    const bloom = kit.at(kit.group(...petals), 0, 0.72, 0, -0.75)
    sow(w, 44, [
      [weld(bloom), ['#ffffff', C.pink, C.yellow, C.pale], 0.04],
      [weld(kit.at(kit.ball(0.1, C.yellow), 0, 0.76, 0.05)), ['#f3a043'], 0.04],
      [weld(kit.tube([[0, 0, 0], [0.04, 0.36, 0], [0, 0.72, 0]], 0.05, C.leaf)), ['#5d9a34'], 0.04],
    ], { avoid: [[-35, 180, 12], [HOME[0], HOME[1], 17]] })

    // --- a welcome arch made of hearts, on the way from the car to the face ---
    const arch = (k: number): [number, number, number] => [-Math.cos(k * Math.PI) * 3.1, Math.sin(k * Math.PI) * 4.3 - 0.4, 0]
    w.place(kit.group(
      kit.tube(Array.from({ length: 9 }, (_, i) => arch(i / 8)), 0.1, C.cream),
      kit.many(heartGeo(kit, 0.42, 0.2), 11, '#fff', (i, o) => {
        const k = 0.1 + (i / 10) * 0.8
        o.position.set(...arch(k))
        o.rotation.z = (0.5 - k) * 1.3
        o.scale.setScalar(i === 5 ? 1.9 : 1)
        return i === 5 ? C.red : [C.pink, C.yellow, C.coral, C.pale][i % 4]
      }),
    ), 38, 13, { heading: 0 })
    for (const s of [-1, 1]) {
      const at = w.point(38, 13).addScaledVector(new Vector3(Math.cos(13 * DEG), 0, -Math.sin(13 * DEG)), s * 3.1)
      w.solid(at, 0.25)
    }

    // --- pillow hill ---
    const pillow = (r: number, color: string, y: number, sx: number, sy: number, seed: number) => {
      const b = kit.at(kit.ball(r, color, { lumpy: 0.22, seed }), 0, y, 0, 0.05 * seed, seed, 0.06)
      b.scale.set(sx, sy, 1)
      return b
    }
    const nap = kit.face(1.5, 'sleepy', { cheeks: '#ff9db0' }, 0)
    nap.position.set(0, 1.35, 1.72)
    const top = kit.at(kit.heart(0.7, C.red, { string: false }), 0.1, 3.5, 0, 0, 0, 0.18)
    w.place(kit.group(pillow(1.9, C.cream, 0.55, 1.15, 0.45, 1), pillow(1.6, C.pink, 1.4, 1.05, 0.42, 2), pillow(1.2, C.pale, 2.2, 1.05, 0.42, 3), top, nap), -35, 180, { heading: 0, solid: 2.1 })
    w.onUpdate((dt) => nap.update(dt))
    buildNest(w)

    // --- treasures ---
    w.gem(0, -18, 180, { hint: { en: 'Something sparkles where the pillows nap.', bg: 'Нещо блести там, където дремят възглавниците.' } })
    const ruby = w.gem(1, 14, -108, { hidden: true, hint: { en: 'A prickly friend is waiting for a hug.', bg: 'Един бодлив приятел чака гушка.' } })
    w.gem(2, 55, 100, { h: 3.6, hint: { en: 'High above one of the big bumps. Rocket boots!', bg: 'Високо над едната голяма гърбица. Ракетни ботуши!' } })

    // --- Granny Yarn and the rock that has to wear a sweater ---
    const g = granny(kit)
    w.npc({
      object: g.object, face: g.face, at: [-14, -62], heading: 90, speaker: GRANNY, solid: 1.05,
      lines: [
        { who: GRANNY, text: { en: 'I knit sweaters for everyone. That rock over there is very warm now.', bg: 'Плета пуловери на всички. Оня камък там вече хич не зъзне.' } },
        { who: GRANNY, mood: 'wow', text: { en: 'My yarn balls have run off again. Jump over them, dear!', bg: 'Кълбата ми пак избягаха. Прескачай ги, пиленце!' } },
      ],
    })
    w.onUpdate((_dt, t) => (g.needles.rotation.z = Math.sin(t * 7) * 0.08))
    const stone = kit.at(kit.ball(0.85, '#b9b2bd', { lumpy: 0.35, seed: 5 }), 0, 0.72, 0)
    const knit = [0, 1, 2].map((i) => kit.at(kit.ring([0.9, 0.93, 0.88][i], 0.15, C.pink), 0, 0.12 + i * 0.22, 0, 1.57))
    const cosy = kit.at(kit.face(1.15, 'sleepy', { cheeks: '#ff9db0' }, 1.03), 0, 0.72, 0, -0.38)
    w.place(kit.group(stone, kit.mesh(weld(knit[0], knit[2]), C.yellow), kit.mesh(weld(knit[1]), '#3f94d6'), cosy), -30, -56, { heading: 90, solid: 1 })
    w.onUpdate((dt) => cosy.update(dt))

    // --- Prickles, who has never had a hug ---
    const p = cactus(kit)
    let hugged = ruby.found
    const glad = () => {
      p.face.style = { ...PRICKLES.face, cheeks: '#ff8f9f' }
      p.face.setMood('joy')
    }
    // Once hugged he never stops smiling, whatever the dialog resets his face to.
    w.onUpdate(() => {
      if (hugged && p.face.mood !== 'joy') glad()
    })
    const prickles = w.npc({
      object: p.object, face: p.face, at: [22, -118], heading: 200, speaker: PRICKLES, solid: 0.75,
      lines: () => {
        if (hugged) return [{ who: PRICKLES, mood: 'joy', text: { en: 'I’ve been smiling since Tuesday.', bg: 'Усмихвам се още от вторник.' } }]
        return meet()
      },
    })
    async function meet() {
      const pick = await w.ask(
        { who: PRICKLES, mood: 'sad', text: { en: 'I’d love a hug. But everyone says “Ouch!”', bg: 'Много ми се иска някой да ме гушне. Ама всички казват „Ох!“' } },
        [{ en: 'Hug very carefully', bg: 'Гушни го много внимателно' }, { en: 'Blow a kiss', bg: 'Прати му въздушна целувка' }],
      )
      hugged = true
      const o = prickles.object, at = o.position.clone().addScaledVector(w.shape.up(o.position), 2)
      w.audio.play(pick ? 'giggle' : 'squeak')
      w.puff(at, C.pink, 18, 0.35)
      w.player.pose = 'cheer'
      w.after(1.1, () => (w.player.pose = 'auto'))
      void w.tween(0.9, (k) => {
        const s = Math.sin(k * Math.PI * 4) * (1 - k) * 0.16
        o.scale.set(1 - s, 1 + s, 1 - s)
      })
      await w.say({
        who: PRICKLES, mood: 'joy', text: pick
          ? { en: 'A kiss! For me? I’m turning red. Take my treasure!', bg: 'Целувка! За мен ли? Целият се изчервих! Вземи съкровището ми!' }
          : { en: 'Nobody said “Ouch”! Here, I was saving this under my flower.', bg: 'Никой не каза „Ох“! Ето, пазех това под цветето си.' },
      })
      ruby.reveal()
    }

    // --- the hug mailbox ---
    const m = mailbox(kit)
    let n = 0
    const letters = [
      { en: '“Dear Heart, thank you for the hug. I am still flat. Yours, Pancake”', bg: '„Мило Сърце, благодаря за гушката. Още съм плоска. Твоя Палачинка“' },
      { en: '“Please hug more quietly. The neighbours”', bg: '„Моля, гушкайте се по-тихо. Съседите“' },
      { en: '“One hug by post. Shake well before opening!”', bg: '„Една гушка по пощата. Разклати добре, преди да отвориш!“' },
    ]
    w.npc({
      object: m.object, face: m.face, at: [36, -44], heading: 130, speaker: MAILBOX, solid: 0.6, turn: false, label: { en: 'Read a letter', bg: 'Прочети писмо' },
      lines: () => [{ who: MAILBOX, mood: 'joy', text: letters[n++ % letters.length] }],
    })
  },
}
export default world
