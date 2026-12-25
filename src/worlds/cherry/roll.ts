import { type InstancedMesh, type Object3D, Object3D as O3, Quaternion, Vector3 } from 'three'
import { damp, ease } from '../../core/math'
import type { Activity, ActivityDef, Surface } from '../../game/api'
import { BIG, C, giantCherry, jamBasket, jamJar, tr } from './parts'

type LL = [number, number]
export const START: LL = [-10, -74]
const BALL0: LL = [-10, -65]
const BASKETS: LL[] = [[-15, -36], [-45, -10], [-20, 20], [-50, 48], [-14, 72]]
const TOTAL = BASKETS.length, TIME = 60
/** The cherry is heavy: she slows down while pushing. */
const WALK = 7.5, PUSH = 4.7
/** Jam puddles per leg: how far along, and how many units to the side. */
const PUDDLES: Record<number, LL[]> = { 1: [[0.42, 1.7], [0.6, -1.7], [0.78, 1.5]], 3: [[0.35, -1.4], [0.55, 1.6], [0.72, -1.7]] }
/** Legs where the cheeky cloud blows. */
const WINDY = [2, 4]
/** Places that scenery must leave free: [lat, lon, degrees]. */
export const ROLL_PATH: [number, number, number][] = [
  [-10, -84, 14], [-10, -65, 16], [-12, -50, 15], [-15, -36, 16], [-30, -24, 15], [-45, -10, 16], [-33, 6, 15], [-20, 20, 16], [-36, 32, 15], [-50, 48, 16], [-32, 62, 15], [-14, 72, 16],
]

/** The big cherry waiting at the start, and round things that a rolling cherry bumps into. Filled by the world's build(). */
export const stageHands: { idle?: Object3D; block?: () => void; bumps: { p: Vector3; r: number }[] } = { bumps: [] }
export function placeIdle(w: Surface) {
  const { group } = giantCherry(w.kit)
  w.place(group, BALL0[0], BALL0[1], { h: BIG - 0.06, heading: 285 })
  const foot = w.point(BALL0[0], BALL0[1])
  stageHands.idle = group
  stageHands.block = w.solid(foot, BIG - 0.1, 3)
  stageHands.bumps = []
  return () => (stageHands.block = w.solid(foot, BIG - 0.1, 3))
}
let reblock: (() => void) | undefined
export const setReblock = (fn: () => void) => (reblock = fn)

