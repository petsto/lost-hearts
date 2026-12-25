import { Vector3 } from 'three'
import type { Activity } from '../../game/api'
import type { Face } from '../../art/face'
import { disposeTree } from '../../art/kit'
import { clamp, DEG } from '../../core/math'
import type { L } from '../../core/i18n'
import { type Actor, makeCone, makeVent, SCOOPS } from './cast'
import { T } from './text'

const A = { always: true } as const
export type Spot = [lat: number, lon: number]
export const CART: Spot = [-5, 100]
export const PINKO_AT: Spot = [-28, 150], CHEF_AT: Spot = [-46, 45], MOUTH: Spot = [3, 0]
/** Sunspots where nothing melts: a small detour on the way to each customer. */
export const COOL: Spot[] = [[-6, 128], [-38, 81], [13, 57]]
const GEYSERS: Spot[] = [[-14, 114], [-24, 139], [-17, 87], [-38, 60], [-3, 82], [6, 43], [-3, 30]]
/** Seconds one scoop lasts in the heat. */
const MELT = 2.7, SECONDS = 70

export const heading = ([a, b]: Spot, [c, d]: Spot) => {
  const p = a * DEG, q = c * DEG, l = (d - b) * DEG
  return Math.atan2(Math.sin(l) * Math.cos(q), Math.cos(p) * Math.sin(q) - Math.sin(p) * Math.cos(q) * Math.cos(l)) / DEG
}

