import { type Object3D, Vector3 } from 'three'
import type { Face } from '../../art/face'
import type { L } from '../../core/i18n'
import { clamp, damp, ease, lerp } from '../../core/math'
import type { Activity, ActivityDef } from '../../game/api'
import { C, granny, heartGeo, toy, type Toy, TOYS } from './parts'

const TOTAL = 8, SECONDS = 70, STEPS = 240

/** The ring of little hearts follows a soft heart outline, like in the drawing. Evenly spaced, u = 0..1. */
const track: [number, number][] = (() => {
  const raw: [number, number, number][] = []
  let len = 0
  for (let i = 0; i <= 720; i++) {
    const t = (i / 720) * Math.PI * 2
    const hx = 16 * Math.sin(t) ** 3, hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
    const x = hx * 0.29 * 0.55 + Math.sin(t) * 4.8 * 0.45, y = hy * 0.29 * 0.55 + Math.cos(t) * 4.2 * 0.45
    if (i) len += Math.hypot(x - raw[i - 1][0], y - raw[i - 1][1])
    raw.push([x, y, len])
  }
  return Array.from({ length: STEPS }, (_, k) => {
    const p = raw.find((q) => q[2] >= (k / STEPS) * len) ?? raw[0]
    return [p[0], p[1]] as [number, number]
  })
})()
function onTrack(u: number, out: Vector3) {
  const f = (((u % 1) + 1) % 1) * STEPS, i = Math.floor(f) % STEPS, a = track[i], b = track[(i + 1) % STEPS]
  return out.set(lerp(a[0], b[0], f - i), lerp(a[1], b[1], f - i), 0)
}

const tmpA = new Vector3(), tmpB = new Vector3()

interface Card {
  o: Object3D
  spin: Object3D
  toy: Object3D
  kind: Toy
  u: number
  /** 0 = closed, 1 = open. */
  open: boolean
  turn: number
  gone: boolean
  shake: number
  size: number
  pop: number
}

