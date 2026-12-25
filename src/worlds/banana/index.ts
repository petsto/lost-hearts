import { Group, Object3D, Vector3 } from 'three'
import { bananaWorld } from '../../art/shape'
import type { WorldDef } from '../../game/api'
import { GIRL } from '../../game/ui'
import { home, monkey, SPOTS } from './monkey'
import { BANANA, Kiko, BOBO, CORAL, CREAM, DEEP, fuse, MAGENTA, nana, pants, peel, slip, sock, STALK, stamp, WHITE, WORM, worm, YELLOW } from './props'
import { THINGS, tower } from './tower'

const TXT = {
  boing: { en: 'BOING!', bg: 'БОЙНГ!' },
  slip: { en: 'Wheee-oops!', bg: 'Ууууу-пс!' },
}

const world: WorldDef = {
  id: 'banana',
  radius: 10,
  shape: () => bananaWorld(10),
  paint(p) {
    p.fill(YELLOW)
    p.blob({ color: CREAM, lat: 0, lon: 90, r: 45, squash: 0.6, line: false })
    // the long pen lines from the drawing
    for (const at of [48, 132]) p.custom(MAGENTA, (d, lat, lon) => Math.abs(lat) < 68 && Math.abs(Math.abs(lon) - at - Math.sin(lat * 0.09 + at) * 1.6) < 2)
    p.band({ color: MAGENTA, from: 70, to: 91, wobble: 0.3 })
    p.band({ color: MAGENTA, from: -91, to: -70, wobble: 0.3 })
    for (const [lat, lon, r] of [[35, -95, 5], [-25, -140, 4], [-55, 35, 4], [55, 150, 5]]) p.blob({ color: STALK, lat, lon, r })
  },
  sky: { paper: '#fff8e6', scribble: '#f7b9df', amount: 0.4 },
  face: { at: [10, 0], width: 50, eyes: 'dot', lashes: false },
  speaker: BANANA,
  spaceExtras(kit, r) {
    const orbit = new Group(), riders: Object3D[] = []
    for (let i = 0; i < 4; i++) {
      const o = i < 3 ? kit.group(nana(kit, 4), kit.halo(8, '#ffb03a')) : pants(kit)
      if (i === 3) o.scale.setScalar(3)
      riders.push(o)
      orbit.add(o)
    }
    const stalk = kit.at(kit.cyl(1.5, 2.6, 3, STALK), 0, 0, 0)
    stalk.position.copy(bananaWorld(r).point(88, 0, -0.6))
    stalk.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), bananaWorld(r).up(bananaWorld(r).point(90, 0)))
    return {
      object: kit.group(orbit, stalk),
      update(dt, t) {
        riders.forEach((o, i) => {
          const a = t * 0.35 + i * 0.95
          o.position.set(-6 + Math.sin(a) * r * 1.8, Math.sin(a * 2 + i) * 2, Math.cos(a) * r * 1.8)
          o.rotation.z += dt * (i === 3 ? 1.6 : 0.8)
        })
      },
    }
  },
  tune: { bpm: 116, root: 62, scale: 'major', lead: 'wobble', drums: 'bouncy', melody: '0 2 4 . 5 4 2 . 4 . 7 . 4 - . . 3 5 7 . 8 7 5 . 4 2 1 . 0 - . .', bass: '0 3 4 0' },
  land: [-22, 27],
  treat: { name: { en: 'baby banana', bg: 'бананче' }, build: (kit) => nana(kit, 0.8) },
  gem: { name: { en: 'Giggle Topaz', bg: 'Кикотещ се топаз' }, color: '#ffa81f' },
  arrival: [
    { who: BANANA, mood: 'sad', text: { en: 'Knock knock! Who’s there? Not my heart. It left. And that’s not even funny!', bg: 'Чук-чук! Кой е? Не е сърцето ми. То отлетя. И изобщо не е смешно!' } },
    { who: BOBO, mood: 'joy', text: { en: 'Hee-hee! I found some pants. They make a lovely hat!', bg: 'Хи-хи! Намерих едни гащи. Страхотна шапка стават!' } },
    { who: BANANA, mood: 'sad', text: { en: 'A banana with no pants is just… lunch! Help me, please!', bg: 'Банан без гащи си е направо… закуска! Помогни ми!' } },
    { who: GIRL, text: { en: 'Don’t worry. I’ll get your heart and your pants!', bg: 'Спокойно. Ще ти върна и сърцето, и гащите!' } },
  ],
  restored: [
    { who: BANANA, mood: 'joy', text: { en: 'My heart! My giggles! Ha! I haven’t even told the joke yet!', bg: 'Сърцето ми! Смехът ми! Ха! Още не съм казал вица, а вече се кикотя!' } },
    { who: BANANA, mood: 'joy', text: { en: '{name}, you’re the best. I’d give you a hug, but I only bend one way.', bg: '{name}, върхът си! Бих те прегърнал, ама се огъвам само на една страна.' } },
  ],
  chatter: {
    before: [
      { en: 'I feel flat. Bananas should never feel flat.', bg: 'Чувствам се като бананово пюре.' },
      { en: 'What’s yellow and sad? …Me. That was the whole joke.', bg: 'Кое е жълто и тъжно? …Аз. Това беше целият виц.' },
      { en: 'It’s breezy without pants.', bg: 'Малко ми духа без гащи.' },
    ],
    after: [
      { en: 'Why am I curved? Because straight is boring! HA!', bg: 'Защо съм крив? Защото правите банани са скучни! ХА!' },
      { en: 'I’m so happy I could split!', bg: 'Толкова съм щастлив, че ще се обеля от радост!' },
      { en: 'Want to hear a joke? Ha ha ha! …I forgot it.', bg: 'Искаш ли виц? Ха-ха-ха! …Забравих го.' },
    ],
  },
  activities: [tower, monkey],
  build(w) {
    const { kit } = w
    // First thing she sees: Banana's face, with the tip bending away behind it.
    w.player.teleport(-18, 3, 0)

    // Bunch palms
    const spots: [number, number][] = [[58, 40], [62, -75], [-8, 150], [28, 165], [-62, -120], [-60, 130]]
    const anchors = spots.map(([lat, lon], i) => w.place(new Object3D(), lat, lon, { heading: i * 70, scale: 0.9 + (i % 3) * 0.15, solid: 0.35 }))
    const palm = kit.tree({ style: 'palm', h: 3.8 })
    for (let i = 0; i < 3; i++) {
      const b = nana(kit, 0.95, { always: false }), a = i * 2.1
      b.position.set(0.6 + Math.cos(a) * 0.33, 3.05, Math.sin(a) * 0.33)
      b.rotation.set(0, -a, 0)
      palm.add(b)
    }
    w.root.add(stamp(fuse(palm), anchors))

    // Flowers in three colours, away from everything she has to see or reach
    const avoid: [number, number, number][] = [...SPOTS, ...spots].map(([lat, lon]) => [lat, lon, 7])
    avoid.push([15, 58, 14], [22, 74, 12], [-38, -45, 14], [-50, 85, 18], [50, -60, 16], [47, 47, 14], [60, 105, 12], [-8, 3, 14])
    for (const [i, c] of [MAGENTA, WHITE, CORAL].entries()) {
      const beds = w.scatter(11, () => new Object3D(), { avoid })
      w.root.add(stamp(fuse(kit.flower(c, 0.75 + i * 0.1)), beds))
    }

    // Slippery peels, just for fun
    const rinds = ([[-2, 38], [-40, 25], [28, -20], [15, -95], [-10, 110], [40, 95], [-48, -110], [44, -165]] as const).map(([lat, lon], i) => w.place(new Object3D(), lat, lon, { heading: i * 50, scale: 1.15 }))
    w.root.add(stamp(peel(kit), rinds))
    for (const r of rinds) w.trigger(r, 0.9, () => slip(w, w.player) && w.toast(TXT.slip))

    // Tip stalk
    w.place(kit.cyl(1.2, 1.9, 2.6, STALK), 88, 0, { h: -0.3 })
    w.solid(w.point(90, 0), 1.7, 3)

    // Washing line. The empty peg is where the pants belong.
    const line = new Group()
    for (const s of [-1, 1]) line.add(kit.at(kit.cyl(0.09, 0.12, 3.1, STALK), s * 2.6, -0.4, 0), kit.at(kit.ball(0.17, MAGENTA), s * 2.6, 2.75, 0))
    const sag = (x: number) => 2.6 - 0.28 * (1 - (x / 2.6) ** 2)
    line.add(kit.tube([-2.6, -1.3, 0, 1.3, 2.6].map((x) => [x, sag(x), 0]), 0.035, '#6b4334'))
    const washing = [sock(kit, DEEP, MAGENTA), sock(kit, '#8cc6ec', WHITE), sock(kit, '#f58fb0', YELLOW)].map((o, i) => {
      const x = [-1.85, -1.05, 1.75][i]
      return kit.at(o, x, sag(x) - 0.03, 0)
    })
    const back = pants(kit)
    back.rotation.x = Math.PI
    const clean = kit.at(kit.group(back), 0.4, sag(0.4) - 0.05, 0)
    line.add(...washing, clean)
    line.add(kit.many(kit.box(0.09, 0.3, 0.12, CORAL).geometry, 5, CORAL, (i, d) => {
      const x = [-1.85, -1.05, 1.75, 0.1, 0.7][i]
      d.position.set(x, sag(x) + 0.03, 0)
    }))
    // one guilty paw print
    line.add(kit.at(kit.sticker(1.1, 1.1, (g) => {
      g.fillStyle = '#8a5a35'
      for (const [x, y, r] of [[70, 86, 30], [32, 50, 13], [58, 30, 14], [88, 32, 14], [112, 56, 12]]) {
        g.beginPath()
        g.arc(x, y, r, 0, 7)
        g.fill()
      }
    }), 0.4, 0.06, 0.5, -Math.PI / 2))
    w.place(line, -50, 85, { heading: 270 })
    for (const s of [-1, 1]) w.solid(line.localToWorld(new Vector3(s * 2.6, 0, 0)), 0.2)

    // Peel trampoline
    const mat = kit.at(kit.ball(1.2, CREAM), 0, 0.3, 0)
    mat.scale.y = 0.12
    const dish = kit.group(kit.lathe([[0.9, 0], [1.25, 0.12], [1.5, 0.42], [1.4, 0.5], [1.15, 0.32]], DEEP), mat, kit.at(kit.ring(0.7, 0.05, MAGENTA), 0, 0.42, 0, Math.PI / 2))
    for (let i = 0; i < 4; i++) {
      const flap = kit.tube([[1.35, 0.42, 0], [1.9, 0.5, 0], [2.35, 0.15, 0], [2.7, 0.12, 0]], 0.42, YELLOW, { taper: 0.75 })
      flap.scale.y = 0.6
      flap.rotation.y = i * 1.57 + 0.4
      dish.add(flap)
    }
    const tramp = w.place(fuse(dish), 50, -60)
    w.trigger(tramp, 1.4, () => {
      w.player.launch(16)
      w.audio.play('boing')
      w.toast(TXT.boing)
      void w.tween(0.6, (k) => tramp.scale.set(1, 1 + Math.sin(k * 14) * (1 - k) * 0.4, 1), (k) => k)
    })

    // A first try at a tower shows where the tower game is.
    const pile = new Group()
    let y = 0
    for (const i of [0, 1, 4]) {
      const t = THINGS[i](kit)
      t.o.position.set([0, 0.25, 0, 0, -0.2][i], y, 0)
      t.o.rotation.z = [0, 0.05, 0, 0, -0.1][i]
      y += t.top
      pile.add(t.o)
    }
    w.place(fuse(pile), 47, 47, { heading: 200, scale: 0.75, solid: 0.95 })

    const gem = w.gem(1, 22, 74, { hidden: true, hint: { en: 'A very serious worm knows a riddle.', bg: 'Един много сериозен червей знае гатанка.' } })
    w.gem(0, 60, 105, { hint: { en: 'Look on the inside of Banana’s bend, up near the top.', bg: 'Погледни откъм вътрешната страна на банана, горе до върха.' } })
    w.gem(2, -84, 0, { h: 3.9, hint: { en: 'Something giggles above Banana’s bottom tip. Rocket boots!', bg: 'Нещо се кикоти над долния край на банана. Ракетни ботуши!' } })

    // Inspector Worm
    const inspector = worm(kit)
    w.onUpdate((dt) => inspector.update(dt))
    let asked = gem.found
    w.npc({
      object: inspector.object, face: inspector.face, at: [15, 58], heading: 230, speaker: WORM, solid: 0.7,
      lines: () => {
        if (asked) return [{ who: WORM, text: { en: 'I measured him today. Still bent. Very, very bent.', bg: 'Измерих го днес. Още е крив. Много, много крив.' } }]
        return (async () => {
          const i = await w.ask({ who: WORM, text: { en: 'Official riddle! Why did the banana go to the doctor?', bg: 'Служебна гатанка! Защо бананът не ходи на плаж?' } }, [
            { en: 'He wasn’t peeling well.', bg: 'Защото веднага се обелва.' },
            { en: 'He had a tummy monkey.', bg: 'Защото се срамува от банския.' },
          ])
          asked = true
          await w.say({ who: WORM, text: i === 0
            ? { en: 'Correct! Most serious. Take this shiny evidence.', bg: 'Вярно! Напълно сериозно. Вземи това лъскаво доказателство.' }
            : { en: 'Wrong, but beautifully wrong. The prize is yours.', bg: 'Грешно, но толкова хубаво сбъркано! Наградата е твоя.' } })
          gem.reveal()
          w.audio.play('giggle')
        })()
      },
    })

    // Kiko, with whatever is on his head today
    const bobo = new Kiko(kit)
    home.bobo = bobo
    w.npc({
      object: bobo, face: bobo.face, at: [-38, -45], heading: 60, speaker: BOBO, solid: 0,
      lines: () => [{ who: BOBO, mood: 'joy', text: w.isDone('monkey')
        ? { en: 'I wear a sock now. Much more stylish.', bg: 'Вече нося чорап. Много по-модерно е.' }
        : { en: 'Pants? What pants? This is my fancy hat.', bg: 'Гащи ли? Какви гащи? Това ми е официалната шапка.' } }],
    })
    w.onUpdate((dt) => {
      const done = w.isDone('monkey')
      bobo.pants.visible = !done
      bobo.sock.visible = clean.visible = done
      washing[0].visible = !done
      bobo.update(dt)
    })
  },
}
export default world
