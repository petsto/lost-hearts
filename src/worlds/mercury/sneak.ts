import { ConeGeometry, type Object3D } from 'three'
import type { CrayonMaterial } from '../../art/crayon'
import type { Activity, ActivityDef } from '../../game/api'
import { clamp, damp, lerp } from '../../core/math'
import { C, freezer, letters, lolly, parasol } from './props'

const T = {
  caught1: { en: 'Hot, hot, hot!', bg: 'Пари, пари, пари!' },
  caught2: { en: 'You smell like a pancake!', bg: 'Миришеш на палачинка!' },
  glasses: { en: 'Sun: Who switched off the light?', bg: 'Слънцето: Кой угаси лампата?' },
  win: { en: 'Sun: I only saw a very happy lolly.', bg: 'Слънцето: Видях само една много щастлива близалка.' },
  late: { en: 'The freezer got bored and came to you!', bg: 'На фризера му доскуча и дойде при теб!' },
}

export const sneak: ActivityDef = {
  id: 'sneak',
  kind: 'stage',
  at: [28, -105],
  title: { en: 'Shade Sneak', bg: 'Тихичко по сенките' },
  how: { en: 'Hold the button to run. When the Sun looks, be in the shade!', bg: 'Задръж бутона, за да тичаш. Щом Слънцето погледне, бъди на сянка!' },
  controls: ['go', 'move'],
  praise: [
    { en: 'A bit toasted, but you got your lolly!', bg: 'Малко препечена, но с близалка!' },
    { en: 'Sneaky! Only your braids got warm.', bg: 'Хитруша! Само плитките ти се стоплиха.' },
    { en: 'Super spy! The Sun saw nothing!', bg: 'Супершпионка! Слънцето нищо не видя!' },
  ],
  start,
}

const DAY = '#ffcf6b', NIGHT = '#ffb27a', HOT = '#ff8b3d', SHADE = '#9c82cf', SAFE = '#7f66b8'
const tint = (o: Object3D, c: string) => ((o as unknown as { material: CrayonMaterial }).material.setColor(c))

