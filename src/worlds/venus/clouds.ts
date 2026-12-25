import { type Object3D, Vector3 } from 'three'
import type { ActivityDef, Surface } from '../../game/api'
import { DEG, damp } from '../../core/math'
import { C, hopCloud, tiara } from './parts'

const N = 10, CENTRE = [-8, -95] as const, START = [15.5, -95, 180] as const
const TXT = {
  next: { en: 'Follow the pink arrow! Hold jump to float.', bg: 'Следвай розовата стрелка! Задръж скока, за да се рееш.' },
  snooze: { en: 'Zzz… five more minutes…', bg: 'Хър-р-р… още пет минутки…' },
  steam: { en: 'Pfffff! Back up you go!', bg: 'Пффффф! Хайде пак нагоре!' },
  gorgeous: { en: 'GORGEOUS!', bg: 'РАЗКОШНО!' },
}

interface Cloud {
  o: Object3D
  base: Vector3
  side: Vector3
  up: Vector3
  h: number
  catch: number
  drift: number
  squash: number
}
/** The cloud staircase. It stands on the planet all the time and always bounces her; the game only adds the rules. */
export interface Tower {
  clouds: Cloud[]
  /** The cloud she bounced on last, -1 = none since she touched the ground. */
  current: number
  power(i: number): number
  onBounce?: (i: number) => void
  onFall?: (from: number) => void
}
const towers = new WeakMap<Surface, Tower>()

export function buildTower(w: Surface) {
  const { kit } = w, clouds: Cloud[] = []
  let prev = w.point(START[0], START[1])
  for (let i = 0; i < N; i++) {
    const h = 1 + 2.5 * i, d = 217 / (w.radius + h), a = i * 60 * DEG
    const at = w.point(CENTRE[0] + d * Math.cos(a), CENTRE[1] + d * Math.sin(a), h)
    const radius = i < 4 ? 2 : i < 7 ? 1.75 : 1.6, last = i === N - 1
    const face = kit.face(1.15, i === 5 ? 'sleepy' : 'happy', { eyes: 'dot', cheeks: '#f7a8c8' })
    kit.at(face, 0, -0.32, 1.62, -0.62)
    const o = kit.group(hopCloud(kit, last ? C.gold : ['#fffaf0', '#fbd3e2', '#e6d8f7'][i % 3]), face)
    o.scale.setScalar(last ? 1.25 : radius / 1.75)
    if (last) {
      o.add(kit.at(tiara(kit, 0.62), 0, 0.02, -1.15), kit.at(kit.heart(0.24, C.magenta, { always: true, face: false, string: false }), -1.15, 0.3, -0.75), kit.at(kit.heart(0.24, C.magenta, { always: true, face: false, string: false }), 1.15, 0.3, -0.75))
    }
    w.root.add(o)
    w.stand(o, at, { h, face: prev })
    const up = w.shape.up(at), side = new Vector3().subVectors(at, prev).cross(up).normalize()
    clouds.push({ o, base: o.position.clone(), side, up, h, catch: last ? 2.1 : radius, drift: i === 6 || i === 8 ? 1.1 : 0, squash: 0 })
    prev = at
  }
  const shadow = kit.shadow(1.5)
  w.root.add(shadow)
  const t: Tower = { clouds, current: -1, power: (i) => (i === 5 ? 15 : 13) }
  let was = 0
  w.onUpdate((dt, time) => {
    const p = w.player, h = p.height
    clouds.forEach((c, i) => {
      c.squash = Math.max(0, c.squash - dt * 2.4)
      const wob = Math.sin(c.squash * 16) * c.squash * 0.4
      const s = i === N - 1 ? 1.25 : c.catch / 1.75
      c.o.scale.set(s * (1 + wob * 0.5), s * (1 - wob), s * (1 + wob * 0.5))
      c.o.position.copy(c.base).addScaledVector(c.up, Math.sin(time * 1.4 + i) * 0.08 - c.squash * 0.35)
      if (c.drift) c.o.position.addScaledVector(c.side, Math.sin((time * Math.PI * 2) / 4.4 + i) * c.drift)
    })
    shadow.visible = false
    for (let i = N - 1; i >= 0; i--) {
      const c = clouds[i]
      if (h < c.h - 0.3) continue
      const flat = Math.sqrt(Math.max(0, p.position.distanceToSquared(c.o.position) - (h - c.h) ** 2))
      if (flat > c.catch) continue
      shadow.visible = true
      shadow.position.copy(p.position).addScaledVector(p.up, c.h - h + 0.02)
      shadow.quaternion.copy(p.girl.quaternion)
      break
    }
    let hit = -1
    if (h < was) clouds.forEach((c, i) => {
      if (was >= c.h && h <= c.h && p.position.distanceTo(c.o.position) < c.catch + 0.2) hit = i
    })
    // Walking into the lowest cloud is enough to get going.
    if (p.onGround && p.enabled && p.position.distanceTo(clouds[0].o.position) < 1.75) hit = 0
    was = h
    if (hit >= 0) {
      const c = clouds[hit]
      c.squash = 1
      t.current = hit
      p.launch(t.power(hit))
      was = p.height
      w.audio.play('boing', 1 + hit * 0.07)
      w.puff(p.position, '#ffffff', 7)
      t.onBounce?.(hit)
    } else if (p.onGround && t.current >= 0) {
      const from = t.current
      t.current = -1
      t.onFall?.(from)
    }
  })
  towers.set(w, t)
}

