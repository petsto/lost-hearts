import { Object3D, Vector3 } from 'three'
import type { FaceStyle } from '../../art/face'
import { damp, lerp } from '../../core/math'
import type { Surface, WorldDef } from '../../game/api'
import { GIRL, type Speaker } from '../../game/ui'
import { fishing } from './fishing'
import { kites } from './kites'
import { C, kitePost, lighthouse, messageBottle, pier, pinwheels, rhymond, shellHouse, waveCurls, whale, windLines, windsock } from './props'
import { Wind } from './wind'

/** The curly moustache of a great poet. */
const face: FaceStyle = {
  eyes: 'big', lashes: true, cheeks: '#8fe3e3',
  extra: (g, mood) => {
    const y = mood === 'sad' || mood === 'grumpy' ? 276 : 280
    g.lineJoin = g.lineCap = 'round'
    g.lineWidth = 8
    g.strokeStyle = '#23202a'
    g.fillStyle = '#f4fbff'
    for (const s of [-1, 1]) {
      const p = (x: number) => 256 + s * x
      g.beginPath()
      g.moveTo(p(0), y)
      g.bezierCurveTo(p(26), y - 24, p(70), y - 14, p(96), y + 12)
      g.bezierCurveTo(p(116), y + 26, p(142), y + 8, p(134), y - 12)
      g.bezierCurveTo(p(128), y - 26, p(108), y - 20, p(112), y - 6)
      g.bezierCurveTo(p(88), y - 30, p(156), y - 58, p(164), y - 10)
      g.bezierCurveTo(p(168), y + 40, p(104), y + 62, p(66), y + 44)
      g.bezierCurveTo(p(36), y + 34, p(16), y + 30, p(0), y + 12)
      g.closePath()
      g.fill()
      g.stroke()
    }
  },
}
const NEPTUNE: Speaker = { name: { en: 'Neptune', bg: 'Нептун' }, color: C.deep, face, voice: 170 }
const CRAB: Speaker = { name: { en: 'Rhymond the crab', bg: 'Рачо Римаджията' }, color: C.coral, face: { eyes: 'dot' }, voice: 520 }
const KITI: Speaker = { name: { en: 'Kiti the whale', bg: 'Китът Кити' }, color: '#4fb2dc', face: { eyes: 'dot', cheeks: '#f59ab0' }, voice: 210 }

let wind = new Wind()

