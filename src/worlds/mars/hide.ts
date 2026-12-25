import { type Object3D, Vector3 } from 'three'
import { clamp } from '../../core/math'
import type { Activity, ActivityDef } from '../../game/api'
import { Martian, sockPuppet } from './models'

export type SpotKind = 'cup' | 'crater' | 'rocks'
export const SPOTS: [lat: number, lon: number, kind: SpotKind][] = [
  [41, -100, 'cup'], [32, -130, 'crater'], [31, -74, 'rocks'], [13, -131, 'rocks'], [16, -71, 'crater'], [-5, -84, 'cup'],
  [-7, -112, 'crater'], [-3, -138, 'cup'], [-24, -97, 'rocks'], [-23, -122, 'crater'], [46, -128, 'rocks'], [-20, -72, 'cup'],
]
const START: [number, number] = [15, -100]
/** How deep a hidden Martian sits: only the antennae stick out. */
const SUNK = -0.94, NEAR = 1.6

interface Kid {
  o: Martian
  spot: number
  state: 'hidden' | 'scurry' | 'hop' | 'home' | 'line' | 'head'
  at: Vector3
  from: Vector3
  to: Vector3
  /** Progress along from..to, and the length of the trip in seconds. */
  k: number
  trip: number
  t: number
  giggle: number
  slot: number
}

