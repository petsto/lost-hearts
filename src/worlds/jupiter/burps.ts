import { type Object3D, SphereGeometry } from 'three'
import type { Mood } from '../../art/face'
import { clamp, ease } from '../../core/math'
import type { Activity, ActivityDef } from '../../game/api'
import { bean, C, moon, MOONS } from './props'

const T = {
  listen: { en: 'Shh… listen!', bg: 'Шшт… слушай!' },
  turn: { en: 'Your turn, maestro!', bg: 'Твой ред е, маестро!' },
  oops: { en: 'Oops, pardon! Once more.', bg: 'Опа, пардон! Още веднъж.' },
  again: { en: 'Forgot it? Listen again!', bg: 'Забрави ли я? Чуй я пак!' },
  great: { en: 'Bravo! A longer one!', bg: 'Браво! А сега по-дълга!' },
  mega: { en: 'Uh-oh… here comes a BIG one!', bg: 'Олеле… идва нещо ГОЛЯМО!' },
}
const LENGTHS = [2, 3, 4, 5, 6], PACE = [0.7, 0.7, 0.55, 0.55, 0.45]
const X = [-6.1, -2.75, 2.75, 6.1], Z = [0.9, -0.5, -0.5, 0.9]
const JR = 11
/** Seconds a moon stays squashed; shorter than the quickest beat, so two equal notes look like two. */
const SING = 0.36

/** Jupiter as in the drawing: orange top, scribbled grey belt, yellow tummy. */
function giant(a: Activity) {
  const { kit } = a, slice = (r: number, from: number, to: number) => new SphereGeometry(r, 56, 20, 0, Math.PI * 2, from, to - from)
  const tilt = kit.group(
    kit.mesh(slice(JR, 0, 1.5), C.orange),
    kit.mesh(slice(JR * 1.012, 1.42, 1.72), C.belt, { press: 0.2 }),
    kit.mesh(slice(JR, 1.68, Math.PI), C.yellow),
  )
  for (let k = 0; k < 3; k++) {
    const pts = Array.from({ length: 19 }, (_, i): [number, number, number] => {
      const lon = -1.35 + i * 0.15, th = 1.49 + k * 0.08 + (i % 2 ? 0.03 : -0.03), r = JR * 1.013
      return [Math.sin(lon) * Math.sin(th) * r, Math.cos(th) * r, Math.cos(lon) * Math.sin(th) * r]
    })
    tilt.add(kit.tube(pts, 0.05, C.dark))
  }
  tilt.rotation.z = -0.13
  const face = kit.face(9.4, 'happy', { lashes: true }, JR * 1.02)
  face.rotation.x = -0.36
  return { object: kit.group(tilt, face), face }
}

