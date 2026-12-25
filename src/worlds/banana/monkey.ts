import { type Object3D, Vector3 } from 'three'
import type { ActivityDef, Surface } from '../../game/api'
import { lerp } from '../../core/math'
import { Kiko, MAGENTA, peel, slip, YELLOW } from './props'

type Spot = [lat: number, lon: number]
/** Kiko runs between these. Scenery stays away from the lines between them. */
export const SPOTS: Spot[] = [[-45, -60], [-20, -110], [10, -65], [35, -120], [48, -30], [25, 30], [0, 85], [-30, 70], [-55, 10], [-20, -25]]
/** Things he must not run through: the car, Inspector Worm and one palm. Last number = distance to keep. */
const BLOCKS: [lat: number, lon: number, gap: number][] = [[-22, 27, 2.3], [15, 58, 1.2], [-8, 150, 0.8]]
const START: Spot = [-52, -62], FIRST: Spot = [-26, -66]
const ROUNDS = 3, SPEED = [4.8, 5.5, 6.2], DROP = [2.6, 2.1, 1.8], PEELS = 8

/** The Kiko who sits around on the planet; he is away while the game runs. */
export const home: { bobo?: Object3D } = {}

const T = {
  slip: { en: 'Wheee-oops!', bg: 'Ууууу-пс!' },
  catch: { en: 'Gotcha!', bg: 'Пипнах те!' },
  pants: { en: 'The pants are saved!', bg: 'Гащите са спасени!' },
}

