import { CylinderGeometry, Group, Object3D, Quaternion, Vector3 } from 'three'
import type { CrayonMaterial } from '../../art/crayon'
import type { Face } from '../../art/face'
import type { Kit } from '../../art/kit'
import { clamp, damp, DEG } from '../../core/math'
import type { Activity, ActivityDef } from '../../game/api'
import { C, duck, hoop, HOOPS, hula, teapot } from './props'

const AT: [number, number] = [5, -82]
const NEAR = 2.4, REACH = 6.4, CYCLE = 3.2, HIT = 1.5, TIME = 45
const A = { always: true } as const

interface Neighbour { object: Group; face: Face; slot: Object3D }
const at = (x: number, y: number, z: number, rx = 0, rz = 0) => {
  const o = new Object3D()
  o.position.set(x, y, z)
  o.rotation.set(rx, 0, rz)
  return o
}

/** Silly neighbours. `slot` is where the hoop ends up. */
const make: Record<string, (k: Kit) => Neighbour> = {
  boot(k) {
    const pink = '#ef6fb4', id = 0.37
    const foot = k.at(k.capsule(0.36, 0.55, pink, { ...A, id }), 0, 0.42, 0.32, Math.PI / 2)
    const face = k.at(k.face(0.72, 'happy', { eyes: 'dot', cheeks: '#c92fa0' }), 0, 1.02, 0.47)
    return {
      object: k.group(foot, k.at(k.cyl(0.46, 0.42, 1.55, pink, { ...A, id }), 0, 0.2, 0), k.at(k.ring(0.45, 0.13, C.white, A), 0, 1.75, 0, Math.PI / 2), k.at(k.box(0.85, 0.16, 1.5, C.plum, A), 0, 0.08, 0.22), face),
      face, slot: at(0, 1.42, 0, 0.12, 0.1),
    }
  },
  teapot(k) {
    const p = teapot(k, C.coral, 1.15)
    return { object: k.group(p.object), face: p.face, slot: at(1.28, 1.22, 0, 0, 0.35) }
  },
  snowman(k) {
    const id = 0.71, snow = { ...A, id }
    const face = k.at(k.face(0.72, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }, 0.44), 0, 1.78, 0)
    return {
      object: k.group(
        k.at(k.ball(0.68, '#f4fbff', snow), 0, 0.6, 0), k.at(k.ball(0.43, '#f4fbff', snow), 0, 1.75, 0), k.at(k.ball(0.52, '#f4fbff', snow), 0, 1.25, 0),
        k.at(k.cone(0.11, 0.95, '#f08a24', A), 0, 1.76, 0.36, 1.35), face,
        k.at(k.cyl(0.3, 0.3, 0.34, C.blue, A), 0, 2.1, 0), k.at(k.cyl(0.46, 0.46, 0.07, C.blue, A), 0, 2.08, 0),
      ),
      face, slot: at(0, 1.12, 0.92, Math.PI / 2 - 0.12),
    }
  },
  cactus(k) {
    const id = 0.13, green = { ...A, id }
    const face = k.at(k.face(0.72, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }), 0, 1.42, 0.46)
    return {
      object: k.group(
        k.at(k.capsule(0.44, 1.1, '#6fae3a', green), 0, 1, 0), face,
        k.tube([[0.35, 0.72, 0], [0.8, 0.75, 0], [0.86, 1.15, 0]], 0.16, '#6fae3a', green), k.tube([[-0.35, 0.6, 0], [-0.78, 0.62, 0], [-0.84, 0.98, 0]], 0.16, '#6fae3a', green),
        k.at(k.cutout([[-0.1, 0.12], [0.1, 0.12], [0.06, 0], [0.15, -0.42], [0, -0.58], [-0.15, -0.42], [-0.06, 0]], 0.08, C.magenta, A), 0, 1.02, 0.47),
        k.at(k.ball(0.15, '#f58fb0', A), 0.05, 2.0, 0.05),
      ),
      face, slot: at(0, 1.8, 0, 0.2, -0.16),
    }
  },
  snail(k) {
    const id = 0.55, skin = { ...A, id }
    const face = k.at(k.face(0.7, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }, 0.41), 0, 1.25, 0.78)
    const g = k.group(
      k.at(k.capsule(0.3, 1.1, '#f3d9a4', skin), 0, 0.55, 0.05, Math.PI / 2), k.at(k.ball(0.4, '#f3d9a4', skin), 0, 1.22, 0.78), face,
      k.at(k.ball(0.66, C.lilac, A), 0, 1.28, -0.25), k.at(k.ring(0.36, 0.1, C.magenta, A), 0.6, 1.3, -0.25, 0, Math.PI / 2), k.at(k.ring(0.36, 0.1, C.magenta, A), -0.6, 1.3, -0.25, 0, Math.PI / 2),
    )
    for (const z of [-0.45, 0.45]) {
      g.add(k.at(k.box(0.5, 0.14, 0.6, C.blue, A), 0, 0.26, z))
      for (const x of [-0.2, 0.2]) g.add(k.at(k.ball(0.13, '#ffd21f', A), x, 0.13, z))
    }
    return { object: g, face, slot: at(0, 1.35, -0.25, 0.3, 0.2) }
  },
  duck(k) {
    const d = duck(k, '#f0b01f', false)
    d.object.scale.setScalar(1.35)
    const crown = k.at(k.cutout([[-0.24, 0], [-0.28, 0.32], [-0.12, 0.16], [0, 0.38], [0.12, 0.16], [0.28, 0.32], [0.24, 0]], 0.1, C.magenta, A), 0, 1.78, 0.38)
    return { object: k.group(d.object, crown), face: d.face, slot: at(0, 1.02, 0.3, 0.3) }
  },
}

