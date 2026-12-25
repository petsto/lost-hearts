// Reference copy of a small finished world. Read it, do not import it.
import { Vector3 } from 'three'
import type { WorldDef } from '../../game/api'
import { type Speaker, GIRL } from '../../game/ui'

const EARTH: Speaker = { name: { en: 'Earth', bg: 'Земята' }, color: '#3b8fd1', face: { lashes: true }, voice: 190 }
const SNAIL: Speaker = { name: { en: 'Gosho the snail', bg: 'Охлювът Гошо' }, color: '#c98a4b', face: { eyes: 'dot' }, voice: 480 }

const world: WorldDef = {
  id: 'earth',
  radius: 18,
  paint(p) {
    p.fill('#3f94d6')
    p.polygon({ color: '#7fb93e', points: [[62, -70], [40, -30], [18, -58], [8, -28], [-22, -60], [-10, -95], [30, -105]] })
    p.blob({ color: '#7fb93e', lat: 48, lon: 24, r: 24, squash: 1.5, wobble: 0.5 })
    p.blob({ color: '#d98148', lat: 30, lon: 12, r: 10, wobble: 0.6 })
    p.polygon({ color: '#7fb93e', points: [[8, 60], [14, 95], [-18, 88], [-20, 120], [-58, 110], [-62, 30], [-30, 34]] })
    p.blob({ color: '#7fb93e', lat: 74, lon: 170, r: 26, wobble: 0.4 })
    p.blob({ color: '#fdf6e6', lat: -88, lon: 0, r: 17 })
  },
  sky: { paper: '#fdf9f0', scribble: '#a9d3ef', amount: 0.45 },
  face: { at: [12, 0], cheeks: '#f59ab0' },
  speaker: EARTH,
  tune: { bpm: 104, root: 60, scale: 'major', lead: 'toybox', drums: 'soft', melody: '0 . 2 4 . 2 4 . 5 . 4 2 - . . . 1 . 3 5 . 3 5 . 4 . 2 0 - . . .', bass: '0 3 4 0' },
  land: [72, 175],
  treat: {
    name: { en: 'apple', bg: 'ябълка' },
    build(k) {
      const g = k.group(k.ball(0.34, '#e2453a', { always: true, lumpy: 0.12 }), k.at(k.cyl(0.03, 0.03, 0.22, '#7a4a2b', { always: true }), 0, 0.28, 0))
      const leaf = k.at(k.ball(0.12, '#6fae3a', { always: true }), 0.12, 0.42, 0)
      leaf.scale.set(1.3, 0.4, 0.8)
      g.add(leaf)
      return g
    },
  },
  gem: { name: { en: 'Raindrop Pearl', bg: 'Дъждовна перла' }, color: '#58c4e6' },
  arrival: [
    { who: EARTH, mood: 'sad', text: { en: 'Oh… hello. I feel all grey and wobbly. My heart flew away with that sneeze!', bg: 'О… здравей. Чувствам се сива и клатушкаща се. Сърцето ми отлетя с онази кихавица!' } },
    { who: GIRL, text: { en: 'Don’t cry, Earth! You’ll make a puddle. I’ll find both halves.', bg: 'Не плачи, Земя! Ще направиш локва. Ще намеря и двете половинки.' } },
  ],
  restored: [{ who: EARTH, mood: 'joy', text: { en: 'My heart! It’s ticklish! Come back any time, {name}!', bg: 'Сърцето ми! Гъделичка ме! Идвай когато поискаш, {name}!' } }],
  chatter: {
    before: [{ en: 'Careful, you’re standing on my nose.', bg: 'Внимавай, стъпила си ми на носа.' }, { en: 'I’m spinning, you know. All day. Nobody claps.', bg: 'Аз се въртя, да знаеш. По цял ден. Никой не ръкопляска.' }],
    after: [{ en: 'Whee! Spinning is fun again!', bg: 'Уиии! Въртенето пак е забавно!' }],
  },
  activities: [
    {
      id: 'bubbles',
      kind: 'surface',
      at: [45, 60],
      title: { en: 'Bubble Trouble', bg: 'Балонена бъркотия' },
      how: { en: 'Pop 8 floating bubbles before the time runs out. Jump for the high ones!', bg: 'Спукай 8 летящи балончета, преди да изтече времето. Скачай за високите!' },
      controls: ['move', 'jump'],
      praise: [
        { en: 'Pop! Not bad at all.', bg: 'Пук! Никак не е зле.' },
        { en: 'Pop-tastic!', bg: 'Пук-страхотно!' },
        { en: 'You are the Queen of Pop!', bg: 'Ти си кралицата на пукането!' },
      ],
      start(a) {
        const w = a.surface, total = 8
        let popped = 0
        const bubbles = Array.from({ length: total }, (_, i) => {
          const o = a.kit.group(a.kit.ball(0.6, '#bfe6f5', { press: -0.2, glow: '#ffffff', always: true }), a.kit.halo(2.2, '#58c4e6'))
          a.root.add(w.place(o, 45 + Math.sin(i * 2.4) * 22, 60 + Math.cos(i * 2.4) * 34, { h: i % 2 ? 1.2 : 2.7 }))
          return { o, home: o.position.clone(), on: true }
        })
        const show = () => a.score(`${popped} / ${total}`)
        show()
        const end = () => a.finish(popped >= total ? (a.time < 32 ? 3 : 2) : 1)
        a.countdown(50, end)
        const chest = new Vector3()
        return {
          update() {
            chest.copy(a.player.position).addScaledVector(a.player.up, 1)
            bubbles.forEach((b, i) => {
              if (!b.on) return
              b.o.position.copy(b.home).addScaledVector(w.shape.up(b.home), Math.sin(a.time * 2 + i) * 0.25)
              if (b.o.position.distanceTo(chest) > 1.35) return
              b.on = b.o.visible = false
              popped++
              a.audio.play('pop', 1 + popped * 0.08)
              a.puff(b.o.position, '#bfe6f5', 12)
              show()
              if (popped === total) end()
            })
          },
        }
      },
    },
    {
      id: 'apples',
      kind: 'stage',
      at: [40, -80],
      title: { en: 'Apple Rain', bg: 'Ябълков дъжд' },
      how: { en: 'Run left and right and catch the apples. Leave the smelly socks alone!', bg: 'Тичай наляво и надясно и лови ябълките. Не пипай миризливите чорапи!' },
      controls: ['move'],
      praise: [
        { en: 'Some apples are very shy. Well done!', bg: 'Някои ябълки са много срамежливи. Браво!' },
        { en: 'Enough for a pie!', bg: 'Стигат за цял пай!' },
        { en: 'Enough for a pie as big as Jupiter!', bg: 'Стигат за пай колкото Юпитер!' },
      ],
      start(a) {
        const { kit } = a
        a.camera.position.set(0, 4.5, 13)
        a.camera.lookAt(0, 3.2, 0)
        const ground = kit.at(kit.ball(40, '#7fb93e'), 0, -40, 0)
        a.root.add(ground, kit.at(kit.tree({ h: 6 }), -7, -0.6, -4), kit.at(kit.tree({ h: 5, seed: 4 }), 7.5, -0.7, -3))
        const girl = a.girl()
        const basket = kit.lathe([[0, 0], [0.5, 0], [0.72, 0.5], [0.62, 0.5], [0.45, 0.1], [0, 0.1]], '#d98148')
        girl.hands.add(basket)
        girl.pose = 'carry'
        const falling: { o: ReturnType<typeof kit.group>; good: boolean; v: number }[] = []
        let caught = 0, x = 0
        a.score(caught)
        a.countdown(35, () => a.finish(caught >= 18 ? 3 : caught >= 9 ? 2 : 1))
        a.every(0.75, () => {
          const good = a.rng() > 0.25
          const o = good ? world.treat.build(kit) : kit.tube([[0, 0.5, 0], [0, 0, 0], [0.4, -0.1, 0]], 0.17, '#9fd18b')
          o.position.set((a.rng() - 0.5) * 11, 9, 0)
          a.root.add(o)
          falling.push({ o: o as never, good, v: 2.8 + a.time * 0.05 })
        })
        return {
          update(dt) {
            const dx = a.input.axis.x
            x = Math.max(-6, Math.min(6, x + dx * 8 * dt))
            girl.position.x = x
            girl.speed = Math.abs(dx) * 7
            girl.rotation.y += (dx * 1.3 - girl.rotation.y) * Math.min(1, dt * 10)
            for (const f of [...falling]) {
              f.o.position.y -= f.v * dt
              f.o.rotation.z += dt * 2
              const hit = Math.abs(f.o.position.x - x) < 0.95 && Math.abs(f.o.position.y - 2.4) < 0.4
              if (!hit && f.o.position.y > -0.4) continue
              falling.splice(falling.indexOf(f), 1)
              f.o.removeFromParent()
              if (!hit) a.puff(f.o.position, '#7fb93e', 4)
              else if (f.good) {
                a.score(++caught)
                a.audio.play('fruit', 1 + (caught % 6) * 0.08)
              } else {
                caught = Math.max(0, caught - 1)
                a.score(caught)
                a.audio.play('oops')
                a.puff(f.o.position, '#9fd18b', 14)
              }
            }
          },
        }
      },
    },
  ],
  build(w) {
    const { kit } = w
    w.scatter(16, (i) => kit.tree({ h: 2.6 + w.rng() * 1.5, seed: i, style: i % 3 ? 'round' : 'pine' }), { solid: 0.35 })
    w.scatter(30, (i) => kit.flower(['#e94fb0', '#ffd21f', '#fff'][i % 3], 0.6))

    const face = kit.face(0.7, 'happy', { eyes: 'dot' }, 0.42)
    face.position.set(0, 0.95, 0.75)
    const shell = kit.ring(0.42, 0.3, '#e9a35c')
    const snail = kit.group(kit.at(kit.capsule(0.28, 1.3, '#f3d9a4'), 0, 0.28, 0.1, 1.57), kit.at(shell, 0, 0.85, -0.25, 0, 1.57), kit.at(kit.ball(0.4, '#f3d9a4'), 0, 0.95, 0.75), face)
    const gem = w.gem(0, 58, 118, { hidden: true, hint: { en: 'Snails know secrets. Slowly.', bg: 'Охлювите знаят тайни. Бавно.' } })
    w.npc({
      object: snail, face, at: [60, 110], speaker: SNAIL,
      lines: () => {
        gem.reveal()
        return [{ who: SNAIL, text: { en: 'I found a pearl. It took me… nine… years… to carry it here.', bg: 'Намерих перла. Носих я дотук… девет… години.' } }]
      },
    })
    w.gem(1, -40, 70, { h: 2.4, hint: { en: 'One pearl floats high, far in the south. Rocket boots!', bg: 'Една перла се носи високо, далеч на юг. Ракетни ботуши!' } })
    w.gem(2, -86, 0, { hint: { en: 'The very bottom of the Earth is white and chilly…', bg: 'Най-долният край на Земята е бял и студен…' } })
  },
}
export default world
