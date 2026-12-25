import { type Group, Vector3 } from 'three'
import { clamp, damp } from '../../core/math'
import type { Activity, ActivityDef, Surface } from '../../game/api'
import { PEN } from './ground'
import { type Animal, away, C, chicken, moodFor, pig, sheep, snail } from './models'
import { T } from './text'

/** Fence radius, and how close to the middle an animal must be to hop in. */
export const FENCE = 3.5
const CALL = 4.1, SCARE = 4.6, EDGE = 11.5, TOTAL = 6, TIME = 60, FAST = 35

/** The animals that live in the pen once they have been brought home. Hidden while the game runs. */
let residents: Group | undefined
let playing = false
const slot = (w: Surface, i: number) => away(w.shape, ...PEN, i * 60 + 20, i === 5 ? 0.3 : 1.9)

const flock = () => [sheep(1), chicken(), pig(), chicken('#fff1c9'), sheep(4)]

export function buildResidents(w: Surface) {
  const g = (residents = w.kit.group())
  w.root.add(g)
  const centre = w.point(...PEN), all = [...flock(), snail(C.magenta, 0.62)]
  all.forEach((a, i) => {
    g.add(a.root)
    w.stand(a.root, slot(w, i), { face: away(w.shape, ...PEN, i * 60 + 20, 9) })
    a.face.setMood('joy')
  })
  playing = false
  w.onUpdate((_dt, t) => {
    // Only drawn when they can be seen: they are many little shapes.
    g.visible = !playing && w.isDone('herd') && w.camera.position.distanceTo(centre) < 26
    if (g.visible) all.forEach((a, i) => (a.body.position.y = Math.abs(Math.sin(t * 2.4 + i * 1.3)) * 0.12))
  })
  w.trigger(centre, 4.5, () => {
    if (g.visible) w.audio.play('squeak')
  })
}

interface Runaway {
  a: Animal
  p: Vector3
  dir: Vector3
  mode: 'free' | 'hop' | 'home' | 'pesho' | 'held'
  from: Vector3
  to: Vector3
  k: number
  time: number
  high: number
  then?: () => void
  silly: number
  t: number
  speed: number
}