function start(a: Activity) {
  const { kit, audio, input, player } = a, w = a.surface, R = w.radius
  player.teleport(AT[0], AT[1], 0)
  player.enabled = false
  const home = w.point(AT[0], AT[1]), up = home.clone().normalize()
  const north = new Vector3(0, 1, 0).addScaledVector(up, -up.y).normalize(), east = new Vector3().crossVectors(north, up)
  /** Ground position `dist` away from her in a compass direction. */
  const spot = (heading: number, dist: number, out = new Vector3()) => {
    const c = Math.cos(dist / R), s = Math.sin(dist / R) * R
    return out.copy(home).multiplyScalar(c).addScaledVector(north, Math.cos(heading * DEG) * s).addScaledVector(east, Math.sin(heading * DEG) * s)
  }

  // a chalk circle to stand in
  const mark = kit.at(kit.ring(1.05, 0.09, C.white, A), 0, 0.03, 0, Math.PI / 2)
  const circle = kit.group(mark)
  a.root.add(circle)
  w.place(circle, AT[0], AT[1])

  interface Target extends Neighbour { heading: number; dist: number; ringed: boolean; busy: boolean; joy: number; hop: number; size: number; mover?: 'slide' | 'hop'; hopT: number; from: number }
  const targets: Target[] = []
  const add = (kind: string, heading: number, dist: number, mover?: Target['mover']) => {
    const n = make[kind](kit)
    n.object.add(n.slot)
    a.root.add(n.object)
    targets.push({ ...n, heading, dist, ringed: false, busy: false, joy: 0, hop: 0, size: 0, mover, hopT: 3.4, from: heading })
    a.puff(spot(heading, dist).addScaledVector(up, 0.6), '#ffffff', 12, 0.4)
  }
  add('boot', -64, 5.6)
  add('teapot', -22, 4.7)
  add('snowman', 20, 6.4)
  add('cactus', 60, 5)

  // aiming aids: a dotted line and a landing ring
  const DOTS = 7
  const dots = kit.many(new CylinderGeometry(0.17, 0.17, 0.05, 12), DOTS, C.magenta, () => {}, A)
  const land = kit.group(kit.at(kit.ring(0.85, 0.14, C.magenta, A), 0, 0.08, 0, Math.PI / 2), kit.at(kit.cyl(0.18, 0.18, 0.08, C.magenta, A), 0, 0.02, 0))
  const paint = land.children.map((m) => (m as unknown as { material: CrayonMaterial }).material)
  // a green arrow bounces over whoever would catch the hoop right now
  const arrow = kit.group(kit.cutout([[-0.2, 0.75], [0.2, 0.75], [0.2, 0.1], [0.5, 0.1], [0, -0.55], [-0.5, 0.1], [-0.2, 0.1]], 0.18, '#5fbf3a', { ...A, glow: '#ffffff' }))
  a.root.add(dots, land, arrow)
  const dummy = new Object3D(), p = new Vector3(), q = new Vector3(), side = new Vector3(), turn = new Quaternion(), Y = new Vector3(0, 1, 0)

  interface Fly { o: Group; t: number; heading: number; dist: number; target?: Target; state: 'fly' | 'miss' }
  const flying: Fly[] = []
  let heading = -22, rate = 0, charge = -1, wait = 0.5, thrown = 0, ringed = 0, goodAim = false, stopHula: (() => void) | undefined
  const inHands = () => {
    if (player.pose !== 'dance') player.carry(kit.group(kit.at(hoop(kit, HOOPS[thrown % HOOPS.length]), 0, 0.12, 0)))
  }
  inHands()
  const score = () => a.score(`${ringed} / 6`)
  score()
  a.hint({ en: 'Hold the button. Let go when the circle turns green!', bg: 'Задръж бутона и пусни, когато кръгчето стане зелено!' })
  a.after(9, () => a.hint())
  a.countdown(TIME, () => a.finish(ringed >= 3 ? 2 : 1))

  const near = (h: number, d: number) => {
    let best: Target | undefined, bd = HIT
    spot(h, d, p)
    for (const t of targets) {
      if (t.ringed || t.busy) continue
      const e = spot(t.heading, t.dist, q).distanceTo(p)
      if (e < bd) {
        bd = e
        best = t
      }
    }
    return best
  }
  const caught = (t: Target, f: Fly) => {
    t.ringed = true
    t.joy = 1.6
    t.face.setMood('joy')
    t.slot.add(f.o)
    f.o.quaternion.identity()
    f.o.position.set(0, 0.9, 0)
    void a.tween(0.7, (k) => {
      f.o.position.y = 0.9 * (1 - k)
      f.o.rotation.y = k * 12
      f.o.rotation.z = Math.sin(k * 22) * 0.25 * (1 - k)
    })
    ringed++
    score()
    audio.play('star', 0.9 + ringed * 0.07)
    a.confetti(t.slot.getWorldPosition(new Vector3()), undefined, 30, 0.8)
    if (ringed === 4) a.after(0.5, () => {
      audio.play('sparkle')
      a.toast({ en: 'Two more guests, and they wriggle!', bg: 'Още двама гости, и то шавливи!' })
      add('snail', 0, 7.2, 'slide')
      add('duck', -46, 5.8, 'hop')
    })
    if (ringed === 6) {
      a.countdown(undefined)
      a.after(0.8, () => a.finish(3))
    }
  }

  const camPos = new Vector3(), camAim = new Vector3()
  let camHeading = heading
  a.onUpdate((dt) => {
    const playing = !a.finished && ringed < 6
    // aim
    const ax = playing ? input.axis.x : 0
    rate = ax ? Math.min(105, Math.max(34, rate) + dt * 150) : 0
    heading = clamp(heading + ax * rate * dt, -100, 100)
    // straight ahead of her
    spot(heading, 1, player.forward).sub(home).addScaledVector(up, -player.forward.dot(up)).normalize()
    player.look.copy(player.forward)

    // charge and throw
    wait -= dt
    if (playing && wait <= 0 && charge < 0 && (input.held('go') || input.pointer.down)) {
      stopHula?.()
      charge = 0
    }
    const power = charge < 0 ? 0 : 0.5 - 0.5 * Math.cos((charge / CYCLE) * Math.PI * 2)
    const dist = NEAR + REACH * power
    land.visible = charge >= 0
    const mate = charge >= 0 ? near(heading, dist) : undefined
    if (!!mate !== goodAim) {
      goodAim = !!mate
      for (const m of paint) m.setColor(goodAim ? '#5fbf3a' : C.magenta)
      if (goodAim) audio.play('tick', 1.3)
    }
    if (charge >= 0) {
      w.stand(land, spot(heading, dist, p), { h: 0.02 })
      land.scale.setScalar(goodAim ? 1.25 + Math.sin(a.time * 20) * 0.1 : 1)
      const held = player.girl.hands.children[0]
      if (held) held.rotation.y += dt * (3 + power * 16)
      if (!(input.held('go') || input.pointer.down) || !playing) {
        player.carry()
        const color = HOOPS[thrown++ % HOOPS.length]
        if (charge < 0.17) {
          // a quick tap: the hoop falls right over her own head
          stopHula = hula(a, player, color, 1.5)
          audio.play('giggle')
          a.toast({ en: 'Very fashionable!', bg: 'Много ти отива!' })
          wait = 0.9
        } else if (playing) {
          const o = hoop(kit, color)
          a.root.add(o)
          if (mate) mate.busy = true
          flying.push({ o, t: 0, heading, dist, target: mate, state: 'fly' })
          audio.play('whoosh', 1.2)
          wait = 0.45
        }
        charge = -1
      } else charge += dt
    }
    if (playing && wait <= 0 && charge < 0 && !player.girl.hands.children.length) inHands()

    arrow.visible = !!mate
    if (mate) w.stand(arrow, spot(mate.heading, mate.dist, p), { h: 3.3 + Math.abs(Math.sin(a.time * 9)) * 0.5, face: home })

    for (let i = 0; i < DOTS; i++) {
      const k = charge >= 0 ? 1.5 + ((dist - 2.2) * i) / (DOTS - 1) : 1.5 + i * 0.6
      w.stand(dummy, spot(heading, k, p), { h: 0.05 })
      dummy.removeFromParent()
      dummy.scale.setScalar(charge >= 0 ? 1 : 1 - i * 0.1)
      dummy.updateMatrix()
      dots.setMatrixAt(i, dummy.matrix)
    }
    dots.instanceMatrix.needsUpdate = true
    dots.visible = playing

    for (const f of [...flying]) {
      f.t += dt
      if (f.state === 'fly') {
        const k = Math.min(1, f.t / 0.7), tg = f.target, h1 = tg ? tg.slot.position.y + 0.8 : 0.12
        const hd = tg ? f.heading + (tg.heading - f.heading) * k : f.heading, ds = tg ? f.dist + (tg.dist - f.dist) * k : f.dist
        w.stand(f.o, spot(hd, 0.5 + (ds - 0.5) * k, p), { h: 2.2 + (h1 - 2.2) * k + Math.sin(k * Math.PI) * 2.1 })
        f.o.rotateY(f.t * 14)
        if (k < 1) continue
        if (tg) {
          flying.splice(flying.indexOf(f), 1)
          caught(tg, f)
        } else {
          f.state = 'miss'
          f.t = 0
          audio.play('boing')
          a.after(0.35, () => audio.play('squish'))
          a.puff(f.o.position, '#ffffff', 9, 0.32)
        }
      } else {
        // wobbles like a dropped coin, then flops
        const wob = Math.max(0, 1 - f.t / 1.1)
        spot(f.heading, f.dist + (1 - wob) * 0.5, p)
        w.stand(f.o, p, { h: 0.1 + wob * 0.55 })
        side.set(1, 0, 0).applyAxisAngle(Y, f.t * 16)
        f.o.quaternion.multiply(turn.setFromAxisAngle(side, wob * 0.85))
        if (f.t > 2.2) f.o.scale.setScalar(Math.max(0.01, 1 - (f.t - 2.2) * 3))
        if (f.t > 2.5) {
          f.o.visible = false
          f.o.removeFromParent()
          flying.splice(flying.indexOf(f), 1)
        }
      }
    }

    for (const t of targets) {
      t.size = Math.min(1, t.size + dt * 2.4)
      t.joy = Math.max(0, t.joy - dt)
      let hop = 0
      if (t.mover && !t.busy && !t.ringed) {
        if (t.mover === 'slide') t.heading = Math.sin(a.time * 0.62) * 24
        else {
          t.hopT -= dt
          if (t.hopT < 0.6) {
            // one big hop to the next place
            const to = t.from < 0 ? 44 : -46, k = 1 - Math.max(0, t.hopT) / 0.6
            t.heading = t.from + (to - t.from) * k
            hop = Math.sin(k * Math.PI) * 2.6
            if (t.hopT <= 0) {
              t.from = to
              t.hopT = 4
              audio.play('quack', 1.2)
            }
          }
        }
      }
      const excited = t === mate ? Math.abs(Math.sin(a.time * 14)) * 0.18 : 0
      w.stand(t.object, spot(t.heading, t.dist, p), { h: hop + excited + Math.abs(Math.sin(t.joy * 9)) * 0.7 * Math.min(1, t.joy), face: home })
      if (t.joy) t.object.rotateY(Math.sin(t.joy * 14) * 0.5)
      if (t.mover === 'slide' && !t.ringed) t.object.rotateY(Math.cos(a.time * 0.62) * 0.7)
      const b = t.size, pop = 1 + 2.7 * (b - 1) ** 3 + 1.7 * (b - 1) ** 2
      t.object.scale.setScalar(Math.max(0.01, pop))
      t.face.update(dt)
    }

    // higher camera, right behind her aim
    camHeading += (heading - camHeading) * damp(6, dt)
    spot(camHeading + 180, 1, q).sub(home).addScaledVector(up, -q.dot(up)).normalize()
    camAim.copy(home).addScaledVector(q, -3.6).addScaledVector(up, 0.2)
    // an upright phone is narrow: step back so the neighbours stay in view
    const back = clamp(0.8 / a.camera.aspect, 1, 1.7)
    camPos.copy(camAim).addScaledVector(q, 10.2 * back).addScaledVector(up, 10.4 * back)
    a.camera.position.copy(camPos)
    a.camera.up.copy(up)
    a.camera.lookAt(camAim)
  })
  return { update() {}, dispose: () => stopHula?.() }
}

export const hoopla: ActivityDef = {
  id: 'hoopla',
  kind: 'surface',
  at: AT,
  title: { en: 'Hoop-la!', bg: 'Хоп, обръч!' },
  how: { en: 'Turn, hold the button, then let go! Throw a hoop on all six of Saturn’s neighbours.', bg: 'Завърти се, задръж бутона и после пусни! Метни по един обръч на шестимата съседи на Сатурн.' },
  prompt: { en: 'Throw hoops', bg: 'Мятай обръчи' },
  controls: ['move', 'go'],
  praise: [
    { en: 'The neighbours feel a bit fancier.', bg: 'Съседите вече са малко по-нагиздени.' },
    { en: 'Super throw! The teapot is delighted.', bg: 'Страхотно мятане! Чайникът е във възторг.' },
    { en: 'Hoop Queen! Even the golden duck got one.', bg: 'Кралица на обръчите! Дори златният паток си има обръч.' },
  ],
  start,
}
