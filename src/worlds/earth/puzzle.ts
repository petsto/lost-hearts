import { type Group, type Object3D, type PerspectiveCamera, Vector3 } from 'three'
import { makeHeartling } from '../../art/face'
import { clamp, damp, DEG, ease } from '../../core/math'
import type { Activity, ActivityDef } from '../../game/api'
import { C, sock } from './models'
import { T } from './text'

type P2 = [number, number]
type Id = 'bow' | 'right' | 'left' | 'tummy' | 'bottom' | 'sock'
/** The continents exactly as drawn, on a disc of radius 3.6. */
const SHAPES: Record<Exclude<Id, 'sock'>, P2[]> = {
  bow: [[-1.6, 3.15], [-1, 2.88], [-0.2, 3.2], [0.3, 3.3], [0.58, 3.12], [0.45, 2.7], [-0.13, 2.16], [-0.7, 2.1], [-1.75, 2.5]],
  right: [[1.46, 3.2], [2.3, 2.7], [3.0, 1.78], [3.38, 0.74], [2.5, 0.61], [2.3, 1.74], [1.3, 1.87], [1.26, 2.62]],
  left: [[-3.34, 1.2], [-1.88, 1.16], [-2.55, 0.36], [-1.26, 0.32], [-1.88, -0.73], [-2.5, -1.4], [-3.2, -0.85], [-3.43, -0.06]],
  tummy: [[-1.88, -0.98], [0.13, -0.69], [0.33, 0.19], [0.88, 0.69], [2.13, 0.4], [1.55, -0.56], [1.5, -1.31], [1.88, -1.73], [0.71, -2.03], [0.63, -2.49], [-2.05, -2.5]],
  bottom: [[-2.05, -2.57], [0.63, -2.57], [0.71, -2.11], [2.78, -1.7], [2.2, -2.7], [1, -3.35], [-0.4, -3.48], [-1.5, -3.1]],
}
/** Where loose pieces float: [landscape, portrait]. */
const SLOTS: Record<Id, [P2, P2]> = {
  bow: [[5.2, 3], [2.8, 4.2]], left: [[7.2, 0.9], [0.4, 5.1]], tummy: [[6.3, -2.7], [-1.9, -5.9]], right: [[-6, 1.5], [-2.7, 5]], bottom: [[-6.1, -2.7], [1.5, -7.3]], sock: [[-5.8, -2.8], [-2.6, -5.8]],
}
const SLOTS2: Partial<typeof SLOTS> = { bow: [[6, -2.1], [2.2, -6.2]], left: [[6, 1.7], [2.4, 5]], right: [[-6.1, 1.5], [-2.4, 5]] }
const SNAP = 1.15, DISC = 3.6, TOTAL = 8, TIME = 65, FAST = 40

interface Piece {
  id: Id
  o: Group
  /** Its place on the globe. */
  home: Vector3
  slot: Vector3
  mode: 'float' | 'held' | 'fly' | 'placed' | 'gone'
  t: number
}

