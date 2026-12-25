import { Group, Object3D, Vector3 } from 'three'
import { ballShape } from '../../art/shape'
import { smooth } from '../../core/math'
import { GIRL } from '../../game/ui'
import type { Surface, WorldDef } from '../../game/api'
import { blossomTree, C, CHERI, fuse, GRANDPA, grandpa, jamJar, leaf, ROSI, tr, TWINS, twin, twinCherries } from './parts'
import { pips } from './pips'
import { placeIdle, roll, ROLL_PATH, setReblock, stageHands } from './roll'

const R = 17
/** The dent at the top, where the stem grows. */
const dimple = (d: Vector3) => -0.14 * smooth(Math.cos((28 * Math.PI) / 180), 1, d.y)

const world: WorldDef = {
  id: 'cherry',
  radius: R,
  shape: () => ballShape(R, dimple),
  paint(p) {
    p.fill(C.skin)
    p.blob({ color: C.deep, lat: -58, lon: 100, r: 36, wobble: 0.4 })
    p.blob({ color: C.deep, lat: 5, lon: 160, r: 22 })
    p.blob({ color: C.light, lat: 20, lon: 75, r: 12 })
    p.blob({ color: C.light, lat: -15, lon: -105, r: 16 })
    p.blob({ color: C.light, lat: -40, lon: 14, r: 11 })
    p.blob({ color: C.light, lat: 55, lon: 135, r: 9 })
    p.blob({ color: C.blush, lat: 40, lon: -48, r: 15, squash: 1.4 })
    p.blob({ color: C.white, lat: 22, lon: -72, r: 5 })
    p.blob({ color: C.deep, lat: 90, lon: 0, r: 18 })
    p.blob({ color: '#7b1763', lat: 90, lon: 0, r: 8 })
  },
  sky: { paper: '#fff4fa', scribble: '#f7b5dd', amount: 0.45 },
  face: { at: [8, 0], width: 48, eyes: 'dot', cheeks: '#ff8fc8', lashes: true },
  speaker: TWINS,
  spaceExtras(kit, r) {
    const g = new Group()
    const top = r * 0.86
    g.add(kit.tube([[0, top - 0.5, 0], [0, r * 1.35, 0], [r * 0.08, r * 1.8, 0], [r * 0.34, r * 2.25, 0]], r * 0.045, C.stem))
    g.add(kit.at(leaf(kit, r * 0.28), r * 0.05, r * 1.72, 0, 0.5, 0, 0.35))
    // the ring of baby cherries from the drawing
    const N = 16, d = new Object3D()
    const balls = kit.many(kit.ball(r * 0.085, '#fff').geometry, N, C.skin, () => {})
    const stems = kit.many(kit.tube([[0, r * 0.07, 0], [r * 0.01, r * 0.14, 0], [r * 0.05, r * 0.22, 0]], r * 0.014, '#fff').geometry, N, C.deep, () => {})
    g.add(balls, stems)
    const update = (_dt: number, t: number) => {
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2 + t * 0.1
        d.position.set(Math.sin(a) * r * 1.5, r * 0.5 + Math.cos(a) * r * 1.95 + Math.sin(t * 2 + i) * r * 0.03, 0)
        d.rotation.z = Math.sin(t * 1.5 + i * 2) * 0.2
        d.updateMatrix()
        balls.setMatrixAt(i, d.matrix)
        stems.setMatrixAt(i, d.matrix)
      }
      balls.instanceMatrix.needsUpdate = stems.instanceMatrix.needsUpdate = true
    }
    update(0, 0)
    return { object: g, update }
  },
  tune: {
    bpm: 126, root: 65, scale: 'major', lead: 'toybox', drums: 'soft',
    melody: '4 . 4 2 4 - . . 2 . 2 0 2 - . . 4 5 4 2 5 - 4 . 2 . 1 . 0 - . .', bass: '0 4 3 0',
  },
  land: [32, -35],
  treat: { name: tr('twin cherries', 'черешки близначки'), build: twinCherries },
  gem: { name: tr('Jam Ruby', 'Рубин от сладко'), color: C.jam },
  arrival: [
    { who: TWINS, mood: 'sad', text: tr('Our heart flew away… – …and took the end of every… um…', 'Сърцето ни отлетя… – …и отнесе края на всяко… ъъъ…') },
    { who: GIRL, text: tr('Sentence?', 'Изречение?') },
    { who: TWINS, mood: 'wow', text: tr('YES! See? She is our… – …favourite person!', 'ДА! Видя ли? Тя е нашият… – …най-любим човек!') },
    { who: GIRL, text: tr('I’ll get your heart back. Both halves. One each!', 'Ще ви върна сърцето. И двете половинки – по една за всяка!') },
  ],
  restored: [
    { who: TWINS, mood: 'joy', text: tr('Our heart is back! And we can finish… – …our own sentences!', 'Сърцето ни се върна! Вече можем сами да си… – …довършваме изреченията!') },
    { who: TWINS, mood: 'wink', text: tr('But we won’t. – It’s more fun together, {name}!', 'Но няма! – Заедно е по-весело, {name}!') },
  ],
  chatter: {
    before: [
      tr('I want to say… – …banana? No, not that.', 'Искам да кажа… – …банан? Не, не беше това.'),
      tr('Without our heart we’re just… – …a… round… thing.', 'Без сърце сме просто… – …едно… кръгло… нещо.'),
      tr('She started it! – …Started what?', 'Тя започна! – …Какво съм започнала?'),
    ],
    after: [
      tr('I am the left one! – No, I am the left one!', 'Аз съм лявата! – Не, аз съм лявата!'),
      tr('We are very ripe today. – Very, very ripe!', 'Днес сме много узрели. – Ама много, много!'),
      tr('Come push us again! – But gently… ish!', 'Ела пак да ни буташ! – Ама нежничко… горе-долу!'),
    ],
  },
  activities: [pips, roll],
  build,
}