function start(a: Activity) {
  const { kit, audio, input } = a
  audio.music(undefined) // the moons are the band now
  a.sky('#fdf9f0', '#a9d3ef', 0.5)
  a.root.add(kit.at(kit.ball(60, C.pale, { press: 0.1 }), 0, -60, 0))

  const jup = giant(a), J0 = { y: 1.6, z: -13 }
  jup.object.position.set(0, J0.y, J0.z)
  a.root.add(jup.object)

  const singers = MOONS.map((m, i) => {
    const { object, face } = moon(kit, i), body = kit.group(object), stand = kit.group()
    const drum = kit.group(
      kit.cyl(1.05, 0.95, 1.2, ['#e9806e', '#3f94d6', '#c92fa0', '#7fb93e'][i]),
      kit.at(kit.ring(1.05, 0.1, C.cream), 0, 1.2, 0, Math.PI / 2),
      kit.at(kit.ring(0.97, 0.1, C.cream), 0, 0.1, 0, Math.PI / 2),
      kit.at(kit.cyl(1.0, 1.0, 0.06, C.cream), 0, 1.17, 0),
    )
    const badge = kit.sticker(0.8, 0.8, (g, W) => {
      g.translate(W / 2, W / 2)
      g.lineWidth = 6
      g.strokeStyle = '#23202a'
      g.lineCap = g.lineJoin = 'round'
      g.fillStyle = '#fffdf6'
      g.beginPath()
      g.ellipse(0, 0, W * 0.44, W * 0.42, 0, 0, 7)
      g.fill()
      g.stroke()
      g.rotate([Math.PI, -Math.PI / 2, Math.PI / 2, 0][i])
      g.lineWidth = 11
      g.beginPath()
      g.moveTo(-W * 0.24, 0)
      g.lineTo(W * 0.22, 0)
      g.moveTo(W * 0.04, -W * 0.18)
      g.lineTo(W * 0.24, 0)
      g.lineTo(W * 0.04, W * 0.18)
      g.stroke()
    })
    badge.position.set(0, 0.62, 1.1)
    const halo = kit.halo(m.r * 4.1, '#ffb03a')
    halo.position.set(0, 1.25 + m.r, -0.5)
    halo.visible = false
    body.position.y = 1.2 + m.r
    stand.add(drum, body, halo, badge)
    stand.position.set(X[i], 0, Z[i])
    stand.rotation.y = -X[i] * 0.05
    a.root.add(stand)
    return { stand, body, face, halo, home: 1.2 + m.r, sing: 0, hop: 0, dizzy: 0, joy: 0, hover: 0, fly: 0, vy: 0, mood: 'happy' as Mood }
  })
  const stands: Object3D[] = singers.map((s) => s.stand)

  const girl = a.girl()
  girl.scale.setScalar(1.2)
  girl.position.set(0, 0, 3.4)
  girl.rotation.y = Math.PI
  const spoon = kit.group(kit.at(kit.capsule(0.045, 0.75, '#a4622f', { always: true }), 0, -0.35, 0))
  const bowl = kit.at(kit.ball(0.17, '#a4622f', { always: true }), 0, -0.85, 0)
  bowl.scale.set(1, 1.25, 0.5)
  spoon.add(bowl)
  spoon.position.set(0, -0.5, 0)
  girl['arms'][1].add(spoon)
  let facing = Math.PI

  // three beans: every mistake, Jupiter eats one
  const beans = [0, 1, 2].map((i) => {
    const o = bean(kit, 0.34)
    o.position.set(2.5 + i * 1.05, 0.28, 3.9 - i * 0.12)
    a.root.add(o)
    return { o, eaten: 0, x: o.position.x, z: o.position.z }
  })

  let round = 0, tune: number[] = [], pos = 0, mistakes = 0, idle = 0, finale = 0
  let phase: 'show' | 'play' | 'pause' | 'finale' = 'show', clock = 0, shown = 0
  let swell = 0, jupMood: Mood = 'happy', jupHold = 0, target = 0

  const score = () => a.score(`${round} / 5 ${tune.length ? ` ${'●'.repeat(pos)}${'○'.repeat(tune.length - pos)}` : ''}`)
  const compose = () => {
    tune = []
    while (tune.length < LENGTHS[round]) {
      const n = Math.floor(a.rng() * 4), k = tune.length
      if (k > 1 && tune[k - 1] === n && tune[k - 2] === n) continue
      if (k === LENGTHS[round] - 1 && k === 1 && tune[0] === n) continue
      tune.push(n)
    }
  }
  const show = (delay: number) => {
    phase = 'show'
    clock = -delay
    shown = pos = 0
    score()
    a.hint(T.listen)
  }
  const jupiter = (m: Mood, hold: number) => {
    jupHold = hold
    if (m !== jupMood) jup.face.setMood((jupMood = m))
  }
  const burp = (i: number) => {
    const s = singers[i], m = MOONS[i]
    s.sing = SING
    s.hop = 0.3
    target = i
    audio.play('burp', m.pitch)
    audio.tone({ f: m.note, to: m.note * 0.97, dur: 0.42, type: 'square', gain: 0.07 })
    audio.tone({ f: m.note * 2, dur: 0.35, type: 'sine', gain: 0.12 })
    const p = s.body.getWorldPosition(girl.position.clone())
    p.z += 1.2
    a.puff(p, m.color, 9, 0.34)
  }
  const startFinale = () => {
    if (phase === 'finale') return
    phase = 'finale'
    finale = 0
    a.countdown(undefined)
    a.hint(T.mega)
    jupiter('grumpy', 9)
    audio.play('squish', 0.6)
    singers.forEach((s) => (s.sing = 0.9))
  }
  const sing = (i: number) => {
    idle = 0
    burp(i)
    if (i !== tune[pos]) {
      const b = beans[mistakes++]
      b.eaten = 0.001
      audio.play('oops')
      const s = singers[i]
      s.dizzy = 1.6
      s.sing = 0
      singers.forEach((o) => o !== s && (o.joy = 1.4))
      a.after(0.35, () => audio.play('giggle'))
      a.hint(T.oops)
      phase = 'pause'
      clock = 0
      return
    }
    pos++
    score()
    if (pos < tune.length) return
    round++
    singers.forEach((o) => (o.joy = 1.5))
    girl.pose = 'cheer'
    audio.play('sparkle')
    a.confetti(girl.position.clone().setY(3), undefined, 34)
    jupiter('joy', 1.4)
    phase = 'pause'
    clock = 0
    a.score(`${round} / 5  ${'●'.repeat(tune.length)}`)
    if (round < 5) a.hint(T.great)
  }

  compose()
  show(0.9)
  a.countdown(75, startFinale)

  let booms = 0
  const landed = [false, false, false, false], ORDER = [0, 2, 3, 1]
  const stepFinale = (dt: number) => {
    const was = finale
    finale += dt
    if (finale < 1.2) {
      swell = ease.inOut(finale / 1.2)
      if (Math.floor(finale * 5) !== Math.floor(was * 5)) audio.play('squish', 0.6 + finale * 0.4)
      return
    }
    if (!booms) {
      booms = 1
      audio.play('burp', 0.4)
      audio.play('burp', 0.62)
      audio.play('whoosh')
      a.shake(0.8)
      jupiter('wow', 0.9)
      const mouth = jup.object.position.clone()
      mouth.y += 2
      mouth.z += JR + 0.5
      a.confetti(mouth, [C.cream, C.pale, C.light], 90, 1.8)
      singers.forEach((s, i) => {
        s.vy = 19 + i * 1.2
        s.fly = 0.001
      })
      girl.pose = 'fly'
    }
    swell = Math.max(0, swell - dt * 5)
    if (was < 2.1 && finale >= 2.1) {
      girl.pose = 'wave'
      facing = 0
      a.hint()
      jupiter('silly', 9)
    }
    ORDER.forEach((i, n) => {
      const s = singers[i], due = 2.3 + n * 0.42
      if (landed[i]) return
      if (finale < due) {
        s.vy -= 6 * dt
        s.fly = Math.min(16, s.fly + s.vy * dt)
        if (s.fly > 12) s.body.visible = false
        return
      }
      s.body.visible = true
      const k = clamp((finale - due) / 0.45), last = n === 3
      s.fly = (1 - k * k) * 12
      if (last) {
        // Europa lands on the conductor
        girl.pose = 'carry'
        s.body.position.x = girl.position.x - s.stand.position.x
        s.body.position.z = girl.position.z - s.stand.position.z
      }
      if (k < 1) return
      landed[i] = true
      s.fly = 0
      s.sing = 0.3
      if (last) {
        audio.play('squeak')
        a.after(0.2, () => audio.play('giggle'))
        s.joy = 9
      } else {
        s.dizzy = 1.3
        audio.play(n % 2 ? 'boing' : 'thud')
      }
      a.puff(s.body.getWorldPosition(girl.position.clone()), MOONS[i].color, 12, 0.35)
    })
    if (finale > 5) a.finish(round >= 5 ? 3 : round >= 3 ? 2 : 1)
  }

  const DIST = 13.4
  let aim = '', played = '', rest = 0
  return {
    update(dt: number) {
      // keep all four moons in view on narrow screens
      const d = Math.max(DIST, 7.9 / (Math.tan((25 * Math.PI) / 180) * a.camera.aspect))
      a.camera.position.set(0, 4.4 + (d - DIST) * 0.25, d + 0.5)
      a.camera.lookAt(0, 3.15, 0)

      clock += dt
      // A controller's stick counts once per push. Rolled on to another moon, it counts again when it rests there,
      // so sweeping past the top on the way from left to right plays nothing.
      const { x, y } = input.padStick, push = Math.hypot(x, y)
      const way = push > 0.6 ? (Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y > 0 ? 'up' : 'down') : ''
      let flick = ''
      rest = way && way === aim && Math.max(Math.abs(x), Math.abs(y)) > push * 0.9 ? rest + dt : 0
      aim = way
      if (way && way !== played && (!played || rest > 0.2)) flick = played = way
      else if (push < 0.3) played = ''
      if (phase === 'show') {
        const pace = PACE[round]
        while (shown < tune.length && clock >= shown * pace) burp(tune[shown++])
        if (shown === tune.length && clock > (shown - 1) * pace + 0.5) {
          phase = 'play'
          idle = 0
          a.hint(T.turn)
        }
      } else if (phase === 'play') {
        idle += dt
        const over = input.touch ? undefined : a.pick(stands)
        singers.forEach((s) => (s.hover += ((s.stand === over ? 1 : 0) - s.hover) * Math.min(1, dt * 12)))
        let hit = MOONS.findIndex((m) => input.pressed(m.key))
        if (hit < 0 && flick) hit = MOONS.findIndex((m) => m.key === flick)
        if (hit < 0 && input.pointer.pressed) hit = stands.indexOf(a.pick(stands) as Object3D)
        if (hit >= 0) sing(hit)
        else if (idle > 7) {
          show(0.7)
          a.hint(T.again)
        }
      } else if (phase === 'pause') {
        if (clock > 1.7) {
          girl.pose = 'auto'
          if (round >= 5 || mistakes >= 3) startFinale()
          else {
            if (pos === tune.length) compose()
            show(0.4)
          }
        }
      } else stepFinale(dt)

      for (const s of singers) {
        s.sing = Math.max(0, s.sing - dt)
        s.hop = Math.max(0, s.hop - dt)
        s.dizzy = Math.max(0, s.dizzy - dt)
        s.joy = Math.max(0, s.joy - dt)
        const i = singers.indexOf(s), k = s.sing / SING, bob = Math.sin(a.time * 2.4 + i * 1.3) * 0.02
        const sq = Math.sin(clamp(k) * Math.PI) * 0.2 + bob
        s.body.scale.set(1 + sq * 0.8 + s.hover * 0.06, 1 - sq + s.hover * 0.06, 1 + sq * 0.8)
        const jump = s.joy > 0 && s.joy < 5 ? Math.abs(Math.sin(a.time * 9 + i)) * 0.35 : 0
        const base = phase === 'finale' && i === 1 && s.body.position.z !== 0 ? 2.95 : s.home
        s.body.position.y = base + s.fly + jump + Math.sin((s.hop / 0.3) * Math.PI) * 0.4
        s.body.rotation.z = s.fly > 0.01 ? s.body.rotation.z + dt * 7 : s.dizzy > 0 ? Math.sin(a.time * 13) * 0.22 : s.body.rotation.z * Math.exp(-dt * 9)
        s.halo.visible = s.sing > 0.02 && phase !== 'finale'
        const mood: Mood = s.fly > 0.01 || s.sing > 0.05 ? 'wow' : s.dizzy > 0 ? 'dizzy' : s.joy > 0 ? 'joy' : 'happy'
        if (mood !== s.mood) s.face.setMood((s.mood = mood))
      }

      for (const b of beans) {
        if (!b.eaten || !b.o.visible) continue
        b.eaten += dt / 0.8
        const k = Math.min(1, b.eaten)
        b.o.position.set(b.x * (1 - k), 0.28 + (5.2 - 0.28) * k + Math.sin(k * Math.PI) * 2.6, b.z + (-2.6 - b.z) * k)
        b.o.rotation.z += dt * 12
        if (k > 0.55) jupiter('wow', 0.5)
        if (k >= 1) {
          b.o.visible = false
          audio.play('burp', 0.55)
          a.puff(b.o.position, C.bean, 10)
        }
      }

      jupHold -= dt
      if (jupHold <= 0 && jupMood !== 'happy') jupiter('happy', 0)
      const j = 1 + swell * 0.09 + Math.sin(a.time * 1.6) * 0.006
      jup.object.scale.set(j, j + (phase === 'finale' ? Math.sin(a.time * 40) * 0.008 * swell : 0), j)
      jup.object.position.set(0, J0.y + Math.sin(a.time * 1.6) * 0.08, J0.z)
      jup.object.rotation.z = Math.sin(a.time * 0.9) * 0.03

      // the conductor turns to whoever is singing
      const want = phase === 'finale' || (girl.pose === 'cheer') ? (phase === 'finale' ? facing : 0) : Math.PI - Math.atan2(X[target], 5) * 0.8
      girl.rotation.y += (want - girl.rotation.y) * Math.min(1, dt * 9)
      if (phase === 'play' || phase === 'show') girl.pose = 'wave'
    },
  }
}

export const burps: ActivityDef = {
  id: 'burps',
  kind: 'stage',
  at: [-28, -28],
  title: { en: 'Burp Orchestra', bg: 'Оригващият се оркестър' },
  how: {
    en: 'Listen to the moons, then burp the same tune! Every moon has its own arrow.',
    bg: 'Чуй луните и повтори мелодията им! Всяка луна си има стрелка.',
  },
  prompt: { en: 'Conduct', bg: 'Дирижирай' },
  controls: ['pointer'],
  pad: ['move'],
  praise: [
    { en: 'A small burp, a fine start!', bg: 'Малко оригване, чудесно начало!' },
    { en: 'What music! The neighbours woke up!', bg: 'Каква музика! Съседите се събудиха!' },
    { en: 'Maestro! Even Saturn is clapping!', bg: 'Маестро! Чак Сатурн ръкопляска!' },
  ],
  start,
}
