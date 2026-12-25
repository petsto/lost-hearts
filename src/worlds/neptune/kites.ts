import { type Object3D, Vector3 } from 'three'
import type { L } from '../../core/i18n'
import { clamp, damp, lerp, TAU } from '../../core/math'
import type { Activity } from '../../game/api'
import { bowGeometry, C, eastAt, makeKite, orient } from './props'
import type { Wind } from './wind'

const A = { always: true } as const
/** The poem she posts, one line per ring. */
const POEM: L[] = [
  { en: 'The wind went for a walk one day,', bg: 'Вятърът тръгна на път сутринта,' },
  { en: 'it put on socks and blew away.', bg: 'обу си чорапи и литна в света.' },
  { en: 'It tickled clouds, it combed the sea,', bg: 'Среса морето, погали овца,' },
  { en: 'it drank a pot of seaweed tea.', bg: 'похапна лимон и три рохки яйца.' },
  { en: 'It stole a hat, it rang a bell,', bg: 'Дръпна ми шапката, пипна ми плитка' },
  { en: 'it told a secret to a shell.', bg: 'и си открадна голяма бисквитка.' },
  { en: 'And then it yawned, and for good luck…', bg: 'После се сви под едно одеяло…' },
  { en: '…it sent this poem to a duck!', bg: '…и прати стихче на патенце бяло!' },
]
const T = {
  gust: { en: 'Here comes the wind!', bg: 'Идва вятър!' },
  high: { en: 'Too high! Wait for the wind.', bg: 'Много е високо! Изчакай вятъра.' },
  low: { en: 'Too low! Wait until it is calm.', bg: 'Много е ниско! Изчакай вятърът да утихне.' },
  loop: { en: 'Wheee! The kite is showing off.', bg: 'Уиии! Хвърчилото се фука.' },
  duck: { en: 'Quack. Special delivery for me?', bg: 'Кряк. Колетче за мен?' },
} satisfies Record<string, L>

const LOW = 1.7, HIGH = 4
/** lat, lon, high? */
const RINGS: [number, number, boolean][] = [[36, -62, false], [10, -62, true], [-6, -90, false], [12, -114, true], [37, -112, false], [40, -72, true], [2, -64, false], [16, -102, true]]
const TAIL = [C.sun, C.magenta, C.turq, C.coral, C.sun, C.magenta, C.turq, C.coral, C.sun, C.magenta]

function duckTub(a: Activity) {
  const { kit } = a
  const face = kit.face(1, 'happy', { eyes: 'dot' }, 0.37)
  face.position.y = 0.02
  const duck = kit.group(kit.at(kit.ball(0.36, C.sun, A), 0, 0, 0), kit.at(kit.cone(0.09, 0.22, '#f08a24', A), 0, -0.05, 0.33, Math.PI / 2), face)
  const cap = kit.at(kit.ball(0.38, C.turq, { ...A, lumpy: 0.25 }), 0, 0.34, -0.08)
  cap.scale.y = 0.65
  duck.add(cap, kit.at(kit.ring(0.33, 0.06, C.foam, A), 0, 0.27, -0.04, Math.PI / 2 - 0.2))
  duck.position.y = 0.72
  const tub = kit.lathe([[0, -0.45], [0.55, -0.42], [0.85, 0.1], [0.95, 0.28], [0.85, 0.3], [0.7, 0.12], [0, 0.1]], '#ffffff', { ...A, press: 0.2 })
  tub.scale.set(1.25, 1, 0.8)
  const foam = kit.many(kit.ball(0.22, '#fff').geometry, 9, C.foam, (i, o) => void o.position.set(Math.cos((i / 9) * TAU) * 0.75, 0.3, Math.sin((i / 9) * TAU) * 0.42), A)
  const g = kit.group(tub, foam, duck)
  for (const s of [-1, 1]) g.add(kit.at(kit.ball(0.13, C.sun, A), s * 0.55, -0.5, 0.3), kit.at(kit.heart(0.42, C.foam, { ...A, face: false, string: false }), s * 1.35, 0.15, -0.1, 0, 0, s * -1.1))
  return { g, duck }
}