const world: WorldDef = {
  id: 'neptune',
  radius: 18,
  paint(p) {
    p.fill(C.deep)
    p.band({ color: C.blue, from: 38, to: 50, wobble: 0.7 })
    p.band({ color: C.blue, from: -36, to: -24, wobble: 0.7 })
    p.blob({ color: C.navy, lat: -10, lon: 150, r: 22 })
    p.blob({ color: C.navy, lat: 42, lon: -130, r: 15 })
    p.blob({ color: C.navy, lat: -48, lon: -50, r: 17 })
    p.blob({ color: C.turq, lat: 30, lon: 75, r: 16 })
    p.blob({ color: C.turq, lat: -25, lon: -110, r: 14 })
    p.blob({ color: C.turq, lat: 58, lon: 160, r: 12 })
    p.path({ color: C.foam, width: 4, points: [[50, -60], [56, -35], [50, -15], [54, -22]] })
    p.path({ color: C.foam, width: 4, points: [[-40, 60], [-46, 90], [-40, 115], [-44, 105]] })
    p.blob({ color: C.foam, lat: -90, lon: 0, r: 18 })
  },
  sky: { paper: '#f4f8ff', scribble: '#8aa8ea', amount: 0.45 },
  face: { at: [8, 0], width: 62, ...face },
  speaker: NEPTUNE,
  tune: { bpm: 88, root: 57, scale: 'lydian', lead: 'flute', drums: 'soft', melody: '0 - 2 4 6 - 4 . 7 - 6 4 3 - - . 1 - 3 5 7 - 5 . 4 - 2 1 0 - - .', bass: '0 1 0 4' },
  land: [62, 0],
  treat: {
    name: { en: 'blueberry', bg: 'боровинка' },
    build(k) {
      const A = { always: true } as const
      const berry = (x: number, y: number, z: number, r: number) => k.group(k.at(k.ball(r, '#4a62d8', { ...A, glow: '#bcd3ff' }), x, y, z), k.at(k.star(r * 0.45, C.navy, { ...A, depth: 0.05 }), x, y + r * 0.45, z + r * 0.85, -0.45))
      const leaf = k.at(k.ball(0.16, '#6fae3a', A), 0.16, 0.36, 0, 0, 0, 0.5)
      leaf.scale.set(1.5, 0.35, 0.8)
      return k.group(berry(-0.2, -0.1, 0, 0.23), berry(0.21, -0.12, 0.04, 0.22), berry(0.01, 0.14, 0.1, 0.24), leaf)
    },
  },
  gem: { name: { en: 'Bubble Sapphire', bg: 'Сапфирено мехурче' }, color: '#7ff0ff' },
  arrival: [
    { who: NEPTUNE, mood: 'sad', text: { en: 'I am a poet, I live in the sea, the wind blew away the… sandwich of me!', bg: 'Аз съм поет и живея в морето, вятърът духна и ми взе… кюфтето!' } },
    { who: NEPTUNE, mood: 'sad', text: { en: 'Not my sandwich! My HEART! Without it my rhymes go all wrong.', bg: 'Не кюфтето, а СЪРЦЕТО! Без него римите ми все се объркват.' } },
    { who: GIRL, text: { en: 'Don’t sigh, you’ll blow me away! I’ll catch your rhymes.', bg: 'Не въздишай, че ще ме отвееш! Аз ще ти хвана римите.' } },
  ],
  restored: [
    { who: NEPTUNE, mood: 'joy', text: { en: 'My heart is back, I’m feeling fine, I’ll rhyme all day till half past nine!', bg: 'Сърцето е тук и вълните танцуват, а рибките вече с мен се римуват!' } },
    { who: NEPTUNE, mood: 'happy', text: { en: '{name}, you’re a poet too. I can tell by your braids.', bg: '{name}, и ти си поетеса. Личи си по плитките.' } },
  ],
  chatter: {
    before: [
      { en: 'Roses are red, the ocean is blue, I had a good rhyme, but off it… moo.', bg: 'Духа ветрецът, люлее тревата, а аз си забравих… главата?' },
      { en: 'What rhymes with “octopus”? No, don’t tell me. I’ll think about it all year.', bg: 'Кое се римува с „октопод“? Не казвай! Ще мисля цяла година.' },
      { en: 'Sigh. A very long sigh. Sorry about your hair.', bg: 'Ох. Ооох. Извинявай за прическата.' },
    ],
    after: [
      { en: 'The wind goes whoosh, the fish go swoosh!', bg: 'Вятър свисти, рибка блести!' },
      { en: 'I wrote a poem about your boots. It’s mostly “zoom”.', bg: 'Написах стих за ботушите ти. Почти целият е „фиууу“.' },
      { en: 'One year here is 165 Earth years. Lots of time to rhyme!', bg: 'Една година тук е колкото 165 на Земята. Много време за рими!' },
    ],
  },
  activities: [
    {
      id: 'fishing', kind: 'stage', at: [20, 82], controls: ['go'],
      title: { en: 'Fishing for Rhymes', bg: 'Риболов на рими' },
      how: { en: 'Hold to drop the hook, let go to pull it up. Catch the glowing friends!', bg: 'Задръж и кукичката потъва. Пусни и тя изплува. Лови светещите приятели!' },
      prompt: { en: 'Go fishing', bg: 'Лови рими' },
      praise: [
        { en: 'A nice little verse!', bg: 'Хубаво малко стихче!' },
        { en: 'A whole bucket of rhymes!', bg: 'Цяла кофа с рими!' },
        { en: 'Captain of the Rhyming Sea!', bg: 'Капитанка на Морето на римите!' },
      ],
      start: fishing,
    },
    {
      id: 'kites', kind: 'surface', at: [18, -85], controls: ['move'],
      title: { en: 'Windy Post', bg: 'Ветровита поща' },
      how: { en: 'Fly your kite through the rings. For the high ones, wait for the big wind!', bg: 'Прекарай хвърчилото през кръговете. За високите изчакай силния вятър!' },
      prompt: { en: 'Fly the kite', bg: 'Пусни хвърчилото' },
      praise: [
        { en: 'The post has arrived!', bg: 'Пощата пристигна!' },
        { en: 'Even the wind is clapping!', bg: 'Даже вятърът ръкопляска!' },
        { en: 'Queen of all the winds!', bg: 'Царица на всички ветрове!' },
      ],
      start: (a) => kites(a, wind),
    },
  ],
  spaceExtras(kit, r) {
    const beret = kit.group()
    const cap = kit.ball(r * 0.72, C.magenta, { always: true })
    cap.scale.set(1, 0.4, 1)
    beret.add(cap, kit.at(kit.cyl(r * 0.05, r * 0.07, r * 0.28, C.magenta, { always: true }), 0, r * 0.22, 0, 0, 0, 0.25))
    beret.position.set(r * 0.2, r * 0.93, r * 0.06)
    beret.rotation.set(0.12, 0, -0.32)
    const vane: [number, number][] = []
    for (let i = 0; i <= 12; i++) vane.push([Math.sin((i / 12) * Math.PI) * 0.2 * r + 0.04 * r + (i % 3 === 1 ? 0.05 * r : 0), (i / 12) * r * 1.15])
    for (let i = 12; i >= 0; i--) vane.push([-Math.sin((i / 12) * Math.PI) * 0.17 * r, (i / 12) * r * 1.15])
    const feather = kit.group(kit.cutout(vane, r * 0.05, '#ffffff', { always: true }), kit.tube([[0, -0.5 * r, 0], [0.02 * r, 0.2 * r, 0.05 * r], [0.02 * r, 1.1 * r, 0.05 * r]], r * 0.035, C.deep, { always: true, taper: 0.4 }))
    const orbit = kit.group(feather)
    feather.position.set(r * 1.6, -r * 0.25, 0)
    feather.rotation.z = -0.4
    return {
      object: kit.group(beret, orbit),
      update(_dt, t) {
        orbit.rotation.y = t * 0.35
        feather.rotation.y = -t * 0.35
        feather.position.y = -r * 0.25 + Math.sin(t * 0.9) * r * 0.1
      },
    }
  },
  build,
}