function start(a: Activity) {
  const { kit, player } = a, w = a.surface, up = new Vector3(), look = new Vector3()
  const order = SPOTS.map((_, i) => ({ i, k: a.rng() })).sort((p, q) => p.k - q.k).map((p) => p.i)
  const spotAt = (i: number) => w.point(SPOTS[i][0], SPOTS[i][1])
  const slotAt = (i: number) => w.point(START[0] + 11, START[1] + (i - 3.5) * 4.6)
  const start = w.point(...START), side = new Vector3(1, 0, 0)

  const put = (o: Object3D, at: Vector3, h: number, face?: Vector3) => w.stand(o, at, { h, face })
  const makeKid = (spot: number): Kid => {
    const o = new Martian(kit), at = spot < 0 ? start.clone() : spotAt(spot)
    a.root.add(o)
    if (spot >= 0) put(o, at, SUNK, start)
    return { o, spot, state: 'hidden', at, from: new Vector3(), to: new Vector3(), k: 0, trip: 1, t: a.rng() * 5, giggle: 0, slot: 0 }
  }
  const kids = order.slice(0, 7).map(makeKid)
  const decoys = order.slice(7, 10).map((spot) => {
    const o = sockPuppet(kit), at = spotAt(spot)
    a.root.add(o)
    put(o, at, SUNK, start)
    return { o, at, spot, t: -1 }
  })
  const halo = kit.halo(2.6, '#ffd21f')
  halo.visible = false
  a.root.add(halo)

  let found = 0, socks = 0
  const show = () => a.score(`${found} / 8`)
  show()
  a.countdown(50, () => a.finish(found >= 5 ? 2 : 1))

  const travel = (m: Kid, to: Vector3, speed: number, state: Kid['state']) => {
    m.from.copy(m.at)
    m.to.copy(to)
    m.k = 0
    m.trip = Math.max(0.3, m.from.distanceTo(to) / speed)
    m.state = state
  }
  const cheer = (m: Kid) => {
    m.slot = found++
    show()
    a.audio.play('squeak', 1 + found * 0.04)
    a.confetti(m.at.clone().addScaledVector(player.up, 1), undefined, 16, 0.6)
    m.o.face.setMood('joy')
    m.state = 'hop'
    m.t = 0
    if (found === 4) scurry()
    if (found === 7) a.after(1.2, onHead)
    if (found === 8) {
      a.countdown(undefined)
      a.after(1.4, () => a.finish(3))
    }
  }
  const scurry = () => {
    const left = kids.filter((m) => m.state === 'hidden'), taken = new Set([...left.map((m) => m.spot), ...decoys.map((d) => d.spot)])
    const open = order.filter((i) => !taken.has(i))
    left.forEach((m) => {
      // somewhere new, but not right under her nose
      const far = open.filter((i) => spotAt(i).distanceTo(player.position) > 4), i = (far.length ? far : open)[Math.floor(a.rng() * (far.length || open.length))]
      open.splice(open.indexOf(i), 1)
      m.spot = i
      travel(m, spotAt(i), 4, 'scurry')
      m.o.face.setMood('wow')
    })
    a.audio.play('giggle', 1.3)
    a.toast({ en: 'Look, they are swapping places!', bg: 'Виж, сменят си местата!' })
  }
  let last: Kid | undefined
  const onHead = () => {
    last = makeKid(-1)
    last.state = 'head'
    last.t = 0
    player.girl.hands.add(last.o)
    last.o.position.set(0, -0.12, 0)
    last.o.quaternion.identity()
    last.o.scale.setScalar(0.85)
    a.audio.play('giggle')
    a.hint({ en: 'Something is giggling VERY close… Jump!', bg: 'Нещо се кикоти МНОГО близо… Подскочи!' })
  }
  const shakeOff = (m: Kid) => {
    a.root.add(m.o)
    m.o.scale.setScalar(1)
    side.crossVectors(player.forward, player.up)
    m.at.copy(player.position).addScaledVector(side, 1.3)
    a.audio.play('boing')
    a.hint()
    cheer(m)
  }

  a.every(4, () => {
    const pool = kids.filter((m) => m.state === 'hidden')
    if (!pool.length) return
    pool[Math.floor(a.rng() * pool.length)].giggle = 1.5
    a.audio.play('giggle')
  })

  return {
    update(dt: number) {
      halo.visible = false
      for (const m of last ? [...kids, last] : kids) {
        m.t += dt
        m.o.face.update(dt)
        if (m.state === 'head') {
          m.o.rotation.z = Math.sin(m.t * 5) * 0.12
          m.o.position.y = -0.12 + Math.abs(Math.sin(m.t * 6)) * 0.08
          if (m.t > 2.5) {
            m.t = 0
            a.audio.play('giggle')
          }
          if (player.height > 0.35) shakeOff(m)
          continue
        }
        if ((m.state === 'hidden' || m.state === 'scurry') && m.at.distanceTo(player.position) < NEAR + player.height) cheer(m)
        if (m.state === 'hidden') {
          m.giggle -= dt
          const g = m.giggle > 0
          put(m.o, m.at, SUNK + (g ? Math.abs(Math.sin(m.giggle * 8.4)) * 0.5 : 0), start)
          m.o.rotateZ(g ? Math.sin(m.giggle * 22) * 0.12 : Math.sin(m.t * 1.5) * 0.05)
          if (g) {
            halo.visible = true
            halo.position.copy(m.at).addScaledVector(w.shape.up(m.at, up), 1)
          }
        } else if (m.state === 'hop') {
          const k = clamp(m.t / 0.6)
          put(m.o, m.at, SUNK * (1 - k) * (m === last ? 0 : 1) + Math.sin(k * Math.PI) * 1.5, player.position)
          m.o.rotateY(k * Math.PI * 2)
          if (k >= 1) travel(m, slotAt(m.slot), 5.5, 'home')
        } else if (m.state === 'home' || m.state === 'scurry') {
          m.k = Math.min(1, m.k + dt / m.trip)
          look.copy(m.at)
          m.at.lerpVectors(m.from, m.to, m.k)
          w.shape.project(m.at, 0, m.at)
          put(m.o, m.at, Math.abs(Math.sin(m.t * 11)) * 0.16, look.multiplyScalar(-1).addScaledVector(m.at, 2))
          m.o.rotateZ(Math.sin(m.t * 11) * 0.2)
          if (m.k < 1) continue
          a.puff(m.at, '#f4ad8f', 6)
          if (m.state === 'home') m.state = 'line'
          else {
            m.state = 'hidden'
            m.o.face.setMood('happy')
          }
        } else if (m.state === 'line') put(m.o, m.at, Math.max(0, Math.sin(a.time * 5 + m.slot)) * (found === 8 ? 0.7 : 0.15), player.position)
      }
      for (const d of decoys) {
        if (d.t < 0) {
          if (d.at.distanceTo(player.position) > NEAR) continue
          d.t = 0
          a.audio.play('oops')
          a.puff(d.at, '#f5a3cd', 14)
          if (!socks++) a.toast({ en: 'That was a sock. A very good hider.', bg: 'Това беше чорап. Много добре се крие.' })
        }
        d.t += dt
        const k = clamp(d.t / 0.35)
        put(d.o, d.at, SUNK * (1 - k) + k * 0.3 + Math.sin(k * Math.PI) * 0.5, player.position)
        d.o.rotateZ(Math.sin(d.t * 7) * 0.25 * Math.exp(-d.t))
      }
    },
    dispose() {
      last?.o.removeFromParent()
    },
  }
}

export const hide: ActivityDef = {
  id: 'hide',
  kind: 'surface',
  at: START,
  title: { en: 'Peek-a-Martian', bg: 'Марсианска криеница' },
  how: { en: 'Little Martians are hiding. Look for antennae and listen for giggles!', bg: 'Малките марсианчета се крият. Търси антенки и се ослушвай за кикот!' },
  controls: ['move', 'jump'],
  praise: [
    { en: 'They loved playing with you!', bg: 'Много им хареса да играят с теб!' },
    { en: 'Sharp eyes, explorer!', bg: 'Имаш орлов поглед!' },
    { en: 'No antenna can hide from you!', bg: 'От теб и антенка не може да се скрие!' },
  ],
  start,
}
export const HIDE_ZONE: [number, number, number] = [START[0], START[1], 48]