export function kites(a: Activity, wind: Wind) {
  const { kit, player } = a, w = a.surface
  player.teleport(18, -85, 60)
  player.pose = 'carry'
  wind.auto = false
  wind.goal = 0
  if (wind.post) wind.post.visible = false

  const kite = makeKite(kit), string = kit.cyl(0.022, 0.022, 1, '#23202a', A)
  kite.object.name = 'kite'
  const bows = kit.many(bowGeometry(kit), TAIL.length, '#ffffff', (i) => TAIL[i], A)
  const links = kit.many(kit.cyl(0.02, 0.02, 1, '#fff').geometry, TAIL.length, '#23202a', () => {}, A)
  a.root.add(kite.object, string, bows, links)

  const makeRing = (color: string, high: boolean) => {
    const g = kit.group(kit.ring(1.5, 0.15, color, { ...A, glow: '#fff' }), kit.halo(5.2, color))
    // A dotted line down to the ground shows where to stand.
    const n = high ? 5 : 0
    if (n) g.add(kit.many(kit.ball(0.1, '#fff').geometry, n, color, (i, o) => void o.position.set(0, -1.75 - i * 0.5, 0), A))
    g.visible = false
    a.root.add(g)
    return g
  }
  const low = makeRing(C.sun, false), high = makeRing(C.magenta, true)
  const tub = duckTub(a)
  tub.g.visible = false
  a.root.add(tub.g)
  const spot = kit.shadow(2.6)
  a.root.add(spot)
  const arrow = kit.group(kit.at(kit.cutout([[-0.2, -0.45], [0.2, -0.45], [0.2, 0.05], [0.48, 0.05], [0, 0.65], [-0.48, 0.05], [-0.2, 0.05]], 0.1, C.sun, { ...A, glow: '#fff' }), 0, 0.12, 0, Math.PI / 2))
  a.root.add(arrow)

  const kp = player.position.clone().addScaledVector(player.forward, 4), up = new Vector3(), pos = new Vector3(), ringAt = new Vector3(), ground = new Vector3(), tmp = new Vector3(), dir = new Vector3(), hand = new Vector3(), east = new Vector3()
  const tail = TAIL.map(() => kp.clone())
  let i = -1, ring: Object3D = low, isHigh = false, h = LOW, phase: 'calm' | 'warn' | 'gust' = 'calm', left = 3.5, loop = 0, loops = 0, ending = 0, pop = 0, hinted = 0, shown = 0
  const next = () => {
    i++
    ring.visible = false
    isHigh = RINGS[i][2]
    ring = isHigh ? high : low
    ring.visible = true
    ring.name = `ring-${isHigh ? 'high' : 'low'}`
    pop = 0
    ;(arrow.children[0] as unknown as { material: { setColor(c: string): void } }).material.setColor(isHigh ? C.magenta : C.sun)
    tub.g.visible = i === 7
  }
  next()
  const show = () => a.score(`${i} / 8`)
  show()
  const stars = () => (i >= 5 ? 2 : 1)
  let rest = 65
  a.countdown(65, () => a.finish(stars()))
  const line = (from: Vector3, to: Vector3, o: Object3D) => {
    dir.subVectors(to, from)
    const len = Math.max(0.001, dir.length())
    o.position.copy(from)
    o.quaternion.setFromUnitVectors(tmp.set(0, 1, 0), dir.divideScalar(len))
    o.scale.set(1, len, 1)
  }
  const dummy = kit.group()

  return {
    dispose() {
      wind.auto = true
      if (wind.post) wind.post.visible = true
      wind.goal = 0
    },
    update(dt: number) {
      const t = a.time
      rest -= dt
      // --- wind rhythm
      left -= dt
      if (left <= 0) {
        if (phase === 'calm') {
          phase = 'warn'
          left = 0.8
          wind.goal = 0.35
          a.audio.play('whoosh', 0.8)
          if (hinted <= 0 || shown++ < 1) {
            a.hint(T.gust)
            hinted = 1.6
          }
        } else if (phase === 'warn') {
          phase = 'gust'
          left = 3
          wind.goal = 1
          a.audio.play('whoosh', 1.2)
          a.audio.noise({ f: 500, to: 1100, dur: 2.8, gain: 0.09, q: 0.8 })
          player.shove(eastAt(player.up, east), 4)
        } else {
          phase = 'calm'
          left = i >= 4 ? 2.5 : 3.5
          wind.goal = 0
        }
      }

      // --- the kite follows, a bit late
      kp.lerp(tmp.copy(player.position).addScaledVector(player.forward, 4), damp(4.5, dt))
      const goal = phase === 'gust' ? HIGH : phase === 'warn' ? LOW + 0.5 : LOW
      h = lerp(h, goal, damp(phase === 'gust' ? 4 : 2.6, dt))
      w.shape.up(kp, up)
      w.shape.project(kp, h + Math.sin(t * 2.6) * 0.12, pos)
      let roll = Math.sin(t * 2.1) * 0.15 + wind.level * Math.sin(t * 9) * 0.12
      if (loop > 0) {
        loop = Math.max(0, loop - dt / 1.1)
        const k = 1 - loop
        roll += k * TAU
        east.crossVectors(up, dir.subVectors(a.camera.position, pos)).normalize()
        pos.addScaledVector(up, (1 - Math.cos(k * TAU)) * 0.55).addScaledVector(east, Math.sin(k * TAU) * 1.1)
      }
      if (ending) pos.lerp(tmp.copy(tub.g.position).addScaledVector(player.up, 1.1).addScaledVector(eastAt(player.up, east), 1.6), clamp(ending * 2))
      kite.object.position.copy(pos)
      orient(kite.object.quaternion, up, dir.subVectors(a.camera.position, pos))
      kite.object.rotateZ(roll)
      kite.face.update(dt)

      // --- string and tail
      hand.copy(player.position).addScaledVector(player.up, 2.02).addScaledVector(player.forward, 0.1)
      line(hand, tmp.copy(pos), string)
      east.copy(eastAt(up, east))
      ground.set(0, -1.15, 0).applyQuaternion(kite.object.quaternion).add(pos)
      const seg = 0.36, shownBows = 2 + i
      tail.forEach((p, n) => {
        const prev = n ? tail[n - 1] : ground
        p.addScaledVector(up, -dt * 2.4 * (1 - wind.level)).addScaledVector(east, dt * (wind.level * 5 + Math.sin(t * 7 - n) * 0.8))
        dir.subVectors(p, prev)
        if (dir.lengthSq() < 1e-6) dir.copy(up).negate()
        p.copy(prev).addScaledVector(dir.normalize(), seg)
        const on = n < shownBows
        line(prev, p, dummy)
        if (!on) dummy.scale.setScalar(0)
        dummy.updateMatrix()
        links.setMatrixAt(n, dummy.matrix)
        dummy.position.copy(p)
        orient(dummy.quaternion, up, dir.subVectors(a.camera.position, p))
        dummy.rotateZ(Math.sin(t * 5 + n) * 0.4)
        dummy.scale.setScalar(on ? 1 : 0)
        dummy.updateMatrix()
        bows.setMatrixAt(n, dummy.matrix)
      })
      links.instanceMatrix.needsUpdate = bows.instanceMatrix.needsUpdate = true

      if (ending) {
        // the duck takes a bow
        ending += dt
        // It flies round to where she can see it.
        a.camera.getWorldDirection(dir)
        tmp.copy(player.position).addScaledVector(player.up, 3.1 + Math.sin(t * 2.4) * 0.12).addScaledVector(dir.addScaledVector(player.up, -dir.dot(player.up)).normalize(), 3.2)
        tub.g.position.lerp(tmp, damp(5, dt))
        orient(tub.g.quaternion, player.up, dir.negate())
        spot.visible = false
        tub.duck.rotation.x = Math.max(0, Math.sin(ending * 5)) * 0.7
        if (ending > 3.2) a.finish(rest >= 20 ? 3 : 2)
        return
      }

      // --- the ring
      const [lat, lon] = RINGS[i], sway = i >= 4 ? Math.sin(t * 1.1) * 4 : 0
      const H = isHigh ? HIGH : LOW
      w.shape.point(lat, lon + sway, H + Math.sin(t * 2) * 0.08, ringAt)
      pop = Math.min(1, pop + dt * 3)
      w.shape.up(ringAt, up)
      ring.position.copy(ringAt)
      orient(ring.quaternion, up, dir.subVectors(player.position, ringAt))
      ring.scale.setScalar((0.4 + 0.6 * pop) * (1 + Math.sin(t * 5) * 0.03))
      w.shape.project(ringAt, 0.05, spot.position)
      orient(spot.quaternion, up, dir)
      if (i === 7) {
        tub.g.position.copy(ringAt).addScaledVector(up, -0.35 + Math.sin(t * 2.4) * 0.1)
        tub.g.quaternion.copy(ring.quaternion)
        tub.g.rotateZ(Math.sin(t * 1.7) * 0.1)
      }
      w.shape.project(ringAt, 0, ground)
      dir.subVectors(ground, player.position)
      const far = dir.length()
      arrow.visible = far > 5.5
      if (arrow.visible) {
        orient(arrow.quaternion, player.up, dir)
        w.shape.project(tmp.copy(player.position).addScaledVector(dir.addScaledVector(player.up, -dir.dot(player.up)).normalize(), 1.7 + Math.sin(t * 7) * 0.15), 0.1, arrow.position)
      }

      // --- through the ring?
      w.shape.project(pos, 0, tmp)
      const flat = tmp.distanceTo(ground), dh = Math.abs(h - H)
      if (flat < 1.55 && dh < 1.1 && !loop) {
        const n = i + 1
        a.audio.play('star', 0.8 + n * 0.07)
        a.confetti(ringAt, undefined, 30)
        a.hint(POEM[i])
        hinted = 4
        kite.face.setMood('joy')
        a.after(1.2, () => kite.face.setMood('happy'))
        if (n === 8) {
          i = 8
          show()
          ending = 0.001
          player.enabled = false
          a.countdown(undefined)
          a.audio.play('quack')
          a.after(0.5, () => a.audio.play('quack', 1.2))
          a.after(1.3, () => a.hint(T.duck))
          ring.visible = arrow.visible = false
        } else {
          next()
          show()
        }
        return
      }
      hinted -= dt
      if (flat < 2 && dh >= 1.1) {
        if (isHigh && phase === 'calm') {
          if (hinted <= 0) a.hint(T.high)
          hinted = Math.max(hinted, 1.5)
        } else if (!isHigh && phase === 'gust') {
          if (hinted <= 0) a.hint(T.low)
          hinted = Math.max(hinted, 1.5)
          if (!loop && loops < 3) {
            loop = 1
            a.audio.play('slide')
            if (loops++ < 2) {
              a.hint(T.loop)
              hinted = 2.5
            }
          }
        }
      }
      if (hinted <= 0 && hinted > -1) {
        hinted = -1
        a.hint()
      }
    },
  }
}