export const roll: ActivityDef = {
  id: 'roll',
  kind: 'surface',
  at: START,
  prompt: tr('Push!', 'Бутай!'),
  title: tr('The Big Roll', 'Голямото търкаляне'),
  how: tr('Walk into the giant cherry to roll it. Put one in each of the five jam baskets!', 'Бутай огромната череша, за да се търкаля. Вкарай по една във всяка от петте кошници!'),
  controls: ['move', 'jump'],
  praise: [
    tr('It moved! That counts!', 'Помръдна! Брои се!'),
    tr('What strong arms!', 'Леле, какви силни ръце!'),
    tr('Best cherry pusher in space!', 'Най-добрата черешобутачка в Космоса!'),
  ],
  start(a: Activity) {
    const w = a.surface, { kit, player } = a, shape = w.shape
    if (stageHands.idle) stageHands.idle.visible = false
    stageHands.block?.()
    player.teleport(START[0], START[1] - 3, 90)
    player.speed = WALK

    let leg = 0, state: 'roll' | 'busy' = 'roll'
    let basket: Object3D | undefined, flag: Object3D | undefined, unblock: (() => void) | undefined
    let ball = giantCherry(kit)
    const pos = w.point(BALL0[0], BALL0[1], BIG), vel = new Vector3(), goal = new Vector3()
    const up = new Vector3(), n = new Vector3(), fwd = new Vector3(), was = player.position.clone(), step = new Vector3(), axis = new Vector3(), toGoal = new Vector3(), side = new Vector3()
    const q = new Quaternion(), tangent = (v: Vector3) => v.addScaledVector(up, -v.dot(up))
    let squash = 0, pushed = 0, talk = 0, sticky = false, stuck = -1, lastH = 0, bounced = 0, nag = 0, wind = 2, gust = 0, best = Infinity

    const spots = BASKETS.map(([la, lo]) => w.point(la, lo)), across = new Vector3()
    const puddles = Object.entries(PUDDLES).flatMap(([key, list]) => list.map(([k, off], i) => {
      const on = Number(key), g1 = spots[on - 1], g2 = spots[on]
      across.subVectors(g2, g1).cross(g1).normalize()
      const [la, lo] = shape.latLon(new Vector3().lerpVectors(g1, g2, k).addScaledVector(across, off))
      const o = kit.ball(1.35, C.jam, { always: true, lumpy: 0.35, seed: i + 2, press: 0.3 })
      a.root.add(o)
      w.place(o, la, lo, { h: 0.02 })
      o.scale.set(1, 0.09, 1)
      o.visible = false
      return { o, on }
    }))
    // a trail of dots from the cherry to its basket
    const DOTS = 9, d = new O3()
    const trail: InstancedMesh = kit.many(kit.ball(0.2, '#fff').geometry, DOTS, C.yellow, () => {}, { always: true, press: 0.4 })
    a.root.add(trail)
    const cloud = kit.cloud(1.5, '#ffffff', { always: true })
    const puffFace = kit.face(1.1, 'wow', { eyes: 'dot', cheeks: '#ffc4e6' })
    puffFace.position.z = 0.86
    cloud.add(puffFace)
    cloud.visible = false
    a.root.add(cloud)

    const drop = () => {
      // The next cherry falls out of the sky.
      shape.up(pos, up)
      ball.group.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), up)
      const land = pos.clone(), sky = up.clone()
      ball.group.visible = true
      void a.tween(0.55, (k) => ball.group.position.copy(land).addScaledVector(sky, 9 * (1 - k)), ease.in).then(() => {
        squash = 1
        state = 'roll'
        a.audio.play('thud')
        a.shake(0.25)
        a.puff(land, C.blush, 10)
      })
    }
    const setBasket = () => {
      const [la, lo] = BASKETS[leg]
      goal.copy(spots[leg])
      const b = jamBasket(kit)
      a.root.add(b)
      w.place(b, la, lo, { heading: leg % 2 ? 340 : 250 })
      const f = kit.group(
        kit.cyl(0.07, 0.07, 5, C.stem, { always: true }),
        kit.at(kit.cutout([[0, 0], [1.9, 0.55], [0, 1.1]], 0.1, [C.leaf, C.blue, C.yellow, C.white, C.basket][leg], { always: true }), 0.05, 3.8, 0),
        kit.at(kit.halo(4.4, '#ffd21f'), 0, 5.2, 0),
      )
      a.root.add(f)
      w.place(f, la, lo, { heading: 200 })
      basket = b
      flag = f
      unblock = w.solid(goal, 1.9, 2)
      best = goal.distanceTo(pos)
      puddles.forEach((q) => (q.o.visible = leg === q.on))
      void a.tween(0.5, (k) => {
        b.scale.setScalar(Math.max(0.01, k))
        f.scale.setScalar(Math.max(0.01, k))
      }, ease.back)
    }
    const show = () => a.score(`${leg} / ${TOTAL}`)

    const score = () => {
      state = 'busy'
      const from = pos.clone(), sky = shape.up(goal), b = basket!, f = flag!, g = ball.group, off = unblock
      unblock = undefined
      leg++
      show()
      a.audio.play('whoosh')
      void a.tween(0.5, (k) => {
        g.position.lerpVectors(from, goal, k).addScaledVector(sky, Math.sin(k * Math.PI) * 2.4 + k * 1.5)
      }, ease.linear).then(async () => {
        a.audio.play('fruit', 0.8 + leg * 0.2)
        a.audio.play('squish')
        a.confetti(goal.clone().addScaledVector(sky, 2.5), undefined, 50)
        a.toast([
          tr('One jar… – …of jam!', 'Едно бурканче… – …сладко!'),
          tr('Two jars… – …of yum!', 'Две бурканчета… – …ням-ням!'),
          tr('Three jars… – …more, more!', 'Три бурканчета… – …още, още!'),
          tr('Four jars… – …sticky fingers!', 'Четири бурканчета… – …лепкави пръсти!'),
          tr('Five jars… – …HOORAY!', 'Пет бурканчета… – …УРААА!'),
        ][leg - 1])
        if (leg === TOTAL) {
          off?.()
          a.finish(3)
          return
        }
        // squish: the basket and the cherry turn into a jar of jam
        await a.tween(0.45, (k) => b.scale.set(1 + k * 0.15, 1 - k * 0.3, 1 + k * 0.15))
        a.puff(goal.clone().addScaledVector(sky, 1), C.light, 24, 0.5)
        a.audio.play('pop', 0.8)
        off?.()
        b.removeFromParent()
        f.removeFromParent()
        g.removeFromParent()
        const jar = jamJar(kit, true, C.light), next = spots[leg]
        // park the jar beside the track, away from where she came from
        side.subVectors(next, goal).cross(sky).normalize()
        if (side.dot(goal) - side.dot(leg > 1 ? spots[leg - 2] : was) < 0) side.negate()
        a.root.add(jar)
        w.stand(jar, goal.clone().addScaledVector(side, 4), { face: goal })
        void a.tween(0.5, (k) => jar.scale.setScalar(Math.max(0.01, k)), ease.back)
        pos.copy(goal)
        shape.project(pos, BIG, pos)
        vel.set(0, 0, 0)
        ball = giantCherry(kit)
        ball.group.visible = false
        a.root.add(ball.group)
        setBasket()
        drop()
      })
    }

    a.root.add(ball.group)
    shape.up(pos, up)
    ball.group.quaternion.copy(stageHands.idle?.quaternion ?? q)
    ball.group.position.copy(pos)
    setBasket()
    show()
    a.hint(tr('Follow the yellow dots to the basket!', 'Следвай жълтите точки до кошницата!'))
    a.after(8, () => a.hint())
    a.countdown(TIME, () => a.finish(leg >= 3 ? 2 : 1))

    return {
      update(dt) {
        const near = pos.distanceTo(player.position)
        shape.up(pos, up)
        // how is she moving?
        step.subVectors(player.position, was).divideScalar(Math.max(dt, 0.001))
        was.copy(player.position)
        tangent(step)
        const falling = player.height < lastH
        lastH = player.height
        bounced -= dt

        n.subVectors(pos, player.position)
        tangent(n)
        const gap = n.length()
        n.normalize()
        let touching = false
        if (state === 'roll') {
          if (player.height > 1.1 && falling && gap < BIG && bounced < 0 && near < 5) {
            player.launch(13)
            bounced = 0.4
            squash = 1
            a.audio.play('boing')
            a.puff(player.position, C.light, 10)
          } else if (player.height < 1.6 && gap < BIG + 0.42) {
            touching = true
            const speed = Math.min(step.length(), WALK)
            if (speed > 1 && step.dot(n) > 0) {
              // Half where she touches it, half where she is heading: easy to steer.
              fwd.copy(step).normalize().multiplyScalar(0.55).addScaledVector(n, 0.45).normalize()
              const want = speed * 1.08
              vel.lerp(fwd.multiplyScalar(want), damp(sticky ? 5 : 14, dt))
              pushed += dt
            }
            pos.addScaledVector(n, BIG + 0.42 - gap)
          }

          // helping hand: the basket pulls a little when the cherry is close or lost
          toGoal.subVectors(goal, pos)
          tangent(toGoal)
          const far = toGoal.length()
          toGoal.normalize()
          best = Math.min(best, far)
          if (far < 5) vel.addScaledVector(toGoal, dt * 9)
          nag -= dt
          if (goal.distanceTo(pos) > Math.max(best + 7, 9) && nag < 0) {
            nag = 7
            a.toast(tr('Come back, silly cherry!', 'Върни се, шантава черешо!'))
            a.audio.play('giggle')
          }
          if (nag > 5) vel.lerp(toGoal.multiplyScalar(4), damp(3, dt))

          // jam!
          const inJam = puddles.some(({ o }) => o.visible && o.position.distanceTo(pos) < BIG + 1)
          if (inJam && !sticky) {
            if (stuck !== leg) a.toast(tr('Sticky!', 'Лепне!'))
            stuck = leg
            a.audio.play('squish', 0.8)
            a.puff(shape.project(pos, 0.3, side), C.jam, 16, 0.4)
          }
          sticky = inJam

          // a cheeky cloud blows on the way to the last basket
          if (WINDY.includes(leg)) {
            wind -= dt
            if (wind < 0) {
              wind = 5
              gust = 1.5
              cloud.visible = true
              a.audio.play('whoosh', 0.7)
            }
          }
          if (gust > 0) {
            gust -= dt
            side.copy(goal).sub(pos).cross(up).normalize()
            cloud.position.copy(pos).addScaledVector(side, -3.8).addScaledVector(up, 1.1)
            cloud.up.copy(up)
            cloud.lookAt(pos)
            cloud.scale.setScalar(Math.min(1, gust * 3, (1.5 - gust) * 5 + 0.01))
            if (gust < 1.1) {
              vel.addScaledVector(side, dt * 4.5)
              if (a.rng() < dt * 22) a.puff(cloud.position, '#ffffff', 1, 0.4)
            }
            if (gust <= 0) cloud.visible = false
          }

          // bounce off bushes and jars
          for (const b of stageHands.bumps) {
            side.subVectors(pos, b.p)
            tangent(side)
            const dd = side.length()
            if (dd > b.r + BIG || pos.distanceTo(b.p) > b.r + BIG + 2) continue
            side.normalize()
            pos.addScaledVector(side, b.r + BIG - dd)
            const into = vel.dot(side)
            if (into < -1) {
              vel.addScaledVector(side, -1.7 * into)
              a.audio.play('bonk')
              squash = 0.6
            }
          }

          vel.multiplyScalar(Math.exp(-(sticky ? 2.6 : 1.15) * dt))
          tangent(vel)
          const v = vel.length()
          if (v > 0.02) {
            pos.addScaledVector(vel, dt)
            axis.crossVectors(up, vel).normalize()
            ball.group.quaternion.premultiply(q.setFromAxisAngle(axis, (v * dt) / BIG))
          }
          shape.project(pos, BIG, pos)
          ball.group.position.copy(pos)
          if (pushed > 5) {
            pushed = 0
            const wheee = talk++ % 2 === 0
            a.toast(wheee ? tr('Cherry: “Wheee! Faster!”', 'Черешата: „Уиии! По-бързо!“') : tr('Cherry: “I’m dizzy!”', 'Черешата: „Зави ми се свят!“'))
            ball.face.setMood(wheee ? 'joy' : 'dizzy')
          }
          if (far < 3) score()
        }
        squash = Math.max(0, squash - dt * 2.5)
        ball.group.scale.setScalar(1 + Math.sin(squash * 9) * squash * 0.12)
        ball.face.update(dt)
        player.speed = touching ? (sticky ? 3 : PUSH) : WALK
        player.pose = touching && player.onGround ? 'push' : 'auto'

        for (let i = 0; i < DOTS; i++) {
          const k = (i + ((a.time * 1.2) % 1)) / DOTS
          d.position.lerpVectors(pos, goal, k)
          shape.project(d.position, 0.12, d.position)
          const hide = state !== 'roll' || d.position.distanceTo(pos) < BIG + 0.5 || d.position.distanceTo(goal) < 2.3
          d.scale.set(1, 0.6, 1).multiplyScalar(hide ? 0.001 : 1)
          d.updateMatrix()
          trail.setMatrixAt(i, d.matrix)
        }
        trail.instanceMatrix.needsUpdate = true
      },
      dispose() {
        unblock?.()
        if (stageHands.idle) stageHands.idle.visible = true
        reblock?.()
      },
    }
  },
}