export const monkey: ActivityDef = {
  id: 'monkey',
  kind: 'surface',
  at: [-45, -60],
  title: { en: 'Stop That Monkey!', bg: 'Дръж маймуната!' },
  how: { en: 'Catch Kiko 3 times. Jump over the slippery peels!', bg: 'Хвани Кико 3 пъти. Прескачай хлъзгавите кори!' },
  controls: ['move', 'jump'],
  praise: [
    { en: 'Kiko can’t stop giggling. What a chase!', bg: 'Кико още се киска. Каква гонитба!' },
    { en: 'Kiko is huffing and puffing. Nice!', bg: 'Кико вече пухти. Браво!' },
    { en: 'Faster than a monkey! My pants are saved!', bg: 'По-бърза от маймуна! Гащите ми са спасени!' },
  ],
  start(a) {
    const w: Surface = a.surface, { kit, player } = a, { shape } = w
    if (home.bobo) home.bobo.visible = false
    const bobo = new Kiko(kit)
    a.root.add(bobo, bobo.pants)
    bobo.add(bobo.pants)
    bobo.pants.position.set(0, 1.62, -0.06)
    // A marker over his head and an arrow at her feet, because he likes to hide behind the bend.
    const mark = kit.group(kit.at(kit.cutout([[-0.22, 0.8], [0.22, 0.8], [0.22, 0.1], [0.55, 0.1], [0, -0.65], [-0.55, 0.1], [-0.22, 0.1]], 0.16, '#f58fb0', { always: true, glow: '#fff' }), 0, 0, 0))
    a.root.add(mark)
    const flat = kit.at(kit.cutout([[-0.16, -0.5], [0.16, -0.5], [0.16, 0.05], [0.46, 0.05], [0, 0.65], [-0.46, 0.05], [-0.16, 0.05]], 0.08, MAGENTA, { always: true, glow: '#fff' }), 0, 0, 0, Math.PI / 2)
    const compass = kit.group(flat)
    a.root.add(compass)
    const peels = Array.from({ length: PEELS }, () => {
      const o = peel(kit, true)
      o.visible = false
      a.root.add(o)
      return { o, age: 0 }
    })

    // --- running along lat/lon lines keeps his feet on the banana
    const from: Spot = [...FIRST], to: Spot = [...FIRST], here: Spot = [...FIRST]
    const p = new Vector3(), q = new Vector3(), ahead = new Vector3(), pos = new Vector3(), dir = new Vector3()
    let k = 0, len = 1, last: Spot | undefined, now: Spot | undefined
    const turn = (x: number) => x - 360 * Math.round(x / 360)
    const along = (s: Spot, e: Spot, t: number, out: Vector3) => shape.point(lerp(s[0], e[0], t), s[1] + turn(e[1] - s[1]) * t, 0, out)
    const go = (s: Spot) => {
      last = now
      now = s
      from[0] = here[0]
      from[1] = here[1]
      to[0] = s[0]
      to[1] = s[1]
      k = len = 0
      along(from, to, 0, p)
      for (let i = 1; i <= 10; i++) {
        len += along(from, to, i / 10, q).distanceTo(p)
        p.copy(q)
      }
      len = Math.max(0.5, len)
    }
    const walls = BLOCKS.map(([lat, lon, gap]) => ({ at: shape.point(lat, lon), gap }))
    const free = (s: Spot) => {
      for (let i = 1; i <= 24; i++) {
        along(here, s, i / 24, q)
        if (walls.some((b) => b.at.distanceTo(q) < b.gap)) return false
      }
      return true
    }
    const flee = () => {
      const others = SPOTS.filter((s) => s !== now && s !== last), open = others.filter(free)
      const near = (open.length ? open : others).map((s) => ({ s, d: shape.point(s[0], s[1], 0, q).distanceTo(pos) })).sort((x, y) => x.d - y.d).slice(0, 4)
      let best = near[0].s, far = -1
      for (const { s } of near) {
        // Not past her nose: the whole way has to be far from her.
        const d = Math.min(...[0.3, 0.6, 1].map((t) => along(here, s, t, q).distanceTo(player.position) + t))
        if (d > far) {
          far = d
          best = s
        }
      }
      go(best)
    }

    let caught = 0, mode: 'giggle' | 'run' | 'hop' | 'end' = 'giggle', timer = 1.1, tillGiggle = 4, tillPeel = 1.5, safe = 0
    const stars = () => (caught >= ROUNDS ? (a.time <= 45 ? 3 : 2) : caught === 2 ? 2 : 1)
    const show = () => a.score(`🐒 ${caught} / ${ROUNDS}`)
    const drop = () => {
      const x = peels.find((e) => !e.o.visible) ?? peels.reduce((m, e) => (e.age > m.age ? e : m))
      x.age = 0
      x.o.visible = true
      w.stand(x.o, pos, { h: 0.02 })
      a.audio.play('squish', 1.4)
      a.puff(pos, YELLOW, 4)
    }
    const grab = () => {
      caught++
      show()
      a.audio.play('squeak')
      a.confetti(bobo.position, undefined, 45)
      if (caught < ROUNDS) {
        a.toast(T.catch)
        a.audio.play('star', 1 + caught * 0.1)
        const far = SPOTS.map((s) => ({ s, d: Math.abs(shape.point(s[0], s[1], 0, q).distanceTo(player.position) - 13) })).sort((x, y) => x.d - y.d)[0].s
        go(far)
        mode = 'hop'
        bobo.mode = 'air'
        bobo.face.setMood('wow')
        a.after(0.15, () => a.audio.play('boing', 1.2))
        return
      }
      // He slips on his own peel, and the pants fly into her hands.
      const result = stars() as 1 | 2 | 3
      mode = 'end'
      a.countdown(undefined)
      compass.visible = mark.visible = false
      bobo.mode = 'flop'
      bobo.speed = 0
      bobo.face.setMood('dizzy')
      drop()
      a.audio.play('slide')
      a.after(0.3, () => a.audio.play('boing'))
      const hat = bobo.pants
      a.root.attach(hat)
      const s = hat.position.clone(), up = shape.up(s)
      void a.tween(1.3, (t) => {
        hat.position.lerpVectors(s, q.copy(player.position).addScaledVector(player.up, 2.2), t).addScaledVector(up, Math.sin(t * Math.PI) * 3.6)
        hat.rotateX(0.28)
      })
      a.after(1.32, () => {
        player.carry(hat)
        a.toast(T.pants)
        a.audio.play('giggle')
        a.confetti(q.copy(player.position).addScaledVector(player.up, 2.6), ['#c92fa0', '#ffffff', '#ffd21f'], 40)
        a.after(0.8, () => a.finish(result))
      })
    }

    player.teleport(START[0], START[1], 0)
    show()
    a.countdown(60, () => a.finish(stars() as 1 | 2 | 3))
    shape.point(here[0], here[1], 0, pos)
    w.stand(bobo, pos, { face: player.position })
    bobo.mode = 'giggle'
    a.audio.play('giggle', 1.4)

    a.onUpdate((dt) => {
      bobo.update(dt)
      bobo.face.update(dt)
      mark.position.copy(bobo.position).addScaledVector(shape.up(bobo.position, q), 3.3 + Math.abs(Math.sin(a.time * 4)) * 0.4)
      mark.quaternion.copy(a.camera.quaternion)
    })
    return {
      update(dt) {
        const round = Math.min(ROUNDS - 1, caught)
        for (const e of peels) {
          if (!e.o.visible) continue
          e.age += dt
          if (mode !== 'end' && e.age > 0.35 && safe <= 0 && player.onGround && e.o.position.distanceTo(player.position) < 0.85 && slip(a, player)) {
            e.o.visible = false
            safe = 1.3
            a.toast(T.slip)
            a.after(0.25, () => a.audio.play('giggle', 1.4))
          }
        }
        safe -= dt
        if (mode === 'end') return

        if (mode === 'giggle') {
          if ((timer -= dt) < 0) {
            mode = 'run'
            bobo.mode = 'stand'
            bobo.face.setMood('happy')
            tillGiggle = 4
            if (k >= 1 || !now) flee()
          }
          bobo.speed = 0
          w.stand(bobo, pos, { face: player.position })
        } else {
          const hop = mode === 'hop'
          k = Math.min(1, k + (hop ? dt / 1.2 : (dt * SPEED[round]) / len))
          here[0] = lerp(from[0], to[0], k)
          here[1] = from[1] + turn(to[1] - from[1]) * k
          shape.point(here[0], here[1], 0, pos)
          along(from, to, k + 0.05, ahead)
          bobo.speed = hop ? 0 : SPEED[round]
          w.stand(bobo, pos, { face: ahead, h: hop ? Math.sin(k * Math.PI) * 4 : 0 })
          if (k >= 1) {
            if (hop) {
              mode = 'run'
              bobo.mode = 'stand'
              bobo.face.setMood('silly')
              tillGiggle = 4
              tillPeel = 1
              a.audio.play('land')
            }
            flee()
          }
          if (mode === 'run') {
            if ((tillPeel -= dt) < 0) {
              tillPeel = DROP[round]
              drop()
            }
            if ((tillGiggle -= dt) < 0) {
              mode = bobo.mode = 'giggle'
              bobo.face.setMood('joy')
              timer = 1.2
              a.audio.play('giggle', 1.4)
            }
          }
        }
        if (mode !== 'hop' && bobo.position.distanceTo(player.position) < 1.5) grab()

        // The arrow walks one step in front of her and points at him.
        dir.subVectors(bobo.position, player.position)
        const far = dir.length()
        dir.addScaledVector(player.up, -dir.dot(player.up)).normalize()
        compass.visible = far > 5
        if (!compass.visible) return
        p.copy(player.position).addScaledVector(dir, 1.7)
        w.stand(compass, p, { h: 0.2, face: q.copy(p).add(dir) })
      },
      dispose() {
        if (home.bobo) home.bobo.visible = true
      },
    }
  },
}