export function icecream(a: Activity, cast: { chef: Actor; pinko: Actor }) {
  const { kit: k, surface: w, player } = a
  const sunMood = w.planetFace.mood
  const orders: { at: Spot; face: Face; reach: number; hint: L }[] = [
    { at: PINKO_AT, face: cast.pinko.face, reach: 2.6, hint: T.toPinko },
    { at: CHEF_AT, face: cast.chef.face, reach: 2.6, hint: T.toChef },
    { at: PINKO_AT, face: cast.pinko.face, reach: 2.6, hint: T.toPinko2 },
    { at: CHEF_AT, face: cast.chef.face, reach: 2.6, hint: T.toChef2 },
    { at: MOUTH, face: w.planetFace, reach: 3.4, hint: T.toSun },
  ]
  let order = 0, total = 0, melt = 0, left = 3, waiting = true, drip = 0
  const target = new Vector3(), dir = new Vector3(), p = new Vector3()

  const cone = makeCone(k, 1.05)
  // Which way? One arrow in front of her feet, one above the customer.
  const arrow = (s: number) => k.cutout([[-0.22, -0.8], [0.22, -0.8], [0.22, 0.1], [0.6, 0.1], [0, 0.9], [-0.6, 0.1], [-0.22, 0.1]].map(([x, y]): [number, number] => [x * s, y * s]), 0.16, '#3f94d6', { ...A, glow: '#ffffff' })
  const guide = k.group(k.at(arrow(1), 0, 0, 0, Math.PI / 2, 0, 0))
  const marker = k.group(k.at(arrow(1.7), 0, 0, 0, 0, 0, Math.PI), k.halo(5.4, '#3f94d6'))
  a.root.add(guide, marker)

  // snowflakes around the cool sunspots
  const flakes = 9
  a.root.add(k.many(k.star(0.34, '#fff', { points: 6, inner: 0.35, depth: 0.1 }).geometry, COOL.length * flakes, '#ffffff', (i, o) => {
    const [lat, lon] = COOL[Math.floor(i / flakes)], t = ((i % flakes) / flakes) * Math.PI * 2
    w.place(o, lat + Math.sin(t) * 7.4, lon + (Math.cos(t) * 7.4) / Math.cos(lat * DEG), { h: 0.45, heading: i * 40 }).removeFromParent()
    o.scale.setScalar(i % 2 ? 1 : 0.75)
    return i % 2 ? '#8fd0ef' : '#d8f0fb'
  }, A))
  const cool = COOL.map(([lat, lon]) => w.point(lat, lon))

  const geysers = GEYSERS.map(([lat, lon], i) => {
    const vent = makeVent(k)
    const jet = k.group(k.at(k.ball(0.42, '#e9806e', A), 0, 0.5, 0), k.at(k.ball(0.55, '#f3a043', A), 0.06, 1.05, 0), k.at(k.ball(0.72, '#ffe766', A), -0.05, 1.75, 0))
    const g = k.group(vent, jet)
    a.root.add(g)
    w.place(g, lat, lon)
    return { vent, jet, at: g.position.clone(), t: i * 0.9, hit: 0 }
  })

  const show = () => a.score(`🍦\u00a0${order}/${orders.length}\u00a0·\u00a0${total}`)
  const fresh = () => {
    const o = orders[order]
    waiting = false
    melt = 0
    left = 3
    drip = 0
    cone.scoops.forEach((s) => {
      s.visible = true
      s.scale.setScalar(1)
    })
    player.enabled = true
    player.pose = 'auto'
    player.speed = 5.6
    player.teleport(...CART, heading(CART, o.at))
    player.carry(cone.object)
    a.puff(player.position, '#fff8e8', 10)
    target.copy(w.point(...o.at))
    marker.visible = true
    a.hint(o.hint)
  }
  const pause = (seconds: number, then: () => void) => {
    waiting = true
    guide.visible = marker.visible = false
    player.enabled = false
    a.after(seconds, () => !a.finished && then())
  }
  const again = () => {
    a.audio.play('whoosh')
    fresh()
  }
  const end = () => a.finish(total >= 13 ? 3 : total >= 7 ? 2 : 1)

  const served = () => {
    const o = orders[order]
    total += left
    order++
    show()
    a.audio.play('collect')
    player.carry()
    player.pose = 'cheer'
    o.face.setMood('joy')
    p.copy(target).addScaledVector(w.shape.up(target), 1.5)
    a.confetti(p, SCOOPS, 30)
    if (order < orders.length) {
      a.hint(T.yum)
      return pause(1.2, again)
    }
    // The Sun swallows it whole.
    a.countdown(undefined)
    a.hint(T.freeze)
    pause(2.4, end)
    a.after(0.35, () => {
      w.planetFace.setMood('sneeze')
      player.launch(17)
      a.audio.play('zap')
      a.shake(0.6)
      for (let i = 0; i < 9; i++) a.puff(w.point(4 + (i % 3) * 9, -20 + (i * 40) / 8, 0.8), i % 2 ? '#3f94d6' : '#bfe6f5', 9, 0.6)
    })
    a.after(1.7, () => w.planetFace.setMood('joy'))
  }
  const splat = () => {
    const puddle = k.group(k.ball(0.95, '#f58fb0', { ...A, lumpy: 0.5, seed: 1 + Math.floor(a.rng() * 50) }), k.at(k.ball(0.4, '#fff8e8', A), 0.35, 0.35, 0.2))
    puddle.scale.y = 0.1
    a.root.add(puddle)
    w.stand(puddle, player.position, { h: 0.03 })
    a.audio.play('splash')
    a.puff(p.copy(player.position).addScaledVector(player.up, 1), '#f58fb0', 16)
    a.hint(T.puddle)
    player.carry()
    pause(1.1, again)
  }

  show()
  a.countdown(SECONDS, end)
  fresh()

  return {
    update(dt: number) {
      if (marker.visible) w.stand(marker, target, { h: 4.4 + Math.abs(Math.sin(a.time * 3)) * 0.5, face: player.position })
      for (const g of geysers) {
        g.t = (g.t + dt) % 2.8
        g.hit -= dt
        const swell = clamp((g.t - 1.2) / 0.6), blow = g.t > 1.8
        g.vent.scale.set(1 + (blow ? 0 : swell * 0.3), 1 - (blow ? 0 : swell * 0.25), 1 + (blow ? 0 : swell * 0.3))
        g.jet.visible = blow
        if (!blow) continue
        const q = (g.t - 1.8) / 1
        g.jet.scale.setScalar(Math.max(0.01, Math.min(1, q * 6, (1 - q) * 5)))
        g.jet.scale.y *= 1 + Math.sin(a.time * 30) * 0.08
        if (!waiting && g.hit <= 0 && q < 0.85 && player.height < 1.6 && g.at.distanceTo(player.position) < 1.25 + player.height) {
          g.hit = 1.5
          melt += 1.3
          a.audio.play('boing')
          player.launch(8)
          player.shove(dir.subVectors(player.position, g.at), 7)
          a.puff(p.copy(player.position).addScaledVector(player.up, 1.5), '#f3a043', 14)
        }
      }
      if (waiting) return
      dir.subVectors(target, player.position).addScaledVector(player.up, -dir.dot(player.up)).normalize()
      const gap = target.distanceTo(player.position)
      guide.visible = gap > 5
      if (guide.visible) w.stand(guide, p.copy(player.position).addScaledVector(dir, 3 + Math.sin(a.time * 6) * 0.2), { h: 0.5, face: target })

      if (cool.some((c) => c.distanceTo(player.position) < 2.75)) {
        // Cold ground: the scoop that is melting freezes again. Lost ones stay lost.
        melt = Math.max((3 - left) * MELT, melt - dt * 3)
        drip -= dt
        if (drip <= 0) {
          drip = 0.3
          a.puff(p.copy(player.position).addScaledVector(player.up, 2.6), '#8fd0ef', 3, 0.2)
        }
      } else {
        melt += dt
        drip -= dt
        if (drip <= 0) {
          drip = 0.45
          a.puff(p.copy(player.position).addScaledVector(player.up, 2.7), SCOOPS[left - 1], 2, 0.16)
        }
      }
      const now = Math.max(0, 3 - Math.floor(melt / MELT))
      if (now < left) {
        for (let i = now; i < left; i++) cone.scoops[i].visible = false
        left = now
        if (!left) return splat()
        a.audio.play('squish')
        a.puff(p.copy(player.position).addScaledVector(player.up, 3), SCOOPS[left], 12)
      }
      const soft = (melt / MELT) % 1, s = cone.scoops[left - 1]
      s.scale.set(1 + soft * 0.35, 1 - soft * 0.7, 1 + soft * 0.35)
      if (gap < orders[order].reach && player.height < 2) served()
    },
    dispose() {
      cast.chef.face.setMood('happy')
      cast.pinko.face.setMood('happy')
      w.planetFace.setMood(sunMood)
      player.carry()
      disposeTree(cone.object)
    },
  }
}