export const puzzle: ActivityDef = {
  id: 'puzzle', kind: 'stage', at: [5, -68], title: T.puzzleTitle, how: T.puzzleHow, controls: ['pointer'], praise: T.puzzlePraise,
  start(a: Activity) {
    const { kit, input } = a
    a.sky('#fdf9f0', '#a9d3ef', 0.4)
    const globe = kit.group()
    globe.position.y = -0.5
    a.root.add(globe)
    globe.add(kit.at(kit.cyl(DISC, DISC, 0.4, C.sea, { sides: 64, angle: 0.5 }), 0, 0, -0.4, Math.PI / 2))
    // Earth's brave plaster and the brown rim, as in the drawing.
    const brown = (pts: P2[]) => kit.at(kit.cutout(pts, 0.06, C.brown, { bevel: 0 }), 0, 0, 0.02)
    globe.add(
      brown([[-1.6, 3.1], [-2.5, 2.5], [-3.25, 1.45], [-2.85, 1.8], [-2.5, 2.3], [-1.9, 2.6]]),
      brown([[-2.1, 2.03], [-1.76, 2.4], [-0.99, 1.77], [-1.16, 1.55], [-1.68, 1.65]]),
      brown([[-1.05, 2.02], [-0.25, 2.05], [-0.25, 1.72], [-0.95, 1.6]]),
    )
    const face = kit.face(2.9, 'sad', { lashes: true, cheeks: C.cheek })
    face.position.set(-0.15, 1.12, 0.42)
    globe.add(face)

    // The smiling Sun peeks in from the corner of the page.
    const sun = kit.group(kit.ball(4, C.sun, { press: -0.1 }), kit.halo(17, '#ffdf4d'))
    const sunFace = kit.face(3.6, 'happy', {}, 4.08)
    sunFace.rotation.set(0.5, 0.5, 0, 'YXZ')
    sun.add(sunFace)
    a.root.add(sun)

    const cam = a.camera as PerspectiveCamera, tan = Math.tan(25 * DEG)
    let tall = false, hw = 9, hh = 5, y = 0
    const frame = () => {
      tall = cam.aspect < 1
      hh = tall ? Math.max(9.7, 4.25 / cam.aspect) : Math.max(5.1, 9.3 / cam.aspect)
      hw = hh * cam.aspect
      y = tall ? 1 : 0.45
      const z = hh / tan
      cam.position.set(0, y, z)
      cam.lookAt(0, y, 0)
      const k = (z + 5) / z
      sun.position.set(-hw * k + 1.4, y + hh * k - 1.1, -5)
      sun.scale.setScalar(tall ? 0.8 : 1)
    }
    frame()

    const pieces: Piece[] = [], spots: Object3D[] = []
    const slotOf = (id: Id, table: Partial<typeof SLOTS> = SLOTS) => {
      const [x, y] = (table[id] ?? SLOTS[id])[tall ? 1 : 0]
      return new Vector3(x, y, 0.5)
    }
    for (const id of ['bow', 'right', 'left', 'tummy', 'bottom'] as const) {
      const pts = SHAPES[id], xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2
      const spot = kit.at(kit.cutout(pts, 0.04, '#cfeafa', { bevel: 0, press: 0.1 }), 0, 0, 0.04)
      globe.add(spot)
      spots.push(spot)
      const o = kit.group(kit.cutout(pts.map(([x, y]): P2 => [x - cx, y - cy]), 0.2, C.green, { bevel: 0.03, angle: 1.35 }))
      if (id === 'tummy') {
        const h = makeHeartling(1.35, null, 0, !a.surface.isRestored())
        h.position.set(0.1, -0.35, 0.16)
        o.add(h)
      }
      const slot = slotOf(id)
      o.position.copy(slot)
      a.root.add(o)
      o.userData = { id, home: [cx, cy] }
      pieces.push({ id, o, home: new Vector3(cx, cy, 0.18), slot, mode: 'float', t: a.rng() * 9 })
    }

    // Keyboard helper: a crayon that points and grabs.
    const pen = kit.group(kit.at(kit.cone(0.17, 0.36, C.magenta), 0, -0.36, 0, 0, 0, 0), kit.at(kit.cyl(0.24, 0.24, 1.3, C.magenta), 0, -1.68, 0), kit.at(kit.cyl(0.255, 0.255, 0.8, C.white), 0, -1.45, 0))
    pen.rotation.z = 0.6
    pen.visible = input.device === 'pad'
    pen.position.set(0, -0.6, 1.6)
    a.root.add(pen)

    let placed = 0, wrong = 0, round = 1, rock = 0, moodLeft = 0, held: Piece | undefined, byKeys = false
    let holding = 0
    const grab = new Vector3(), from = new Vector3(), v = new Vector3(), spotAt = new Vector3()
    const show = () => a.score(`${placed}\u00a0/\u00a0${TOTAL}`)
    const mood = (m: Parameters<typeof face.setMood>[0], s = 1.1) => {
      face.setMood(m)
      moodLeft = s
    }
    show()
    a.hint(T.puzzleHint)
    a.countdown(TIME, () => {
      if (held) drop()
      a.finish(placed >= 6 ? 2 : 1)
    })

    const fly = (p: Piece, to: Vector3, sec: number, then: Piece['mode'] = 'float') => {
      p.mode = 'fly'
      const from = p.o.position.clone(), turn = p.o.rotation.z
      void a.tween(sec, (k) => {
        p.o.position.lerpVectors(from, to, k)
        p.o.position.z += Math.sin(k * Math.PI) * 0.5
        p.o.rotation.z = turn * (1 - k)
        if (k >= 1) p.mode = then
      }, ease.out)
    }
    const take = (p: Piece | undefined, at: Vector3, keys: boolean) => {
      if (!p) return
      held = p
      byKeys = keys
      p.mode = 'held'
      grab.subVectors(p.o.position, at).setZ(0)
      a.audio.play('click', 1.3)
    }
    const drop = () => {
      const p = held
      if (!p) return
      held = undefined
      globe.updateMatrixWorld()
      const at = globe.worldToLocal(v.copy(p.o.position)).setZ(0), onEarth = at.length() < DISC - 0.2
      if (p.id === 'sock') {
        if (onEarth) return fling(p)
      } else if (at.distanceTo(spotAt.copy(p.home).setZ(0)) < SNAP) return snap(p)
      else if (onEarth) {
        wrong++
        mood('silly')
        a.audio.play('giggle')
        a.puff(p.o.position, '#ffffff', 10)
        fly(p, p.slot, 0.5)
        return
      }
      // Let go in open space: it simply floats there.
      p.slot.set(clamp(p.o.position.x, -hw + 0.9, hw - 0.9), clamp(p.o.position.y, y - hh + 1, y + hh - (tall ? 4 : 1.9)), 0.5)
      p.mode = 'float'
    }
    const snap = (p: Piece) => {
      globe.attach(p.o)
      fly(p, p.home, 0.18, 'placed')
      placed++
      show()
      a.audio.play('pop', 0.9 + placed * 0.09)
      a.puff(p.o.getWorldPosition(v).setZ(0.8), C.green, 14)
      mood('joy')
      if (round === 1 && spots[pieces.indexOf(p)]) spots[pieces.indexOf(p)].visible = false
      if (placed === 5) a.after(0.8, sneeze)
      if (placed === TOTAL) {
        mood('joy', 99)
        a.hint()
        a.audio.play('sparkle')
        a.confetti(new Vector3(0, 1, 1.5), undefined, 60)
        const s = pieces.find((x) => x.id === 'sock')
        if (s && s.mode === 'float') fling(s, false)
        a.finish(a.time < FAST && wrong <= 2 ? 3 : 2)
      }
    }
    const sneeze = () => {
      if (a.finished) return
      round = 2
      a.hint(T.sneeze)
      mood('wow', 0.55)
      a.audio.play('sneeze')
      a.after(0.55, () => {
        if (a.finished) return
        mood('silly', 1.4)
        a.shake(0.8)
        a.confetti(new Vector3(0, 0.8, 1), ['#ffffff', C.pale, C.green], 30, 0.8)
        for (const s of spots) s.visible = false
        for (const p of pieces) {
          if (!SLOTS2[p.id]) continue
          a.root.attach(p.o)
          p.slot.copy(slotOf(p.id, SLOTS2))
          p.o.rotation.z += 6.283
          fly(p, p.slot, 0.8)
        }
        rock = 0.001
      })
      a.after(3, () => {
        if (!a.finished) a.hint(T.puzzleHint2)
      })
      a.after(1.8, () => {
        if (a.finished) return
        const o = sock(C.green, 1.25), slot = slotOf('sock')
        o.position.set(slot.x, -hh - 2, 0.5)
        o.userData = { id: 'sock' }
        a.root.add(o)
        const p: Piece = { id: 'sock', o, home: new Vector3(99, 0, 0), slot, mode: 'fly', t: 0 }
        pieces.push(p)
        fly(p, slot, 1.4)
      })
    }
    const fling = (p: Piece, joke = true) => {
      p.mode = 'gone'
      if (joke) {
        mood('silly', 2.2)
        a.audio.play('oops')
        a.toast(T.sock)
        a.puff(p.o.position, '#cfe88f', 16)
      }
      const from = p.o.position.clone(), to = new Vector3(from.x < 0 ? -hw - 3 : hw + 3, hh + 2, 2)
      void a.tween(1.1, (k) => {
        p.o.position.lerpVectors(from, to, k)
        p.o.rotation.z = k * 14
      }, ease.in).then(() => (p.o.visible = false))
    }
    const nearest = (at: Vector3, reach: number) => {
      let best: Piece | undefined, bd = reach
      for (const p of pieces) {
        if (p.mode !== 'float') continue
        const d = Math.hypot(p.o.position.x - at.x, p.o.position.y - at.y)
        if (d < bd) {
          bd = d
          best = p
        }
      }
      return best
    }

    a.onUpdate((dt) => {
      frame()
      if (rock) {
        rock += dt
        const want = a.finished ? Math.sin(a.time * 9) * 5 : Math.sin(rock * 1.15) * 8 * clamp(rock / 2)
        globe.rotation.z += (want * DEG - globe.rotation.z) * damp(6, dt)
      }
      globe.position.y = -0.5 + (a.finished ? Math.abs(Math.sin(a.time * 6)) * 0.35 : 0)
      if (moodLeft > 0 && (moodLeft -= dt) <= 0) face.setMood(placed >= 3 || round === 2 ? 'happy' : 'sad')
      sun.children[0].rotation.z = Math.sin(a.time * 0.5) * 0.05
      for (const p of pieces) {
        p.t += dt
        if (p.mode !== 'float') continue
        p.o.position.set(p.slot.x + Math.sin(p.t * 0.9) * 0.1, p.slot.y + Math.sin(p.t * 1.7) * 0.16, p.slot.z)
        p.o.rotation.z = Math.sin(p.t * 1.1) * 0.06
      }
    })
    return {
      update(dt) {
        const ptr = input.pointer, ax = input.axis
        if (ptr.pressed) {
          pen.visible = false
          if (held) drop()
          const at = a.pointerAt({ z: 0.5 }), free = pieces.filter((p) => p.mode === 'float'), hit = a.pick(free.map((p) => p.o))
          take(free.find((p) => p.o === hit) ?? nearest(at, 1.4), at, false)
        }
        if (ax.lengthSq() > 0.01) {
          if (held && !byKeys) drop()
          pen.visible = true
          pen.position.x = clamp(pen.position.x + ax.x * 9 * dt, -hw + 0.4, hw - 0.4)
          pen.position.y = clamp(pen.position.y + ax.y * 9 * dt, y - hh + 0.8, y + hh - 1)
        }
        if (input.pressed('go')) {
          if (held) drop()
          else {
            pen.visible = true
            take(nearest(pen.position, 2.2), pen.position, true)
            from.copy(pen.position)
          }
        }
        // Press, carry, press works; so does keeping the button down while carrying.
        if (input.held('go')) holding += dt
        else {
          if (held && byKeys && holding > 0.35 && from.distanceTo(pen.position) > 1.5) drop()
          holding = 0
        }
        if (!held) return
        v.copy(byKeys ? pen.position : a.pointerAt({ z: 0.5 })).add(grab)
        held.o.position.lerp(v.setZ(1), damp(24, dt))
        held.o.rotation.z *= 1 - damp(12, dt)
        if (!byKeys && (ptr.released || !ptr.down)) {
          held.o.position.copy(v)
          drop()
        }
      },
    }
  },
}