function start(a: Activity) {
  const { kit } = a
  a.sky('#fff4f8', '#f5a9cd', 0.4)

  // --- scenery: a pink hill with her and Granny Yarn cheering ---
  a.root.add(kit.at(kit.ball(46, C.pale), 0, -51.2, -10))
  const girl = a.girl()
  girl.position.set(-8.4, -5.4, -1)
  girl.scale.setScalar(1.75)
  girl.rotation.y = 0.45
  const gran = granny(kit)
  gran.object.position.set(8.5, -5.4, -1)
  gran.object.scale.setScalar(1.25)
  gran.object.rotation.y = -0.45
  a.root.add(gran.object)
  const far = kit.many(heartGeo(kit, 0.5, 0.2), 12, '#fff', (i, o) => {
    const s = i % 2 ? 1 : -1
    o.position.set(s * (8 + ((i * 3.7) % 9)), -2 + ((i * 2.9) % 9), -9)
    o.rotation.z = Math.sin(i * 5) * 0.25
    o.scale.setScalar(0.8 + (i % 3) * 0.35)
    return ['#ffc1d6', C.pale, '#ffe3a8'][i % 3]
  })
  a.root.add(far)

  const big = kit.group(kit.mesh(heartGeo(kit, 2.25, 0.8, 0.35), C.magenta))
  const face: Face = kit.face(2.7, 'happy', { lashes: true, cheeks: '#ff9db0' })
  face.position.set(0, 0.62, 0.79)
  const tummy = kit.heartling(0.85, C.pink)
  tummy.position.set(0, -0.95, 0.79)
  big.add(face, tummy)
  big.position.y = -0.1
  a.root.add(big)

  const halo = kit.halo(3.7, '#f0b400')
  halo.visible = false
  a.root.add(halo)

  let cards: Card[] = [], openNow: Card[] = [], pairs = 0, misses = 0, round = 0, ringT = 0, closing = 0, sel = 0, keys = !a.input.touch, armed = true, repeat = 0, moodT = 0, bump = 0, wait = 0
  let mx = a.input.pointer.x, my = a.input.pointer.y
  const mood = (m: Face['mood'], sec: number) => {
    face.setMood(m)
    moodT = sec
  }
  /** In the score bar, so it never covers the hearts. */
  let whispers = 0
  const whisper = (text: L) => {
    const n = ++whispers
    a.hint(text)
    a.after(3.2, () => n === whispers && a.hint())
  }
  const show = () => a.score(`${pairs} / ${TOTAL}`)

  function card(kind: Toy, u: number, size: number): Card {
    const body = kit.mesh(heartGeo(kit, size, 0.42 * size), C.pink)
    const front = kit.face(size * 1.25, 'happy', { eyes: 'dot' })
    front.position.set(0, 0.12 * size, 0.43 * size)
    const string = kit.tube([[0, -1.1 * size, 0], [0.12 * size, -1.32 * size, 0], [-0.06 * size, -1.55 * size, 0], [0.05 * size, -1.75 * size, 0]], 0.04, C.ink)
    const plate = kit.mesh(heartGeo(kit, size * 0.8, 0.02, 0.02), C.cream)
    plate.position.z = -0.42 * size
    const t = toy(kit, kind)
    t.rotation.y = Math.PI
    t.position.set(0, 0.1 * size, -0.62 * size)
    t.scale.setScalar(size * 0.98)
    t.visible = false
    const spin = kit.group(body, front, plate, t), o = kit.group(spin, string)
    o.name = 'card'
    o.userData = { kind }
    a.root.add(o)
    return { o, spin, toy: t, kind, u, open: false, turn: 0, gone: false, shake: 0, size, pop: 0 }
  }
  function deal() {
    round++
    const kinds = round === 1 ? TOYS.slice(0, 3) : TOYS, deck = [...kinds, ...kinds]
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(a.rng() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]]
    }
    cards = deck.map((k, i) => card(k, (i + 0.5) / deck.length, round === 1 ? 1.05 : 0.88))
    cards.forEach((c, i) => (c.pop = -i * 0.07))
    sel = 0
    a.audio.play('sparkle')
    if (round === 1) {
      // A quick peek, so it is clear what is inside.
      wait = 2.4
      a.after(0.7, () => cards.forEach((c) => (c.open = true)))
      a.after(2.1, () => cards.forEach((c) => (c.open = false)))
    } else {
      wait = 0.8
      whisper({ en: 'Round two! Now they dance!', bg: 'Втори кръг! Сега танцуват!' })
    }
  }
  function shut() {
    for (const c of openNow) c.open = false
    openNow = []
    closing = 0
  }
  function flip(c: Card) {
    if (c.gone || wait > 0 || openNow.includes(c) && !closing) return
    if (closing) {
      const same = openNow.includes(c)
      shut()
      if (same) return
    }
    c.open = true
    openNow.push(c)
    a.audio.play('pop', 0.9 + openNow.length * 0.2)
    if (openNow.length < 2) return
    const [p, q] = openNow
    if (p.kind === q.kind) {
      openNow = []
      p.gone = q.gone = true
      void hug(p, q)
      return
    }
    misses++
    closing = 0.95
    a.after(0.28, () => {
      a.audio.play('boing')
      p.shake = q.shake = 0.6
      if (moodT <= 0 || face.mood === 'silly') mood('silly', 0.9)
    })
  }
  async function hug(p: Card, q: Card) {
    pairs++
    show()
    const last = pairs === TOTAL, next = pairs === 3
    if (last) a.countdown(undefined)
    await a.tween(0.3, () => {})
    if (p.o.position.x > q.o.position.x) [p, q] = [q, p]
    const pf = p.o.position.clone(), qf = q.o.position.clone(), to = new Vector3(), s = p.size
    a.audio.play('collect', 1 + pairs * 0.05)
    await a.tween(0.38, (k) => {
      p.o.position.lerpVectors(pf, to.set(-0.95 * s, 0.1, 2.4), k)
      q.o.position.lerpVectors(qf, to.set(0.95 * s, 0.1, 2.4), k)
    })
    if (p.kind === 'sock') {
      a.audio.play('sneeze')
      mood('sneeze', 1.8)
      whisper({ en: 'Two socks! They hugged. Oh, what a smell!', bg: 'Два чорапа! Гушнаха се. Ух, каква миризма!' })
      for (const c of cards) c.shake = 1.2
      a.puff(to.set(0, 0.3, 3), '#9fd18b', 22, 0.4)
    } else {
      a.audio.play('squeak')
      mood('joy', 1.1)
    }
    a.confetti(to.set(0, 0.6, 3), [C.pink, C.pale, C.magenta, C.yellow], 26, 0.55)
    await a.tween(0.36, (k) => {
      const w = Math.sin(k * Math.PI)
      p.o.scale.set(1 - w * 0.28, 1 + w * 0.16, 1)
      q.o.scale.copy(p.o.scale)
      p.o.position.x = -(0.95 - w * 0.3) * s
      q.o.position.x = -p.o.position.x
    }, ease.linear)
    const y0 = p.o.position.y
    await a.tween(0.26, (k) => {
      for (const [c, d] of [[p, -1], [q, 1]] as const) {
        c.o.position.set(d * 0.95 * s * (1 - k), lerp(y0, -0.9, k), lerp(2.4, 0.9, k))
        c.o.scale.setScalar(1 - k * 0.97)
      }
    })
    p.o.visible = q.o.visible = false
    a.audio.play('squish')
    bump = 1
    girl.pose = 'cheer'
    a.after(0.9, () => (girl.pose = 'auto'))
    if (last) a.finish(misses <= 9 ? 3 : 2)
    else if (next) deal()
  }

  /** Moves the halo round the ring, whichever way round fits the pressed direction. */
  let way = 1
  function go(x: number, y: number) {
    const n = cards.length, next = onTrack(cards[sel].u + ringT + 0.04, tmpA), prev = onTrack(cards[sel].u + ringT - 0.04, tmpB)
    const dx = next.x - prev.x, dy = next.y - prev.y, cos = (dx * x + dy * y) / (Math.hypot(dx, dy) || 1)
    // Pressing straight outwards: just carry on the same way.
    if (Math.abs(cos) > 0.3) way = Math.sign(cos)
    for (let k = 0; k < n; k++) {
      sel = (sel + way + n) % n
      if (!cards[sel].gone) break
    }
    a.audio.play('click')
  }

  show()
  a.countdown(SECONDS, () => a.finish(pairs >= 5 ? 2 : 1))
  deal()

  a.onUpdate((dt, t) => {
    // on touch screens held upright the whole ring must still fit
    const need = Math.max(6.4, 6.7 / a.camera.aspect)
    a.camera.position.set(0, 0.25, need / Math.tan((25 * Math.PI) / 180))
    a.camera.lookAt(0, 0.25, 0)
    if (round === 2) ringT += dt * (12 / 360)
    moodT -= dt
    if (moodT <= 0 && moodT > -1) {
      moodT = -2
      face.setMood('happy')
    }
    face.update(dt)
    gran.face.update(dt)
    gran.needles.rotation.z = Math.sin(t * 7) * 0.08
    bump = Math.max(0, bump - dt * 2.4)
    const b = Math.sin(t * 2.4) * 0.015 + Math.sin(bump * Math.PI * 2) * bump * 0.12
    big.scale.set(1 + b, 1 - b, 1)
    cards.forEach((c, i) => {
      c.turn += ((c.open || c.gone ? 1 : 0) - c.turn) * damp(16, dt)
      c.spin.rotation.y = c.turn * Math.PI
      c.toy.visible = c.turn > 0.3
      c.shake = Math.max(0, c.shake - dt)
      if (c.gone) {
        c.o.rotation.z *= 1 - damp(8, dt)
        return
      }
      c.pop = Math.min(1, c.pop + dt * 3)
      onTrack(c.u + ringT, c.o.position)
      c.o.position.y += Math.sin(t * 2 + i * 1.9) * 0.07
      c.o.rotation.z = Math.sin(t * 1.6 + i * 2.3) * 0.06 + Math.sin(t * 34) * c.shake * 0.35
      c.o.scale.setScalar(Math.max(0.001, ease.back(clamp(c.pop))) * (i === sel && halo.visible ? 1.08 : 1))
    })
  })

  return {
    update(dt: number) {
      wait -= dt
      if (closing > 0) {
        closing -= dt
        if (closing <= 0) shut()
      }
      const { axis, pointer } = a.input
      if (cards[sel]?.gone) {
        const from = cards[sel].o.position
        let d = Infinity
        cards.forEach((c, i) => {
          if (c.gone || c.o.position.distanceTo(from) >= d) return
          d = c.o.position.distanceTo(from)
          sel = i
        })
      }
      const push = Math.max(Math.abs(axis.x), Math.abs(axis.y))
      repeat -= dt
      if (push < 0.35) armed = true
      else if (push > 0.5 && (armed || repeat <= 0)) {
        repeat = armed ? 0.42 : 0.24
        armed = false
        if (keys) go(axis.x, axis.y)
        keys = true
      }
      const live = () => cards.filter((c) => !c.gone).map((c) => c.o)
      const moved = Math.abs(pointer.x - mx) + Math.abs(pointer.y - my) > 0.002
      if (moved || pointer.pressed) {
        mx = pointer.x
        my = pointer.y
        const hit = a.pick([...live(), big])
        const i = cards.findIndex((c) => c.o === hit)
        if (i >= 0) sel = i
        keys = i >= 0 && !a.input.touch
        if (pointer.pressed && i >= 0) flip(cards[i])
        else if (pointer.pressed && hit === big && bump <= 0) {
          a.audio.play('giggle')
          bump = 1
          mood('joy', 0.7)
        }
      }
      if (a.input.pressed('go')) {
        if (!keys) keys = true
        else if (cards[sel]) flip(cards[sel])
      }
      const c = cards[sel]
      halo.visible = keys && !!c && !c.gone
      if (halo.visible) halo.position.copy(c.o.position).setZ(-0.55)
      halo.scale.setScalar(c ? c.size : 1)
    },
  }
}

export const pairs: ActivityDef = {
  id: 'pairs',
  kind: 'stage',
  at: [-5, 65],
  title: { en: 'Hug Pairs', bg: 'Двойки за гушкане' },
  how: { en: 'Turn over two hearts. Find the same toys so they can hug!', bg: 'Обърни две сърчица. Намери еднаквите играчки, за да се гушнат!' },
  controls: ['pointer', 'move', 'go'],
  praise: [
    { en: 'A lovely first cuddle!', bg: 'Чудесна първа гушка!' },
    { en: 'So many happy hugs!', bg: 'Колко щастливи прегръдки!' },
    { en: 'You remember everything, like an elephant in love!', bg: 'Помниш всичко, като влюбен слон!' },
  ],
  start,
}