function build(w: Surface) {
  const { kit } = w
  setReblock(placeIdle(w))

  // --- the giant stem ---------------------------------------------------------
  const stem = kit.group(
    kit.tube([[0, -0.4, 0], [0.1, 4, 0], [0.9, 8.5, 0], [3.4, 13, 0]], 0.75, C.stem, { taper: 0.25 }),
    kit.at(kit.ball(1, C.stem), 3.4, 13, 0),
    kit.at(leaf(kit, 2.3), 0.9, 8.2, 0, 0.35, 0, 0.25),
  )
  w.place(stem, 90, 0, { solid: 1.2 })

  // --- the twins on their double swing --------------------------------------------
  const swing: [number, number] = [10, -37]
  const arch = kit.group(
    kit.tube([[-2.75, -0.3, 0], [-2.8, 2.6, 0], [-2.2, 4.2, 0], [-1, 4.65, 0], [0, 4.7, 0], [1, 4.65, 0], [2.2, 4.2, 0], [2.8, 2.6, 0], [2.75, -0.3, 0]], 0.19, C.stem, { always: true }),
    kit.at(leaf(kit, 0.6, { always: true }), 0.1, 4.8, 0, 0, 0.3, 0.4),
  )
  w.place(arch, swing[0], swing[1], { heading: 12 })
  const twins = ([[CHERI, C.yellow, 1.15], [ROSI, C.blue, -1.15]] as const).map(([speaker, bow, x], i) => {
    const t = twin(kit, bow, i ? -1 : 1), pivot = new Group()
    pivot.position.set(x, 4.35, 0)
    pivot.add(fuse(kit, C.yellow, [-1, 1].map((s) => kit.at(kit.cyl(0.035, 0.035, 3.55, C.yellow), s * 0.86, -3.55, 0)), { always: true }))
    pivot.add(kit.at(kit.box(1.9, 0.14, 0.8, C.basket, { always: true }), 0, -3.55, 0))
    t.group.position.y = -3.5
    t.group.scale.setScalar(0.94)
    pivot.add(t.group)
    arch.add(pivot)
    return { ...t, pivot, speaker }
  })
  // Their feet dangle: push them over the edge of the seat.
  w.onUpdate((_dt, t) => {
    twins.forEach((o, i) => {
      o.pivot.rotation.x = Math.sin(t * 1.9 + i * 1.4) * 0.3
    })
  })
  w.solid(w.point(...swing), 1.9, 5)
  const chat = (first: number) => () => {
    if (w.isRestored()) return [
      { who: CHERI, mood: 'joy' as const, text: tr('Rosi, I can finish my own sentences now, and it feels…', 'Роси, вече мога сама да си довърша изречението и това е…') },
      { who: ROSI, mood: 'silly' as const, text: tr('…boring! Come on, swing!', '…скучно! Хайде, люлей се!') },
    ]
    return first
      ? [
          { who: ROSI, text: tr('I’m the pretty one. We look exactly the same.', 'Аз съм по-хубавата. Двете сме съвсем еднакви.') },
          { who: CHERI, mood: 'grumpy' as const, text: tr('Hey! I am the same one too!', 'Ей! И аз съм еднаква!') },
        ]
      : [
          { who: CHERI, text: tr('I’m the oldest. By…', 'Аз съм по-голямата. С…') },
          { who: ROSI, mood: 'silly' as const, text: tr('…one whole second!', '…цяла една секунда!') },
        ]
  }
  twins.forEach((t, i) => {
    const anchor = new Group()
    w.npc({ object: anchor, face: t.face, at: [swing[0] + 3, swing[1] + (i ? 5 : -5)], speaker: t.speaker, lines: chat(i), solid: 0.01, turn: false })
  })

  // --- pip-spitting stall ----------------------------------------------------------
  const stall = new Group()
  stall.add(fuse(kit, C.stem, [[-1.5, -0.5], [-1.5, 0.5], [1.5, -0.5], [1.5, 0.5]].map(([x, z]) => kit.at(kit.cyl(0.09, 0.09, 3, C.stem), x, 0, z))))
  stall.add(kit.at(kit.box(3.4, 1.1, 1.2, C.basket), 0, 0.55, 0), kit.at(kit.box(3.7, 0.16, 1.5, C.stem), 0, 1.15, 0))
  for (const odd of [0, 1]) stall.add(fuse(kit, odd ? '#ffffff' : C.light, [0, 2, 4].map((i) => kit.at(kit.box(0.64, 0.14, 2, C.light), -1.6 + (i + odd) * 0.64, 3.05, 0.15, 0.3))))
  const target = kit.group(
    kit.at(kit.cyl(0.62, 0.62, 0.16, '#ffffff'), 0, 0, 0, Math.PI / 2),
    kit.at(kit.cyl(0.42, 0.42, 0.2, C.jam), 0, 0, 0, Math.PI / 2),
    kit.at(kit.cyl(0.2, 0.2, 0.24, C.yellow), 0, 0, 0, Math.PI / 2),
  )
  stall.add(kit.at(target, 0, 2.05, 0.1))
  stall.add(fuse(kit, C.skin, [-1.2, -0.85, 1.05].map((x) => kit.at(kit.ball(0.2, C.skin), x, 1.42, 0.3))))
  w.place(stall, 30, 66, { heading: 262, solid: 1.5 })

  // --- Grandpa Pip, planted in a pot ---------------------------------------------------
  const old = grandpa(kit), pot = new Group()
  pot.add(kit.lathe([[0, 0], [0.62, 0], [0.86, 0.85], [0.98, 0.85], [0.98, 1.12], [0.8, 1.12], [0.76, 0.95], [0, 0.95]], '#e07a45', { always: true }))
  old.group.position.y = 0.7
  pot.add(old.group)
  const ruby = w.gem(1, -38, 150, { hidden: true, hint: tr('Something is tickling Grandpa Pip’s nose…', 'Нещо гъделичка дядо Костилко по носа…') })
  const hat0 = old.hat.position.y
  w.onUpdate((_dt, t) => {
    old.group.scale.y = 1 + Math.sin(t * 1.6) * 0.025
  })
  w.npc({
    object: pot, face: old.face, at: [-30, 140], heading: 0, speaker: GRANDPA, solid: 0.95,
    lines: () => (async () => {
      if (ruby.found || ruby.object.visible) {
        await w.say({ who: GRANDPA, mood: 'happy', text: tr('I’m the smallest here and the oldest. One day birds will sit on me. Politely.', 'Аз съм най-малък и най-стар тук. Един ден по мен ще кацат птици. Възпитано.') })
        return
      }
      await w.say({ who: GRANDPA, mood: 'sleepy', text: tr('Plant me and I’ll be a huge tree. After my nap.', 'Посади ме и ще стана огромно дърво. След дрямката.') })
      await w.say({ who: GRANDPA, mood: 'wow', text: tr('A… a… a…', 'А… а… а…') })
      w.audio.play('sneeze')
      w.shake(0.5)
      old.face.setMood('sneeze')
      void w.tween(1.3, (k) => {
        old.hat.position.y = hat0 + Math.sin(k * Math.PI) * 3
        old.hat.rotation.z = k * Math.PI * 2
      }, (k) => k)
      w.puff(old.group.getWorldPosition(new Vector3()).addScaledVector(w.player.up, 1.4), '#ffffff', 22, 0.4)
      await w.tween(0.7, () => {})
      ruby.reveal()
      await w.say({ who: GRANDPA, mood: 'happy', text: tr('…CHOO! Oh! So that’s where I put the ruby.', '…АПЧИХ! О! Ето къде съм забутал рубина.') })
    })(),
  })

  // --- jam jars ------------------------------------------------------------------------
  const jars: [number, number, number][] = [[48, -100, 40], [-62, 110, 250], [10, 115, 300], [-64, -58, 0], [14, -150, 60]]
  jars.forEach(([la, lo, heading], i) => {
    w.place(jamJar(kit, i === 0 || i === 4, i % 2 ? C.jam : C.light), la, lo, { heading, solid: 1 })
    stageHands.bumps.push({ p: w.point(la, lo), r: 1 })
  })
  w.gem(0, 15, -140, { hint: tr('Something red shines near a jam jar.', 'Нещо червено блести до един буркан със сладко.') })
  w.gem(2, 72, 180, { h: 3.6, hint: tr('Look up! High beside the big stem. Rocket boots!', 'Погледни нагоре! Високо до голямата дръжка. Ракетни ботуши!') })

  // --- wobbly jelly to bounce on ----------------------------------------------------------
  for (const [la, lo] of [[-8, 178], [58, 70]] as const) {
    const jelly = kit.group(kit.lathe([[0, 1.0], [0.7, 0.98], [1.0, 0.8], [1.1, 0.4], [1.35, 0], [0, 0]], C.jam, { always: true, glow: '#ff9dc0' }), kit.at(kit.ball(0.24, C.skin, { always: true }), 0, 1.15, 0))
    w.place(jelly, la, lo)
    let wob = 0
    w.trigger(jelly, 1.45, () => {
      w.player.launch(15)
      w.audio.play('boing')
      w.puff(jelly.position, C.light, 12)
      wob = 1
    })
    w.onUpdate((dt, t) => {
      wob = Math.max(0, wob - dt)
      const k = Math.sin(t * 22) * wob * 0.28 + Math.sin(t * 3) * 0.03
      jelly.scale.set(1 - k * 0.5, 1 + k, 1 - k * 0.5)
    })
    w.treat(la, lo, 4.2)
  }

  // --- growing things -------------------------------------------------------------------
  const avoid: [number, number, number][] = [
    ...ROLL_PATH, [swing[0], swing[1], 17], [30, 63, 16], [-32, 143, 14], [90, 0, 14], [15, -143, 12], [72, 180, 8], ...jars.map(([a, b]): [number, number, number] => [a, b, 9]), [-8, 178, 9], [58, 70, 9], [32, -35, 22],
  ]
  const trees = w.scatter(7, (i) => blossomTree(kit, 3.4 + w.rng() * 1.2, i % 2 ? '#ffaed9' : '#ffd3ea', i + 2), { avoid, solid: 0.4 })
  avoid.push(...trees.map((o): [number, number, number] => [...w.shape.latLon(o.position), 9]))
  const bushes = w.scatter(9, (i) => fuse(kit, C.leaf, [kit.at(kit.ball(0.85, C.leaf, { lumpy: 0.35, seed: i + 1 }), 0, 0.6, 0), kit.at(kit.ball(0.6, C.leaf, { lumpy: 0.35, seed: i + 9 }), 0.75, 0.4, 0.2)]), { avoid, solid: 0.9 })
  avoid.push(...bushes.map((o): [number, number, number] => [...w.shape.latLon(o.position), 7]))
  for (const o of [...bushes, ...trees]) stageHands.bumps.push({ p: o.position.clone(), r: 0.7 })
  const berry: [number, number, number][] = [[0.3, 1.1, 0.62], [-0.55, 0.85, 0.55], [0.1, 0.55, 0.88], [0.95, 0.8, 0.62], [-0.3, 1.25, -0.45], [0.6, 0.85, -0.5]]
  const v = new Vector3()
  w.root.add(kit.many(kit.ball(0.2, '#fff').geometry, bushes.length * berry.length, C.skin, (i, o) => {
    const b = bushes[Math.floor(i / berry.length)]
    b.updateMatrix()
    o.position.copy(v.set(...berry[i % berry.length]).applyMatrix4(b.matrix))
  }))

  const spots = (n: number) => w.scatter(n, () => new Group(), { avoid: avoid.filter((x) => !ROLL_PATH.includes(x)) })
  const follow = (list: Object3D[], y: number, rx = 0) => (i: number, o: Object3D) => {
    o.position.copy(v.set(0, y * list[i].scale.x, 0).applyQuaternion(list[i].quaternion)).add(list[i].position)
    o.quaternion.copy(list[i].quaternion)
    o.rotateX(rx)
    o.scale.copy(list[i].scale)
  }
  const shrooms = spots(24), caps = [C.yellow, '#ffffff', '#ffc4e6']
  const cap = kit.lathe([[0, 0.34], [0.2, 0.3], [0.36, 0.14], [0.4, 0], [0, 0]], '#fff').geometry
  w.root.add(kit.many(kit.cyl(0.13, 0.17, 0.42, '#fff').geometry, 24, C.pip, follow(shrooms, 0)))
  const capAt = follow(shrooms, 0.36)
  w.root.add(kit.many(cap, 24, '#ffffff', (i, o) => (capAt(i, o), caps[i % 3])))
  const flowers = spots(34), headAt = follow(flowers, 0.62, -0.5), heartAt = follow(flowers, 0.66, -0.5)
  w.root.add(
    kit.many(kit.cyl(0.03, 0.03, 0.62, '#fff').geometry, 34, C.darkLeaf, follow(flowers, 0)),
    kit.many(kit.star(0.36, '#fff', { inner: 0.62, depth: 0.08 }).geometry, 34, '#ffffff', (i, o) => (headAt(i, o), i % 3 ? '#fff0f8' : '#ffd0e8'), { always: false }),
    kit.many(kit.ball(0.11, '#fff').geometry, 34, C.yellow, heartAt),
  )
}
export default world
