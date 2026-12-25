import { Group, Quaternion, Vector3 } from 'three'
import type { Activity } from '../../game/api'
import { clamp, damp, ease, lerp } from '../../core/math'
import { C, igloo, penguin } from './parts'

type P = [x: number, z: number]
/** Walls are [x0, z0, x1, z1] lines on a tray that runs from -5 to 5. */
const BOARDS: { start: P; goal: P; walls: [number, number, number, number][]; holes: P[] }[] = [
  { start: [-3.5, 3.5], goal: [3.5, -3.5], walls: [[-5, 0, 1.5, 0]], holes: [] },
  { start: [-3.5, -3.5], goal: [3.5, 3.4], walls: [[-1.5, -5, -1.5, 2], [1.5, -2, 1.5, 5]], holes: [[0, -3.5], [0, 3.5]] },
  { start: [0, 4], goal: [0, -3.7], walls: [[-5, 1.5, 2, 1.5], [-2, -1.5, 5, -1.5]], holes: [[3.8, 0], [-3.8, -3], [0, 0.6]] },
]
const R = 0.45, HALF = 5, WALL = 0.18, HOLE = 0.62, SECONDS = 70

export function tilt(a: Activity) {
  const { kit } = a, wide = Math.max(1, 0.95 / a.camera.aspect)
  a.camera.position.set(0, 13.2 * wide, 8.6 * wide)
  a.camera.lookAt(0, -0.3, 0.2)

  // --- the scene ---
  const under = kit.ball(2.2, C.pale, { press: -0.1 })
  a.root.add(kit.at(kit.ball(40, C.base), 0, -43.2, 0), under)
  a.root.add(kit.many(kit.ball(1, C.snow, { lumpy: 0.3 }).geometry, 22, C.snow, (i, o) => {
    const t = i * 2.4, d = 9 + ((i * 7) % 5) * 1.5
    o.position.set(Math.cos(t) * d * 1.2, -3.9 - d * 0.05, Math.sin(t) * d - 1)
    o.scale.set(1.3, 0.8, 1).multiplyScalar(0.6 + (i % 4) * 0.35)
  }))
  const block = (x: number) => kit.at(kit.box(2.1, 3, 2.1, C.pale, { lumpy: 0.08 }), x, -2.1, 0.8)
  a.root.add(block(-7.6), block(7.6))
  const girl = a.girl(), coach = penguin(kit)
  girl.position.set(-7.6, -0.6, 0.8)
  girl.rotation.y = 0.9
  girl.scale.setScalar(1.35)
  coach.o.position.set(7.6, -0.6, 0.8)
  coach.o.rotation.y = -0.9
  coach.o.scale.setScalar(1.35)
  a.root.add(coach.o)

  const tray = new Group(), ball = new Group()
  tray.name = 'tray'
  ball.name = 'ball'
  a.root.add(tray)
  tray.add(kit.at(kit.box(10.4, 0.4, 10.4, C.wood, { scale: 0.1 }), 0, -0.2, 0))
  for (const s of [-1, 1]) tray.add(kit.at(kit.box(10.9, 0.95, 0.42, C.brown), 0, 0.05, s * 5.24), kit.at(kit.box(0.42, 0.95, 10.4, C.brown), s * 5.24, 0.05, 0))
  const face = kit.face(0.74, 'happy', { eyes: 'dot', cheeks: '#f59ab0' }, R * 1.02)
  face.rotation.x = -1.1
  ball.add(kit.ball(R, C.snow, { lumpy: 0.05 }), face)
  tray.add(ball)
  const home = igloo(kit)
  tray.add(home.o)
  const boards = BOARDS.map((b, i) => {
    const g = new Group()
    g.name = `board${i}`
    for (const [x0, z0, x1, z1] of b.walls) g.add(kit.at(kit.box(x1 - x0 + WALL * 2, 0.8, z1 - z0 + WALL * 2, C.lilac), (x0 + x1) / 2, 0.4, (z0 + z1) / 2))
    for (const [x, z] of b.holes) {
      // hungry holes: two eyes above a big round mouth
      g.add(kit.at(kit.cyl(HOLE, HOLE, 0.03, C.coal, { press: 0.35 }), x, 0, z), kit.at(kit.ball(0.3, '#e9577f'), x, -0.18, z + 0.22))
      const eyes = kit.sticker(1.3, 0.5, (c, W, H) => {
        c.fillStyle = C.coal
        for (const s of [-1, 1]) {
          c.beginPath()
          c.ellipse(W / 2 + s * W * 0.2, H / 2, 9, 17, 0, 0, 7)
          c.fill()
        }
      })
      g.add(kit.at(eyes, x, 0.03, z - 0.95, -Math.PI / 2))
    }
    g.visible = false
    tray.add(g)
    return g
  })

  // --- the rules, in flat tray coordinates ---
  let n = 0, done = 0, mode: 'wait' | 'play' = 'wait', hopped = false, hopping = false, quiet = 0
  let x = 0, z = 0, vx = 0, vz = 0, tx = 0, tz = 0
  const goal = { x: 0, z: 0 }, spot = new Vector3(), axis = new Vector3(), turn = new Quaternion()
  const at = () => ball.getWorldPosition(spot)
  const stars = () => (done >= 3 ? 3 : done === 2 ? 2 : 1) as 1 | 2 | 3
  const cheer = () => {
    girl.pose = 'cheer'
    coach.lie(0)
    a.after(1.3, () => {
      girl.pose = 'auto'
      coach.lie(1)
    })
  }
  const setup = () => {
    const b = BOARDS[n]
    boards.forEach((g, i) => (g.visible = i === n))
    ;[x, z] = b.start
    ;[goal.x, goal.z] = b.goal
    vx = vz = 0
    ball.position.set(x, R, z)
    ball.quaternion.identity()
    ball.scale.setScalar(1)
    face.setMood('happy')
    home.face.setMood('happy')
    home.o.position.set(goal.x, 0, goal.z)
    mode = 'wait'
    a.audio.play('whoosh')
    void a.tween(0.55, (k) => (tray.position.y = lerp(-5, 0, k)), ease.back).then(() => (mode = 'play'))
  }
  const swallow = (hx: number, hz: number) => {
    mode = 'wait'
    const [sx, sz] = BOARDS[n].start
    a.audio.play('splash')
    a.puff(at(), C.snow, 14, 0.4)
    face.setMood('wow')
    girl.pose = 'dance'
    void a.tween(0.3, (k) => {
      ball.position.set(lerp(x, hx, k), R - k * 0.5, lerp(z, hz, k))
      ball.scale.setScalar(1 - k * 0.75)
    }).then(() => {
      a.after(0.35, () => {
        // burp! out it comes again
        a.audio.play('burp')
        face.setMood('dizzy')
        ball.quaternion.identity()
        void a.tween(0.6, (k) => {
          ball.position.set(lerp(hx, sx, k), R + Math.sin(k * Math.PI) * 2.6, lerp(hz, sz, k))
          ball.scale.setScalar(0.25 + 0.75 * k)
        }).then(() => {
          a.audio.play('thud')
          x = sx
          z = sz
          vx = vz = 0
          mode = 'play'
          girl.pose = 'auto'
          a.after(0.8, () => face.setMood('happy'))
        })
      })
    })
  }
  const score = () => {
    mode = 'wait'
    done++
    a.score(`${done} / 3`)
    a.audio.play('sparkle')
    a.audio.play('collect', 1 + done * 0.12)
    home.face.setMood('joy')
    const fx = x, fz = z
    void a.tween(0.35, (k) => {
      ball.position.set(lerp(fx, goal.x, k), R + Math.sin(k * Math.PI) * 0.8, lerp(fz, goal.z, k))
      ball.scale.setScalar(1 - k * 0.9)
    })
    a.confetti(at(), undefined, 40)
    cheer()
    if (done === 3) return a.finish(3)
    a.after(0.8, () => void a.tween(0.45, (k) => (tray.position.y = -6 * k), ease.in).then(() => {
      n++
      setup()
    }))
  }
  const runAway = () => {
    hopped = hopping = true
    a.audio.play('squeak')
    a.hint({ en: 'Hey! Come back, igloo!', bg: 'Ей! Иглу, върни се!' })
    home.feet.forEach((f) => (f.visible = true))
    home.dome.position.y = 0.35
    home.face.setMood('silly')
    void a.tween(1.1, (k) => {
      goal.x = lerp(0, 3.6, k)
      home.o.position.set(goal.x, Math.abs(Math.sin(k * Math.PI * 3)) * 0.7, goal.z)
    }, ease.linear).then(() => {
      hopping = false
      a.audio.play('giggle')
      a.after(2.5, () => a.hint())
    })
  }
  /** Bounce the ball off a surface with normal (nx, nz). */
  const hit = (nx: number, nz: number) => {
    const v = vx * nx + vz * nz
    if (v >= 0) return
    vx -= 1.4 * v * nx
    vz -= 1.4 * v * nz
    if (v < -2 && quiet <= 0) {
      a.audio.play('thud', 1.3)
      quiet = 0.15
    }
  }
  const move = (dt: number) => {
    vx += a.input.axis.x * 9 * dt
    vz -= a.input.axis.y * 9 * dt
    const slow = Math.exp(-0.9 * dt)
    vx *= slow
    vz *= slow
    x += vx * dt
    z += vz * dt
    const lim = HALF - R
    if (Math.abs(x) > lim) {
      hit(-Math.sign(x), 0)
      x = clamp(x, -lim, lim)
    }
    if (Math.abs(z) > lim) {
      hit(0, -Math.sign(z))
      z = clamp(z, -lim, lim)
    }
    for (const [x0, z0, x1, z1] of BOARDS[n].walls) {
      const dx = x - clamp(x, x0 - WALL, x1 + WALL), dz = z - clamp(z, z0 - WALL, z1 + WALL), d = Math.hypot(dx, dz)
      if (d >= R || d < 1e-5) continue
      x += (dx / d) * (R - d)
      z += (dz / d) * (R - d)
      hit(dx / d, dz / d)
    }
  }

  a.score('0 / 3')
  a.countdown(SECONDS, () => a.finish(stars()))
  setup()
  return {
    update(dt: number) {
      quiet -= dt
      const k = damp(8, dt), on = mode === 'play'
      tx = lerp(tx, on ? a.input.axis.x * 0.22 : 0, k)
      tz = lerp(tz, on ? a.input.axis.y * 0.22 : 0, k)
      tray.rotation.set(-tz, 0, -tx)
      under.position.y = tray.position.y - 2.95
      face.update(dt)
      home.face.update(dt)
      coach.face.update(dt)
      if (!on) return
      const ox = x, oz = z
      for (let i = 0; i < 3; i++) move(dt / 3)
      ball.position.set(x, R, z)
      axis.set(z - oz, 0, ox - x)
      const len = axis.length()
      if (len > 1e-5) ball.quaternion.premultiply(turn.setFromAxisAngle(axis.divideScalar(len), len / R))
      const near = Math.hypot(x - goal.x, z - goal.z)
      if (n === 2 && !hopped && near < 1.9) runAway()
      else if (!hopping && near < 1.15) return score()
      for (const [hx, hz] of BOARDS[n].holes) if (Math.hypot(x - hx, z - hz) < HOLE * 0.88) return swallow(hx, hz)
    },
  }
}
