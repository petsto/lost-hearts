import { Group, type InstancedMesh, Object3D, Vector3 } from 'three'
import type { Face } from '../../art/face'
import { clamp, damp, ease } from '../../core/math'
import type { Activity, ActivityDef } from '../../game/api'
import { C, gingham, grandpa, jamJar, tr, twin } from './parts'

const GOAL = 20, HALF = 9, TIME = 40
const SPEED = 13, G = 9
const ground = (x: number, z = 0) => Math.sqrt(1600 - x * x - z * z) - 40

type Kind = 'lid' | 'pillow' | 'bell'
interface Target {
  kind: Kind
  o: Group
  head: Group
  stalk: Object3D
  face?: Face
  x: number
  y: number
  r: number
  phase: number
  /** 0 = under the ground, 1 = fully grown. */
  grow: number
  hit: number
}

export const pips: ActivityDef = {
  id: 'pips',
  kind: 'stage',
  at: [30, 55],
  title: tr('Pip Pop', 'Плюй костилката!'),
  how: tr('Watch the dots swing up and down. Press to spit a cherry pip at the targets!', 'Гледай как точките се люлеят. Натисни и изстреляй костилка по мишените!'),
  controls: ['go'],
  praise: [
    tr('Good spitting! Very polite.', 'Добро плюене! И много възпитано.'),
    tr('Pip, pip, hooray!', 'Хип-хип, костилки, ура!'),
    tr('Champion of all pips!', 'Шампионка по плюене на костилки!'),
  ],
  start(a: Activity) {
    const { kit } = a
    a.sky('#fff4fa', '#f7b5dd', 0.45)

    // --- scene -----------------------------------------------------------------
    a.root.add(kit.at(kit.ball(40, '#8cc64a'), 0, -40, 0))
    for (const [x, y, z, r, c] of [[-13, -9.5, -17, 12, C.light], [6, -14, -22, 17, C.skin], [21, -8, -18, 11, C.blush]] as const) a.root.add(kit.at(kit.ball(r, c), x, y, z))
    const trees: [number, number, number, string][] = [[-10.5, -5, 4.6, C.blush], [-3.4, -8.5, 4, C.blush], [11.2, -5, 5, '#ffd9ef']]
    trees.forEach(([x, z, h, c], i) => a.root.add(kit.at(kit.tree({ h, leaf: c, seed: i + 3 }), x, ground(x, z) - 0.1, z)))
    a.root.add(kit.at(jamJar(kit, true), 10.4, ground(10.4, 1.4) - 0.05, 1.4, 0, -0.35, 0))
    // bowl of cherries at her feet
    const bowl = kit.group(kit.lathe([[0, 0], [0.4, 0], [0.75, 0.5], [0.66, 0.5], [0.36, 0.1], [0, 0.1]], C.blue))
    for (let i = 0; i < 5; i++) bowl.add(kit.at(kit.ball(0.22, C.skin), Math.cos(i * 1.4) * 0.3 * Math.sign(i), 0.5 + (i ? 0 : 0.2), Math.sin(i * 1.4) * 0.3 * Math.sign(i)))
    a.root.add(kit.at(bowl, -7.3, ground(-7.3, 1.8), 1.8))

    const girl = a.girl()
    girl.scale.setScalar(1.45)
    girl.position.set(-5.4, ground(-5.4), 0)
    girl.rotation.y = 1.05
    const mouth = new Vector3(-4.8, 2.0, 0.25)
    const twins = [twin(kit, C.yellow, 1), twin(kit, C.blue, -1)]
    twins.forEach((t, i) => {
      const x = i ? -7.7 : -9.9, z = i ? -1.2 : -0.5
      a.root.add(kit.at(t.group, x, ground(x, z), z, 0, 0.5, 0))
      t.group.userData = { y: ground(x, z), hop: 0 }
    })

    // --- aim, pips, sprouts ----------------------------------------------------------
    const d = new Object3D(), DOTS = 7
    const dots: InstancedMesh = kit.many(kit.ball(0.13, '#fff').geometry, DOTS, '#ffffff', () => {}, { always: true, press: 0.4 })
    a.root.add(dots)
    const shots = Array.from({ length: 5 }, () => {
      const o = kit.ball(0.2, C.pip, { always: true, press: 0.3 })
      o.scale.set(1.35, 0.9, 0.9)
      o.visible = false
      a.root.add(o)
      return { o, v: new Vector3(), on: false }
    })
    const sprouts: { o: Object3D; t: number }[] = []
    const sprout = (x: number, z: number) => {
      let s = sprouts.length >= 12 ? sprouts.shift() : undefined
      if (!s) {
        const o = kit.group(kit.tube([[0, 0, 0], [0.03, 0.25, 0], [0, 0.5, 0]], 0.045, C.darkLeaf))
        for (const k of [-1, 1]) {
          const l = kit.at(kit.ball(0.2, C.leaf), k * 0.17, 0.55, 0, 0, 0, k * 0.5)
          l.scale.set(1, 0.35, 0.6)
          o.add(l)
        }
        s = { o, t: 0 }
        a.root.add(o)
      }
      s.t = 0
      s.o.position.set(x, ground(x, z), z)
      sprouts.push(s)
    }

    // --- targets ---------------------------------------------------------------------
    const targets: Target[] = []
    let made = 0
    const spawn = () => {
      const kind: Kind = ++made % 6 === 0 ? 'bell' : made % 3 === 0 ? 'pillow' : 'lid'
      // keep clear of the others so they never overlap
      let x = 0, y = 0
      for (let i = 0; i < 40; i++) {
        // on an upright phone the targets stand closer and higher
        const tall = a.camera.aspect < 1
        x = 0.6 + a.rng() * (tall ? 3.8 : 7.4)
        y = 1.6 + a.rng() * (tall ? 5.2 : 4.2)
        if (targets.every((t) => Math.abs(t.x - x) > 1.9 || (Math.abs(t.x - x) > 1.2 && Math.abs(t.y - y) > 2))) break
      }
      const head = new Group(), o = new Group()
      let face: Face | undefined
      if (kind === 'lid') {
        head.add(kit.at(kit.cyl(0.86, 0.86, 0.22, C.yellow, { always: true }), 0, 0, -0.11, Math.PI / 2))
        head.add(kit.at(kit.sticker(1.4, 1.4, gingham), 0, 0, 0.13))
        face = kit.face(1.25, 'happy', { eyes: 'dot', cheeks: '#f0668d' })
        face.position.z = 0.16
      } else if (kind === 'pillow') {
        const p = kit.ball(0.9, '#ffffff', { always: true })
        p.scale.set(1.12, 0.78, 0.4)
        head.add(p)
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) head.add(kit.at(kit.ball(0.16, C.light, { always: true }), sx * 0.82, sy * 0.52, 0))
        face = kit.face(1.35, 'sleepy', { eyes: 'dot', cheeks: '#ffc4e6' })
        face.position.z = 0.38
      } else {
        head.add(kit.halo(2.6, '#f0b400'))
        head.add(kit.lathe([[0, 0.55], [0.22, 0.5], [0.36, 0.2], [0.42, -0.25], [0.62, -0.45], [0, -0.45]], C.yellow, { always: true, glow: '#fff7c0' }))
        head.add(kit.at(kit.ball(0.16, C.basket, { always: true }), 0, -0.52, 0))
        face = kit.face(0.75, 'happy', { eyes: 'dot' })
        face.position.set(0, -0.02, 0.44)
      }
      head.add(face)
      const stalk = kit.at(kit.cyl(0.07, 0.1, 1, C.darkLeaf), x, ground(x, -0.35) - 0.05, -0.35)
      o.add(stalk, head)
      a.root.add(o)
      targets.push({ kind, o, head, stalk, face, x, y, r: kind === 'bell' ? 0.75 : 0.98, phase: a.rng() * 6, grow: 0, hit: 0 })
    }
    for (let i = 0; i < 3; i++) spawn()

    // --- Grandpa takes a walk ------------------------------------------------------------
    const pip = grandpa(kit)
    pip.group.visible = false
    a.root.add(pip.group)
    let walk = -1, bonked = false
    const hatHome = pip.hat.position.y

    let points = 0, reload = 0, swing = -1.2, spat = 0, streak = 0, naps = 0
    const show = () => a.score(points < GOAL ? `${points} / ${GOAL}` : points)
    const add = (n: number, at: Vector3) => {
      points += n
      streak++
      show()
      a.confetti(at, [C.skin, C.light, C.yellow, '#ffffff'], 12 + n * 6, 0.55)
      twins.forEach((t, i) => {
        t.group.userData.hop = i ? -0.18 : 0
        t.face.setMood('joy')
      })
      girl.face.setMood('joy')
    }
    show()
    a.hint(tr('Press when the dots point at a target!', 'Натисни, когато точките сочат към мишена!'))
    a.after(9, () => a.hint())
    a.countdown(TIME, () => a.finish(points >= GOAL ? 3 : points >= HALF ? 2 : 1))

    const p = new Vector3()
    return {
      update(dt) {
        // Narrow screens step back so that everything stays in view.
        const tall = a.camera.aspect < 1, mid = tall ? -0.9 : -0.6
        const dist = Math.max(15, (tall ? 6.7 : 10.6) / (Math.tan((25 * Math.PI) / 180) * a.camera.aspect))
        a.camera.position.set(mid, 3.9 + (dist - 15) * 0.1, dist)
        a.camera.lookAt(mid, 3.5, 0)

        // aim
        swing += (dt * Math.PI) / (a.time < 15 ? 1.7 : 1.4)
        const ang = ((22 + 38 * Math.sin(swing)) * Math.PI) / 180, vx = Math.cos(ang) * SPEED, vy = Math.sin(ang) * SPEED
        reload -= dt
        for (let i = 0; i < DOTS; i++) {
          const t = 0.06 + i * 0.062
          d.position.set(mouth.x + vx * t, mouth.y + vy * t - (G / 2) * t * t, mouth.z)
          d.scale.setScalar(reload > 0 ? 0.35 : 1.25 - i * 0.1)
          d.updateMatrix()
          dots.setMatrixAt(i, d.matrix)
        }
        dots.instanceMatrix.needsUpdate = true
        if ((a.input.pressed('go') || a.input.pointer.pressed) && reload <= 0) {
          const s = shots.find((q) => !q.on)
          if (s) {
            reload = 0.55
            s.on = s.o.visible = true
            s.o.position.copy(mouth)
            s.v.set(vx, vy, 0)
            a.audio.play('pop', 1.25)
            girl.face.setMood('wow')
            spat = 0.35
          }
        }
        if (spat > 0 && (spat -= dt) <= 0) girl.face.setMood('happy')
        girl.rotation.x = spat > 0.2 ? 0.12 : 0

        // targets grow out of the hill like lollipops
        const drift = clamp((a.time - 22) / 3)
        for (const t of [...targets]) {
          if (t.hit) {
            t.hit += dt
            t.head.rotation.y += dt * 16
            t.head.scale.setScalar(Math.max(0.01, 1 + t.hit - Math.max(0, t.hit - 0.4) * 6))
            if (t.hit > 0.62) {
              targets.splice(targets.indexOf(t), 1)
              t.o.visible = false
              spawn()
            }
            continue
          }
          t.grow = Math.min(1, t.grow + dt * 2.2)
          const y = Math.max(1.3, t.y + Math.sin(a.time * 1.5 + t.phase) * 0.9 * drift)
          const base = t.stalk.position.y, top = base + (y - base) * ease.back(t.grow)
          t.head.position.set(t.x, top, 0)
          t.head.rotation.z = Math.sin(a.time * 2 + t.phase) * 0.08
          t.stalk.scale.y = Math.max(0.01, top - base)
          t.face?.update(dt)
        }

        // Grandpa: in from the right, a look around, and out again
        if (walk < 0 && a.time > 17) {
          walk = 0
          pip.group.visible = true
        }
        if (walk >= 0 && pip.group.visible) {
          walk += dt
          const k = walk < 6 ? walk / 6 : walk < 7.5 ? 1 : 1 - (walk - 7.5) / 5
          const x = 13 - k * 9.5
          pip.group.position.set(x, ground(x, 0.6) + Math.abs(Math.sin(walk * 7)) * 0.12, 0.6)
          pip.group.rotation.set(0, walk < 6 ? -0.8 : walk < 7.5 ? 0 : 0.9, Math.sin(walk * 7) * 0.09)
          pip.face.update(dt)
          if (walk > 12.5) pip.group.visible = false
        }

        // flying pips
        for (const s of shots) {
          if (!s.on) continue
          s.v.y -= G * dt
          s.o.position.addScaledVector(s.v, dt)
          s.o.rotation.z = Math.atan2(s.v.y, s.v.x)
          p.copy(s.o.position)
          let gone = false
          for (const t of targets) {
            if (t.hit || t.grow < 0.5 || Math.hypot(p.x - t.head.position.x, p.y - t.head.position.y) > t.r) continue
            t.hit = 0.001
            t.face?.setMood(t.kind === 'pillow' ? 'wow' : 'dizzy')
            if (t.kind === 'bell') {
              a.audio.play('fruit', 1.6)
              a.audio.play('star')
            } else a.audio.play(t.kind === 'pillow' ? 'squish' : 'bonk', 1 + Math.min(streak, 8) * 0.05)
            if (t.kind === 'pillow' && naps++ % 3 === 0) a.toast(tr('Mmh… five more minutes…', 'Ммм… още пет минутки…'))
            add(t.kind === 'bell' ? 3 : 1, p)
            gone = true
            break
          }
          if (!gone && !bonked && pip.group.visible && Math.hypot(p.x - pip.group.position.x, p.y - pip.group.position.y - 0.95) < 1.05) {
            bonked = gone = true
            a.toast(tr('Grandpa Pip: “Ouch! My only hat!”', 'Дядо Костилко: „Ох! Единствената ми шапка!“'))
            a.audio.play('boing')
            pip.face.setMood('wow')
            void a.tween(1.5, (k) => {
              pip.hat.position.y = hatHome + Math.sin(k * Math.PI) * 3.4
              pip.hat.rotation.z = k * Math.PI * 4
            }, ease.linear).then(() => pip.face.setMood('grumpy'))
            add(2, p)
          }
          if (!gone && (p.y < ground(p.x) || p.x > 14)) {
            gone = true
            streak = 0
            if (p.x < 12) {
              sprout(p.x, 0.25 + ((sprouts.length * 7) % 5) * 0.2)
              a.puff(p, C.leaf, 6, 0.2)
              a.audio.play('squeak', 0.7)
            }
          }
          if (gone) s.on = s.o.visible = false
        }
        for (const s of sprouts) {
          s.t = Math.min(1, s.t + dt * 2.5)
          s.o.scale.setScalar(Math.max(0.01, ease.back(s.t)))
          s.o.rotation.z = Math.sin(a.time * 3 + s.o.position.x) * 0.1
        }
        for (const t of twins) {
          const u = t.group.userData as { y: number; hop: number }
          u.hop += dt
          const k = u.hop < 0 ? 0 : u.hop % 0.4 / 0.4, up = u.hop < 0.8 ? Math.sin(k * Math.PI) : 0
          t.group.position.y = u.y + up * 0.8 * Number(points > 0)
          t.group.scale.y += (1 + Math.sin(a.time * 4) * 0.03 - t.group.scale.y) * damp(10, dt)
          if (u.hop > 0.9 && t.face.mood === 'joy') t.face.setMood('happy')
          t.face.update(dt)
        }
      },
    }
  },
}