export const cloudHop: ActivityDef = {
  id: 'clouds',
  kind: 'surface',
  at: [18, -95],
  title: { en: 'Cloud Hop', bg: 'Хоп по облаците' },
  how: { en: 'Bounce from cloud to cloud, all the way to the top! Quick feet win 3 stars.', bg: 'Подскачай от облак на облак чак до върха! Ако си бърза, печелиш 3 звезди!' },
  controls: ['move', 'jump'],
  praise: [
    { en: 'What a bouncy try! My clouds are still giggling.', bg: 'Ама че подскачане! Облаците ми още се кикотят.' },
    { en: 'Up at the top, like a true star!', bg: 'Чак горе, като истинска звезда!' },
    { en: 'You fly higher than my hairdo!', bg: 'Летиш по-високо и от прическата ми!' },
  ],
  start(a) {
    const w = a.surface, t = towers.get(w)!, p = a.player, { kit } = a
    let best = 0, target = 0, done = false, hinted = true
    const arrow = kit.group(
      kit.at(kit.cutout([[-0.22, 0.8], [0.22, 0.8], [0.22, 0.1], [0.55, 0.1], [0, -0.6], [-0.55, 0.1], [-0.22, 0.1]], 0.2, '#e8389f', { always: true, glow: '#fff' }), 0, 2, 0),
      kit.at(kit.halo(2.8, '#e94fb0'), 0, 2.1, 0),
      kit.at(kit.ring(1.1, 0.1, '#e8389f', { always: true }), 0, 0.12, 0, Math.PI / 2),
    )
    a.root.add(arrow)
    // The camera heading belongs to the core's walker; turning it gently keeps the next cloud straight ahead.
    const look = (p as unknown as { look?: Vector3 }).look, want = new Vector3()
    p.speed = 5.6
    p.teleport(...START)
    t.current = -1
    const show = () => a.score(`☁️ ${best}/${N}`)
    show()
    a.hint(TXT.next)
    a.countdown(60, () => a.finish(1))
    t.power = (i) => (i === N - 1 ? 8 : i === 5 ? 15 : 13)
    t.onBounce = (i) => {
      if (a.finished || done) return
      if (i === 5 && best < 6) {
        a.audio.play('snore')
        a.toast(TXT.snooze)
      }
      if (i + 1 > best) {
        best = i + 1
        show()
      }
      if (hinted && i >= 2) {
        hinted = false
        a.hint()
      }
      target = Math.min(N - 1, i + 1)
      if (i < N - 1) return
      done = true
      arrow.visible = false
      const time = a.time
      a.countdown(undefined)
      a.audio.play('fanfare')
      a.confetti(p.position)
      a.toast(TXT.gorgeous)
      p.pose = 'cheer'
      p.speed = 0
      a.after(1.5, () => a.finish(time <= 24 ? 3 : 2))
    }
    t.onFall = (from) => {
      if (a.finished || done) return
      a.audio.play('squish')
      a.audio.play('oops')
      a.puff(p.position, C.rose, 16)
      const back = best > 7 ? 7 : best > 4 ? 4 : -1
      if (back < 0) {
        target = 0
        if (from > 0) a.audio.play('giggle')
        return
      }
      // A friendly geyser: nobody has to climb the first half twice.
      target = back
      const c = t.clouds[back], [lat, lon] = w.shape.latLon(c.base)
      a.toast(TXT.steam)
      p.enabled = false
      a.after(0.45, () => {
        if (a.finished) return
        p.enabled = true
        p.teleport(lat, lon, 0)
        look?.subVectors(t.clouds[back + 1].base, c.base)
        p.launch(Math.sqrt(42 * (c.h + 1.8)))
        a.audio.play('splash')
        a.puff(p.position, C.rose, 30, 0.5)
      })
    }
    return {
      update(dt) {
        const c = t.clouds[target]
        arrow.position.copy(c.o.position)
        arrow.quaternion.copy(c.o.quaternion)
        arrow.children[0].position.y = 2 + Math.abs(Math.sin(a.time * 4)) * 0.5
        if (!look || p.onGround || done) return
        want.subVectors(c.o.position, p.position)
        want.addScaledVector(p.up, -want.dot(p.up))
        if (want.length() > 1.2) look.lerp(want.normalize(), damp(3, dt))
      },
      dispose() {
        t.onBounce = t.onFall = undefined
        t.power = (i) => (i === 5 ? 15 : 13)
        t.current = -1
        p.teleport(...START)
      },
    }
  },
}