export const herd: ActivityDef = {
  id: 'herd', kind: 'surface', at: PEN, title: T.herdTitle, how: T.herdHow, controls: ['move', 'jump'], praise: T.herdPraise,
  start(a: Activity) {
    const w = a.surface, { shape } = w, player = a.player, centre = w.point(...PEN)
    playing = true
    if (residents) residents.visible = false
    const up = new Vector3(), v = new Vector3(), toPen = new Vector3(), flee = new Vector3(), look = new Vector3()
    const flat = (d: Vector3, at: Vector3) => d.addScaledVector(shape.up(at, up), -d.dot(up))
    let home = 0, was = true
    player.teleport(...PEN, 226)

    const add = (an: Animal, bearing: number, dist: number): Runaway => {
      const p = away(shape, ...PEN, bearing, dist)
      const shadow = a.kit.shadow(1.4)
      shadow.name = 'shadow'
      an.root.add(shadow)
      const arrow = a.kit.group(a.kit.at(a.kit.cone(0.3, 0.5, C.sun, { always: true, glow: '#fff' }), 0, 0.5, 0, Math.PI))
      arrow.position.y = 2.3
      arrow.name = 'arrow'
      an.root.add(arrow)
      an.root.name = 'runaway'
      a.root.add(an.root)
      const r: Runaway = { a: an, p, dir: flat(v.subVectors(p, centre), p).normalize().clone(), mode: 'free', from: new Vector3(), to: new Vector3(), k: 0, time: 1, high: 1, silly: 0, t: a.rng() * 9, speed: 0 }
      w.stand(an.root, p, { face: v.copy(p).add(r.dir) })
      return r
    }
    const starts = [[8, 7.4], [78, 8.6], [148, 7.6], [222, 8.4], [292, 7.8]]
    const all = flock().map((an, i) => add(an, starts[i][0], starts[i][1]))
    const show = () => a.score(`${home}\u00a0/\u00a0${TOTAL}`)
    show()
    a.hint(T.herdHint)
    const end = () => a.finish(home >= TOTAL && a.time < FAST ? 3 : home >= 4 ? 2 : 1)
    a.countdown(TIME, end)

    const hop = (r: Runaway, to: Vector3, high: number, time: number, then?: () => void) => {
      r.mode = 'hop'
      r.from.copy(r.p)
      r.to.copy(to)
      r.k = 0
      r.high = high
      r.time = time
      r.then = then
    }
    /** Something funny happened: a little jump and a silly face. */
    const boing = (r: Runaway, dir: Vector3, dist: number) => {
      r.silly = 1.3
      a.audio.play('boing', r.a.kind === 'sheep' ? 1 : 1.4)
      a.puff(v.copy(r.p).addScaledVector(up, 0.8), r.a.kind === 'pig' ? C.pig : '#ffffff', 12, 0.3)
      hop(r, look.copy(r.p).addScaledVector(dir, dist), 1.3, 0.5, () => (r.mode = 'free'))
    }
    const goHome = (r: Runaway) => {
      const i = home
      r.a.root.getObjectByName('arrow')!.visible = false
      hop(r, slot(w, i), 2.6, 0.65, () => {
        r.mode = 'home'
        a.puff(r.p, C.brown, 8)
        a.confetti(v.copy(r.p).addScaledVector(up, 1), undefined, 14, 0.7)
      })
      home++
      show()
      a.hint()
      a.audio.play(r.a.kind === 'sheep' ? 'squeak' : 'quack', 1 + home * 0.06)
      a.audio.play('collect', 1 + home * 0.08)
      if (home === TOTAL - 1) a.after(0.5, sendPesho)
      if (home === TOTAL) {
        a.toast(T.herdAll)
        end()
      }
    }
    let pesho: Runaway | undefined
    const sendPesho = () => {
      if (a.finished) return
      // In front of her, so she cannot miss him.
      flat(v.copy(player.forward), centre).normalize()
      const best = [0, 45, 90, 135, 180, 225, 270, 315].map((b) => ({ b, d: away(shape, ...PEN, b, 7.5).distanceTo(look.copy(player.position).addScaledVector(player.forward, 4)) })).sort((x, y) => x.d - y.d)[0]
      const s = snail(C.magenta, 0.62)
      s.body.add(a.kit.halo(4.4, C.sun))
      pesho = add(s, best.b, 7.5)
      pesho.mode = 'pesho'
      pesho.a.root.name = 'pesho'
      all.push(pesho)
      a.puff(pesho.p, C.magenta, 14)
      a.audio.play('honk', 1.4)
      a.toast(T.pesho)
      a.hint(T.peshoHint)
    }

    a.onUpdate((dt) => {
      // Landing after a jump is a big stomp that makes everybody hop.
      const stomp = player.onGround && !was
      was = player.onGround
      if (stomp && !a.finished) a.puff(player.position, undefined, 10, 0.3)
      for (const r of all) {
        const { a: an, p } = r
        r.t += dt
        r.silly = Math.max(0, r.silly - dt)
        shape.up(p, up)
        const arrow = an.root.getObjectByName('arrow')!
        arrow.position.y = 2.2 + Math.abs(Math.sin(r.t * 4)) * 0.25
        if (r.mode === 'held') {
          if (player.position.distanceTo(centre) < FENCE && !a.finished) {
            player.carry()
            shape.project(player.position, 0, p)
            a.root.add(an.root)
            goHome(r)
          }
          continue
        }
        if (r.mode === 'hop') {
          r.k = Math.min(1, r.k + dt / r.time)
          p.lerpVectors(r.from, r.to, r.k)
          shape.project(p, 0, p)
          flat(v.subVectors(r.to, r.from), p)
          if (v.lengthSq() > 0.01) r.dir.copy(v).normalize()
          w.stand(an.root, p, { h: Math.sin(r.k * Math.PI) * r.high, face: v.copy(p).add(r.dir) })
          moodFor(an, r.silly > 0 ? 'silly' : 'joy')
          if (r.k >= 1) r.then?.()
          continue
        }
        if (r.mode === 'home') {
          // Turn round to look at her, and dance.
          flat(v.subVectors(player.position, p), p).normalize()
          r.dir.lerp(v, damp(5, dt)).normalize()
          an.body.position.y = Math.abs(Math.sin(r.t * (a.finished ? 9 : 4))) * (a.finished ? 0.5 : 0.14)
          w.stand(an.root, p, { face: v.copy(p).add(r.dir) })
          moodFor(an, 'joy')
          continue
        }
        flat(flee.subVectors(p, player.position), p)
        const d = flee.length()
        flee.normalize()
        if (r.mode === 'pesho') {
          p.addScaledVector(flee, 0.2 * dt)
          shape.project(p, 0, p)
          an.body.position.y = Math.abs(Math.sin(r.t * 14)) * 0.05
          w.stand(an.root, p, { face: v.copy(p).add(flee) })
          moodFor(an, 'joy')
          if (d < 1.5 && player.height < 1.6 && !a.finished) {
            r.mode = 'held'
            arrow.visible = an.root.getObjectByName('shadow')!.visible = false
            an.body.position.y = 0
            player.carry(an.root)
            a.audio.play('giggle', 1.3)
            a.puff(p, C.magenta, 10)
            a.hint(T.peshoCarry)
          }
          continue
        }

        flat(toPen.subVectors(centre, p), p)
        const far = p.distanceTo(centre)
        toPen.normalize()
        const zig = an.kind === 'chicken' ? Math.sin(r.t * 5) * 0.45 : 0
        if (a.finished) r.speed = 0
        else if (far < CALL) {
          goHome(r)
          continue
        } else if (far > EDGE) {
          boing(r, toPen, 2.6)
          continue
        } else if (d < 0.95 && player.height < 1) {
          // She ran straight through: it bounces off, never further than a hop.
          boing(r, flee, 2.2)
          continue
        } else if (stomp && d < 7) {
          a.audio.play('squeak', 1.2)
          hop(r, look.copy(p).addScaledVector(flee, 2).addScaledVector(toPen, 0.5), 0.9, 0.4, () => (r.mode = 'free'))
          continue
        } else if (d < SCARE) {
          // Help little shepherds: when she pushes roughly the right way, aim for the pen.
          v.copy(flee)
          if (flee.dot(toPen) > 0.25) v.addScaledVector(toPen, 0.7)
          v.applyAxisAngle(up, zig)
          r.dir.lerp(v.normalize(), damp(10, dt))
          r.speed += (4.2 + home * 0.2 - r.speed) * damp(9, dt)
          moodFor(an, r.silly > 0 ? 'silly' : 'wow')
        } else {
          r.dir.applyAxisAngle(up, Math.sin(r.t * 0.7) * 0.8 * dt)
          if (far < 6) r.dir.addScaledVector(toPen, -1.5 * dt)
          if (far > 9.5) r.dir.addScaledVector(toPen, 1.5 * dt)
          r.speed += (0.8 - r.speed) * damp(5, dt)
          moodFor(an, r.silly > 0 ? 'silly' : 'happy')
        }
        for (const o of all) {
          if (o === r || o.mode !== 'free') continue
          v.subVectors(p, o.p)
          const gap = v.length()
          if (gap < 1.3 && gap > 0.01) p.addScaledVector(v, ((1.3 - gap) / gap) * 0.3)
        }
        flat(r.dir, p).normalize()
        p.addScaledVector(r.dir, r.speed * dt)
        shape.project(p, 0, p)
        const pace = clamp(r.speed / 4)
        an.body.position.y = Math.abs(Math.sin(r.t * (4 + pace * 9))) * (0.05 + pace * 0.2)
        an.body.rotation.z = Math.sin(r.t * (4 + pace * 9)) * 0.1
        w.stand(an.root, p, { face: v.copy(p).add(r.dir) })
      }
    })
    return {
      update() {},
      dispose() {
        playing = false
      },
    }
  },
}