function build(w: Surface) {
  const { kit } = w
  wind = new Wind()

  // --- sea and scenery
  const marks = (list: [number, number, number, number][], solid = 0) => list.map(([lat, lon, heading, scale]) => w.place(new Object3D(), lat, lon, { heading, scale, solid: solid * scale }))
  const keep: [number, number, number][] = [[-31, 0, 13], [18, -88, 27], [20, 82, 14], [-5, 40, 10], [-16, 44, 8], [-62, 40, 20], [30, 165, 11], [-15, 160, 11], [46, 40, 9], [40, -14, 9], [-35, -150, 9], [44, 14, 9]]
  const curls = [...marks([[43, 12, 110, 1.15], [40, 25, 80, 0.85], [50, -28, 250, 0.9], [11, 98, 60, 1], [-10, 28, 200, 0.7]], 0.75), ...w.scatter(11, () => new Object3D(), { avoid: keep, solid: 0.75, minScale: 0.75, maxScale: 1.25 })]
  w.root.add(waveCurls(kit, curls))
  const mills = pinwheels(kit, [...marks([[46, -4, 180, 1.1], [34, 70, 10, 1], [20, -57, 20, 1], [2, -98, 150, 1.1], [24, 152, 0, 1]], 0.2), ...w.scatter(4, () => new Object3D(), { avoid: keep, solid: 0.2 })])
  w.root.add(mills.object)
  const poems = w.scatter(18, () => new Object3D(), { avoid: [[-62, 40, 12], [-31, 0, 13]] })
  w.root.add(kit.many(kit.ball(0.3, '#fff', { lumpy: 0.9, seed: 4 }).geometry, poems.length, '#fffef8', (i, o) => {
    o.position.copy(poems[i].position).addScaledVector(poems[i].position.clone().normalize(), 0.16)
    o.quaternion.copy(poems[i].quaternion)
    o.scale.copy(poems[i].scale)
  }))
  w.place(shellHouse(kit, C.coral), 47, 41, { heading: 330, solid: 1.25 })
  w.place(shellHouse(kit, '#f58fb0', 'wow'), 41, -15, { heading: 15, solid: 1.25 })
  w.place(shellHouse(kit, C.turq, 'sleepy'), -35, -150, { heading: 0, solid: 1.25 })
  w.place(lighthouse(kit), -15, 160, { heading: 0, solid: 1.6 })
  const sock = windsock(kit)
  w.place(sock.object, 38, -96, { heading: 90, solid: 0.2 })
  w.place(pier(kit), 14.5, 83, { heading: 180 })
  wind.post = w.place(kitePost(kit), 13.5, -86, { heading: 5 })
  const lines = windLines(w)
  w.root.add(lines.object)

  // --- gem 0: the message bottle
  const bottle = w.place(messageBottle(kit), 30, 165, { heading: 0, solid: 0.9 })
  w.gem(0, 24, 157, { hint: { en: 'A bottle brought more than a letter.', bg: 'Една бутилка е донесла нещо повече от писмо.' } })
  w.interact(bottle, 2.6, { en: 'Read the letter', bg: 'Прочети писмото' }, () => void w.say({
    who: GIRL, text: { en: '“Dear finder! Please send socks. Two would be best. Kisses, the Wind.”', bg: '„Мила откривателко! Моля, прати чорапи. Най-добре два. Целувки, Вятърът.“' },
  }))

  // --- gem 1: Rhymond wants a rhyme
  const crab = rhymond(kit)
  const gem1 = w.gem(1, -17, 42, { hidden: true, hint: { en: 'A crab is looking for a rhyme partner.', bg: 'Един рак си търси другарче по рими.' } })
  const perch = w.place(kit.rock(1.05, '#8fb0dc', { seed: 3, lumpy: 0.5 }), -5, 40, { h: -0.12 })
  perch.scale.set(1, 0.55, 1)
  let solved = gem1.found
  w.npc({
    object: crab.object, face: crab.face, at: [-5, 40], heading: 0, speaker: CRAB, solid: 1,
    lines: () => {
      if (solved) return [{ who: CRAB, mood: 'joy', text: { en: 'Crab, grab, dab! I’m fab!', bg: 'Рак-чевръстак, ето ме пак!' } }]
      return riddle()
    },
  })
  const riddle = async () => {
    await w.say({ who: CRAB, text: { en: 'Finish my rhyme, and I’ll show you a treasure!', bg: 'Довърши ми римата и ще ти покажа съкровище!' } })
    const answers = [{ en: 'sweet!', bg: 'рибки!' }, { en: 'socks!', bg: 'чорапи!' }, { en: 'Tuesday!', bg: 'вторник!' }]
    for (let turn = Math.floor(Math.random() * 3); ; turn++) {
      const order = [0, 1, 2].map((i) => (i + turn) % 3)
      const pick = await w.ask({ who: CRAB, text: { en: 'I am a crab with dancing feet, on Sunday I eat something…', bg: 'Рачо има две щипки и за обяд обича…' } }, order.map((i) => answers[i]))
      if (order[pick] === 0) break
      w.audio.play('giggle')
      await w.say({ who: CRAB, mood: 'silly', text: { en: 'Hee hee! Delicious, but no rhyme.', bg: 'Хи-хи! Вкусно, ама не се римува.' } })
    }
    solved = true
    w.confetti(crab.object.position.clone().multiplyScalar(1.12))
    w.audio.play('win')
    gem1.reveal()
    await w.say({ who: CRAB, mood: 'joy', text: { en: 'Bravo! Look behind me, something is shining!', bg: 'Браво! Виж зад мен, нещо блести!' } })
  }

  // --- gem 2: Kiti's bouncy spout
  const kiti = whale(kit), BLOW: [number, number] = [-55 - 9.2, 40]
  const hole = w.point(...BLOW)
  w.gem(2, ...BLOW, { h: 4.5, hint: { en: 'Ride the whale’s fountain, up, up, up!', bg: 'Яхни фонтана на кита: нагоре, нагоре, нагоре!' } })
  let spout = 0, clock = 2, talk = 0
  const sneeze = () => {
    clock = 4
    spout = 1.4
    if (hole.distanceTo(w.player.position) < 14) w.audio.play('splash')
  }
  w.npc({
    object: kiti.object, face: kiti.face, at: [-55, 40], heading: 0, speaker: KITI, solid: 1.6, turn: false,
    lines: () => {
      if (talk++ % 2) return [{ who: KITI, text: { en: 'Something sparkles up there. I can’t look up. I’m a whale.', bg: 'Нещо блещука горе. Аз не мога да гледам нагоре. Кит съм.' } }]
      w.audio.play('sneeze')
      w.after(0.4, sneeze)
      return [{ who: KITI, mood: 'wow', text: { en: 'La la… ACHOO! Sorry. My spout is very bouncy.', bg: 'Ла-ла… АПЧИХ! Пардон. Фонтанът ми подхвърля всичко нагоре.' } }]
    },
  })
  w.solid(w.point(-55 - 16.5, 40), 0.7)

  // --- everything that moves
  wind.onGust = () => w.audio.noise({ f: 350, to: 900, dur: 2.2, gain: 0.05, q: 0.9 })
  const tmp = new Vector3()
  let water = 0
  w.onUpdate((dt, t) => {
    wind.update(dt)
    mills.spin(wind.angle)
    sock.update(wind.level, t)
    lines.update(wind.level, t)
    crab.update(t)
    if ((clock -= dt) < 0) sneeze()
    spout = Math.max(0, spout - dt)
    water = lerp(water, spout > 0 ? 1 : 0, damp(9, dt))
    kiti.blow(water, t)
    kiti.tail.rotation.x = Math.sin(t * 1.5) * 0.03
    if (spout > 0.2 && w.player.height < 1 && tmp.copy(hole).distanceTo(w.player.position) < 1.25) {
      w.player.launch(15)
      w.audio.play('boing')
      w.puff(w.player.position, '#ffffff', 16, 0.35)
    }
  })
}
export default world