function start(a: Activity) {
  const { kit } = a
  a.sky('#fff4e4', '#ffb56b', 0.45)

  // --- the set ---
  const ground = kit.at(kit.box(80, 8, 12, DAY), 0, -4, -3)
  const lip = kit.at(kit.box(80, 0.5, 0.3, C.coral), 0, -0.24, 3.1)
  const hills = kit.many(kit.ball(1, '#fff').geometry, 11, '#ffffff', (i, d) => {
    d.position.set(-32 + i * 6.4, -1.5, -11 - (i % 3) * 2)
    d.scale.set(5.2 + (i % 3), 3.6 + ((i * 7) % 4) * 0.8, 2)
    return i % 2 ? '#c9b0ee' : C.lilac
  })
  const candy = kit.many(kit.ball(0.2, '#fff', { lumpy: 0.4 }).geometry, 34, '#ffffff', (i, d) => {
    d.position.set(-24 + i * 1.45, 0.05, i % 2 ? 2.2 + a.rng() * 0.6 : -3.4 - a.rng() * 3)
    d.scale.setScalar(0.7 + a.rng())
    return [C.coral, C.mint, C.cream, C.pink][i % 4]
  })
  a.root.add(ground, lip, hills, candy)

  // --- shades ---
  const oval = (w: number) => {
    const o = kit.cyl(1, 1, 0.05, SHADE, { press: 0.25 })
    o.scale.set(w / 2 + 0.2, 1, 0.95)
    return o
  }
  const rock = (seed: number, col: string) => {
    const g = kit.group(kit.at(kit.rock(0.95, col, { seed }), 0, 0.7, 0), kit.at(kit.rock(1.25, col, { seed: seed + 3 }), 0.1, 2.3, 0.35))
    g.children[1].scale.set(1.15, 0.6, 1)
    const f = kit.at(kit.face(1.7, 'silly', { eyes: 'dot', cheeks: '#ff9db0' }), 0.1, 2.35, 1.66)
    g.add(f)
    return g
  }
  const walker = (() => {
    const p = parasol(kit, C.mint, C.white, 2.7, 1.25)
    p.position.y = 0.55
    const legs = [0, 1, 2, 3].map((i) => kit.at(kit.capsule(0.13, 0.28, C.ink), i % 2 ? 0.34 : -0.34, 0.27, i > 1 ? 0.25 : -0.25))
    const body = kit.at(kit.ball(0.55, C.mint), 0, 0.82, 0)
    body.scale.y = 0.75
    const face = kit.at(kit.face(0.95, 'happy', { eyes: 'dot', cheeks: '#ff7f9e' }), 0, 0.84, 0.57)
    return { o: kit.group(p, body, face, ...legs), legs, face }
  })()
  const box = freezer(kit)
  const goal = kit.group(kit.at(box.o, 0, 0, 0), kit.at(parasol(kit, C.pink, C.white, 3.9, 1.6), 0.2, 0, -0.75))
  const defs: [number, number, Object3D][] = [
    [-17, 2.5, parasol(kit, C.magenta, C.yellow, 3.2, 1.6)], [-12, 2.2, rock(2, C.coral)], [-7, 2, parasol(kit, C.red, C.white, 3, 1.35)], [-2, 1.8, rock(5, '#b89ae6')],
    [3, 1.8, walker.o], [8, 1.7, parasol(kit, C.orange, C.cream, 2.9, 1.25)], [13, 1.6, rock(8, C.mint)], [18, 2, goal],
  ]
  const shades = defs.map(([x, w, prop]) => {
    const g = kit.group(oval(w), kit.at(prop, 0, 0, -1.35))
    g.position.x = x
    g.name = 'shade'
    a.root.add(g)
    return { g, w }
  })

  // --- the Sun ---
  const sun = kit.group(), R = 4.6
  const rays = kit.many(new ConeGeometry(0.32, 2.6, 8), 16, C.yellow, (i, d) => {
    const q = (i / 16) * Math.PI * 2
    d.position.set(Math.cos(q) * (R + 1.7), Math.sin(q) * (R + 1.7), -0.6)
    d.rotation.z = q - Math.PI / 2
    d.scale.y = i % 2 ? 0.7 : 1.1
  })
  const ball = kit.ball(R, C.yellow, { press: 0.1 })
  const face = kit.face(6.4, 'sleepy', { cheeks: '#ff9a5a' }, R * 1.02)
  face.rotation.x = -0.05
  const heart = kit.heartling(1.7, '#f7a3b5', R * 1.03)
  heart.rotation.set(0.62, -0.12, 0)
  const shadesOn = kit.at(kit.sticker(6.2, 2.4, (g, W, H) => {
    g.fillStyle = g.strokeStyle = C.ink
    g.lineCap = 'round'
    g.lineWidth = 26
    g.beginPath()
    g.moveTo(W * 0.04, H * 0.24)
    g.lineTo(W * 0.96, H * 0.24)
    g.stroke()
    for (const s of [0.27, 0.73]) {
      g.beginPath()
      g.ellipse(W * s, H * 0.5, W * 0.17, H * 0.38, 0, 0, 7)
      g.fill()
      g.save()
      g.strokeStyle = '#8fd0ef'
      g.lineWidth = 16
      g.beginPath()
      g.moveTo(W * (s - 0.07), H * 0.56)
      g.lineTo(W * (s - 0.01), H * 0.3)
      g.stroke()
      g.restore()
    }
  }, 90), 0, 0.75, R + 0.5)
  shadesOn.visible = false
  const zzz = letters(kit, 'Zzz', 2.2, '#ffffff')
  sun.add(rays, ball, face, heart, shadesOn, zzz)
  a.root.add(sun)

  // --- her ---
  const girl = a.girl(), bang = letters(kit, '!', 1.3, C.red), sweat = kit.group()
  girl.name = 'girl'
  girl.position.set(-17, 0.05, 0.1)
  girl.rotation.y = 0.9
  bang.visible = false
  a.root.add(bang, sweat)

  let x = -17, reached = 0, catches = 0, state: 'sleep' | 'warn' | 'look' | 'glasses' = 'sleep', left = 3, total = 3
  let stun = 0, fromX = 0, over = false, joked = false, walkDir = 1, stare = 0, inShade = 0, camX = -12
  const at = (i: number) => shades[i].g.position.x
  const where = () => shades.findIndex((s, i) => Math.abs(x - at(i)) < s.w / 2)
  const set = (s: typeof state, sec: number) => {
    state = s
    left = total = sec
    sun.name = `sun-${s}`
    zzz.visible = s === 'sleep'
    bang.visible = s === 'warn'
    shadesOn.visible = s === 'glasses'
    face.talking = s === 'warn'
    face.setMood(s === 'look' ? 'wow' : s === 'glasses' ? 'happy' : 'sleepy')
    tint(ground, s === 'look' ? HOT : s === 'warn' ? NIGHT : DAY)
    tint(ball, s === 'look' ? '#ffb01f' : C.yellow)
    if (s === 'sleep') a.audio.play('snore')
    if (s === 'warn') a.audio.play('squeak', 0.55)
    if (s === 'look') a.audio.play('zap')
  }
  set('sleep', 3)
  a.score('0 / 7')

  const treat = () => {
    const l = lolly(kit)
    l.scale.setScalar(1.7)
    l.position.y = 0.45
    girl.hands.add(l)
    girl.pose = 'carry'
    girl.speed = 0
    bang.visible = false
    box.face.setMood('joy')
    a.confetti(girl.position.clone().setY(3))
    a.audio.play('fanfare')
  }
  a.countdown(70, () => {
    if (over) return
    over = true
    set('sleep', 9)
    a.toast(T.late)
    const s = at(7), g = shades[7].g
    void a.tween(1.1, (k) => {
      g.position.x = lerp(Math.min(s, x + 14), x + 1.7, k)
      g.position.y = Math.abs(Math.sin(k * 16)) * 0.3 * (1 - k)
    })
    a.after(1.15, treat)
    a.after(2.3, () => a.finish(1))
  })

  const burn = () => {
    catches++
    stun = 1.3
    fromX = x
    a.audio.play('zap', 0.7)
    a.audio.play('oops')
    a.puff(girl.position.clone().setY(1.6), '#ffffff', 26, 0.4)
    a.shake(0.25)
    a.toast(catches % 2 ? T.caught1 : T.caught2)
  }

  return {
    update(dt: number) {
      // the strolling umbrella
      const w = shades[4].g
      w.position.x += walkDir * 0.6 * dt
      if (w.position.x > 5) walkDir = -1
      if (w.position.x < 1.5) walkDir = 1
      walker.legs.forEach((l, i) => (l.rotation.x = Math.sin(a.time * 9 + (i % 3 ? 0 : Math.PI)) * 0.5))
      walker.o.rotation.z = Math.sin(a.time * 4.5) * 0.04

      // the Sun's nap
      if (!over) left -= dt
      if (left <= 0) {
        const far = x > 0
        if (state === 'sleep') set('warn', far ? 0.8 : 0.9)
        else if (state === 'warn') {
          if (inShade === 4 && !joked) {
            joked = true
            set('glasses', 3.4)
            a.audio.play('boing')
            a.toast(T.glasses)
          } else {
            set('look', 2)
            stare = 0
          }
        } else set('sleep', far ? 1.6 + a.rng() * 0.8 : 2.2 + a.rng() * 0.6)
      }

      // her
      let v = 0
      if (stun > 0) {
        stun -= dt
        const k = clamp((1 - stun) / 0.9), back = at(reached)
        x = lerp(fromX, back, k * k * (3 - 2 * k))
        girl.position.y = 0.05 + Math.abs(Math.sin(k * Math.PI * 3)) * 0.7
        girl.pose = 'cheer'
        if (a.rng() < dt * 14) a.puff(girl.position.clone().setY(girl.position.y + 1.9), '#ffffff', 1, 0.35)
        if (stun <= 0) {
          girl.pose = 'auto'
          girl.position.y = 0.05
        }
      } else if (!over) {
        const ax = a.input.axis.x
        v = a.input.held('go') || a.input.pointer.down ? (ax < -0.2 ? -1 : 1) : Math.abs(ax) > 0.2 ? ax : 0
        x = clamp(x + v * 2.8 * dt, -17.8, 18)
      }
      girl.position.x = x
      girl.speed = Math.abs(v) * 5
      const turn = over ? 0 : v ? (v > 0 ? 1.35 : -1.35) : state === 'look' ? 0.5 : 0.8
      girl.rotation.y = lerp(girl.rotation.y, turn, damp(11, dt))

      const now = where()
      if (now !== inShade) {
        if (inShade >= 0) tint(shades[inShade].g.children[0], SHADE)
        if (now >= 0) tint(shades[now].g.children[0], SAFE)
        inShade = now
      }
      if (!over && stun <= 0) {
        if (now > reached) {
          reached = now
          a.score(`${reached} / 7`)
          a.audio.play('sparkle')
          a.puff(girl.position, C.lilac, 12)
          if (reached === 7) {
            over = true
            a.countdown(undefined)
            set('sleep', 9)
            treat()
            a.toast(T.win)
            a.after(1.2, () => a.finish(catches === 0 ? 3 : catches <= 2 ? 2 : 1))
          }
        }
        if (state === 'look' && now < 0) {
          stare += dt
          if (stare > 0.14) burn()
        }
      }

      // camera and Sun travel along; narrow screens step back
      const cam = a.camera, asp = cam.aspect, dist = Math.max(13, 13.5 / asp)
      camX = lerp(camX, clamp(x + 1, -12, 12), damp(4, dt))
      cam.position.set(camX, 4.5 * (dist / 13) ** 1.2, dist)
      cam.lookAt(camX, 3.3, 0)
      const half = Math.tan(0.436) * (dist + 13) * asp
      const wob = state === 'warn' ? Math.sin(a.time * 42) * 0.18 : 0
      sun.position.set(camX + half * 0.5 + wob, 8.1, -13)
      sun.rotation.y = Math.atan2(-half * 0.5, dist + 13)
      sun.scale.setScalar(state === 'look' ? 1.1 : state === 'warn' ? 1 + (1 - left / total) * 0.08 : 1 + Math.sin(a.time * 2.2) * 0.02)
      rays.rotation.z += dt * (state === 'look' ? 1.6 : 0.15)
      zzz.position.set(-R - 2.4, -1.4 + Math.sin(a.time * 2) * 0.3, 1.5)
      face.update(dt)
      box.face.update(dt)
      bang.position.set(x, 3.1 + Math.abs(Math.sin(a.time * 12)) * 0.25, 0.3)
    },
  }
}
