import { type Object3D, Vector3 } from 'three'
import type { Activity } from '../../game/api'
import { clamp, DEG, ease, lerp, TAU } from '../../core/math'
import { C, penguin, POND, sock } from './parts'

/** Characters by the pond that step aside while the lesson is on. */
export const pondside: { coach?: Object3D; lesson: boolean } = { lesson: false }

export function skate(a: Activity) {
  const { kit, player } = a, w = a.surface, R = w.radius, middle = w.point(POND.lat, POND.lon)
  /** Pond coordinates (x = east, z = north, in units) to a place on the planet. */
  const put = (o: Object3D, x: number, z: number, h = 0, heading = 180) => {
    const lat = z / (R * DEG)
    return w.place(o, lat, POND.lon + x / (R * DEG * Math.cos(lat * DEG)), { h, heading })
  }
  const flat = (p: Vector3, q: Vector3) => p.angleTo(q) * R

  pondside.lesson = true
  if (pondside.coach) pondside.coach.visible = false
  player.teleport(17, POND.lon, 180)
  player.speed = 0
  let points = 0, caught = 0, quiet = 0
  const v = new Vector3(), right = new Vector3(), out = new Vector3(), tip = new Vector3()

  // --- snowflakes ---
  interface Flake { o: Object3D; spin: Object3D; p: Vector3; on: boolean; age: number; worth: number }
  const flake = (r: number, color: string, glow: string, worth: number): Flake => {
    const spin = kit.group(kit.star(r, color, { points: 6, inner: 0.34, always: true, glow: '#ffffff' }), kit.star(r * 0.5, C.snow, { points: 6, inner: 0.4, depth: r * 0.42, always: true }))
    const o = kit.group(spin, kit.halo(r * 4, glow))
    o.name = 'flake'
    o.visible = false
    a.root.add(o)
    return { o, spin, p: new Vector3(), on: false, age: 0, worth }
  }
  const drop = (f: Flake) => {
    // far enough to be a trip, and mostly where she can see it
    for (let i = 0; i < 24; i++) {
      const t = a.rng() * TAU, d = Math.sqrt(a.rng()) * 5.4
      put(f.o, Math.cos(t) * d, Math.sin(t) * d, 1)
      f.p.copy(f.o.position)
      const seen = tip.subVectors(f.p, w.camera.position).normalize().dot(w.camera.getWorldDirection(out)) > 0.8
      if ((seen || i > 14) && flat(f.p, player.position) > 3 && flakes.every((g) => g === f || !g.on || flat(g.p, f.p) > 2)) break
    }
    f.on = f.o.visible = true
    f.age = 0
  }
  const flakes: Flake[] = []
  for (let i = 0; i < 3; i++) flakes.push(flake(0.55, '#3f94d6', C.lilac, 1))
  flakes.forEach(drop)
  const gold = flake(0.95, '#ffd21f', '#f3a043', 3)

  // --- things in the way ---
  const lumps = [[-2.6, 1.2], [2.7, -1.6]].map(([x, z], i) => {
    const o = kit.group(kit.ball(0.8, C.snow, { lumpy: 0.2, seed: i + 3, always: true }), kit.at(kit.face(0.9, 'silly', { eyes: 'dot', cheeks: '#f59ab0' }, 0.88), 0, 0.15, 0))
    a.root.add(o)
    put(o, x, z, 0.3, 0)
    o.visible = false
    return o
  })
  const coach = penguin(kit)
  a.root.add(coach.o)
  coach.o.visible = false
  let glide = -1, nextGlide = 0, angle = 0, side = 0, spun = 0
  const lost = sock(kit)
  lost.visible = false
  a.root.add(lost)

  const bounce = (from: Vector3, power: number) => {
    out.subVectors(player.position, from).addScaledVector(player.up, -tip.subVectors(player.position, from).dot(player.up)).normalize()
    const s = v.dot(out)
    if (s < 0) v.addScaledVector(out, -s * 1.8)
    if (v.dot(out) < power) v.addScaledVector(out, power - v.dot(out))
    return s < 0
  }
  const boing = (sound: 'boing' | 'quack') => {
    if (quiet > 0) return
    quiet = 0.35
    a.audio.play(sound)
    a.puff(player.position, C.snow, 14, 0.36)
    a.shake(0.15)
  }

  a.score(0)
  a.countdown(45, () => a.finish(points >= 22 ? 3 : points >= 11 ? 2 : 1))
  return {
    update(dt: number) {
      quiet -= dt
      const left = 45 - a.time, up = player.up, { axis } = a.input
      // slippery: keys only push, the ice does the rest
      const girl = player.girl
      right.crossVectors(w.camera.getWorldDirection(tip).addScaledVector(up, -tip.dot(up)).normalize(), up)
      v.addScaledVector(tip, axis.y * 9 * dt).addScaledVector(right, axis.x * 9 * dt)
      v.addScaledVector(up, -v.dot(up)).multiplyScalar(Math.exp(-0.35 * dt)).clampLength(0, 9)
      const d = flat(player.position, middle)
      if (d > POND.edge) {
        out.copy(player.position).addScaledVector(middle, -player.position.dot(middle) / middle.lengthSq())
        out.addScaledVector(up, -out.dot(up)).normalize()
        const s = v.dot(out)
        if (s > 0) {
          v.addScaledVector(out, -1.7 * s)
          if (s > 1) boing('boing')
        }
        v.addScaledVector(out, -Math.min(3, (d - POND.edge) * 14) * dt * 4)
      }
      const speed = v.length()
      player.shove(v, speed)
      if (speed > 1 && axis.lengthSq() < 0.05) player.forward.lerp(tip.copy(v).normalize(), 1 - Math.exp(-6 * dt)).addScaledVector(up, -player.forward.dot(up)).normalize()
      player.pose = speed > 4 && player.onGround ? 'dance' : 'auto'
      if (speed > 3 && player.onGround && a.rng() < dt * 14) a.puff(player.position, C.snow, 1, 0.2)
      girl.speed = 0

      // collecting
      for (const f of [...flakes, gold]) {
        if (!f.on) continue
        f.age += dt
        f.spin.rotation.y += dt * 2.2
        f.spin.position.y = Math.sin(f.age * 3) * 0.12
        f.o.scale.setScalar(ease.back(clamp(f.age * 3)))
        if (flat(f.p, player.position) > (f === gold ? 1.5 : 1.2) || player.height > 2.6) continue
        f.on = f.o.visible = false
        points += f.worth
        caught++
        a.score(points)
        a.audio.play('collect', 1 + (caught % 10) * 0.07)
        if (f === gold) a.audio.play('gem')
        a.confetti(f.p, f === gold ? ['#ffd21f', '#f3a043', '#ffffff'] : ['#3f94d6', C.lilac, '#ffffff'], f === gold ? 50 : 14, 0.8)
        if (f !== gold) drop(f)
      }

      // from 8 points: two bouncy snow lumps
      if (points >= 8) for (const o of lumps) {
        if (!o.visible) {
          if (flat(o.position, player.position) < 2.4) continue
          o.visible = true
          a.audio.play('pop')
          a.puff(o.position, C.snow, 12)
          void a.tween(0.4, (k) => o.scale.setScalar(Math.max(0.01, k)), ease.back)
        } else if (flat(o.position, player.position) < 1.25 && player.height < 0.9 && bounce(o.position, 2.5)) {
          boing('boing')
          void a.tween(0.35, (k) => o.scale.set(1 + Math.sin(k * 9) * 0.2 * (1 - k), 1 - Math.sin(k * 9) * 0.3 * (1 - k), 1))
        }
      }

      // golden snowflake, chased by a sock
      if (left < 22 && gold.age === 0 && !gold.on) {
        drop(gold)
        a.audio.play('sparkle')
        a.hint({ en: 'Golden snowflake! And… is that a sock?', bg: 'Златна снежинка! А това… чорап ли е?' })
        a.after(4, () => a.hint())
        lost.visible = true
        void a.tween(4.2, (k) => {
          put(lost, lerp(-7.5, 7.5, k), Math.sin(k * 7) * 1.6 - 1, Math.abs(Math.sin(k * 22)) * 0.35, 180 + Math.sin(k * 14) * 25)
        }, ease.linear).then(() => (lost.visible = false))
      }

      // the coach demonstrates
      if (left < 15 && glide < 0 && (nextGlide -= dt) <= 0) {
        glide = 0
        angle = a.rng() * TAU
        side = (a.rng() - 0.5) * 5
        spun = 0
        coach.o.visible = true
        a.audio.play('slide')
      }
      if (glide >= 0) {
        glide += dt
        const along = glide * 3.5 - 7, c = Math.cos(angle), s = Math.sin(angle)
        put(coach.o, along * c - side * s, along * s + side * c, 0, 90 - angle / DEG + spun)
        coach.face.update(dt)
        coach.o.scale.setScalar(clamp(Math.min(glide, 4 - glide) * 4, 0.01, 1))
        if (flat(coach.o.position, player.position) < 1.25 && player.height < 0.8 && bounce(coach.o.position, 4)) {
          boing('quack')
          coach.face.setMood('dizzy')
          const from = spun
          void a.tween(1.2, (k) => (spun = from + k * 720), ease.out).then(() => coach.face.setMood('happy'))
        }
        if (glide >= 4) {
          glide = -1
          nextGlide = 1
          coach.o.visible = false
        }
      }
    },
    dispose() {
      pondside.lesson = false
      if (pondside.coach) pondside.coach.visible = true
    },
  }
}
