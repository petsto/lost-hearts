import { Vector3 } from 'three'
import type { Activity, ActivityDef } from '../../game/api'
import { ease } from '../../core/math'
import { C, letters, slippers } from './props'

const LAP = 12, TOTAL = LAP * 2, REACH = 1.9
export const gateAt = (i: number): [number, number] => [i % 2 ? -44 : -30, ((95 + 30 * (i % LAP) + 180) % 360) - 180]

const T = {
  go: { en: 'GO!', bg: 'СТАРТ!' },
  lap2: { en: 'Lap two! Mind the slippers!', bg: 'Втора обиколка! Пази се от чехлите!' },
  cheer1: { en: 'Drrring! Very fast!', bg: 'Дрррън! Много бързо!' },
  cheer2: { en: 'Drrring! I rang for no reason!', bg: 'Дрррън! Звъннах ей така!' },
  slipper: { en: 'Mmmm… five more minutes…', bg: 'Мммм… още пет минутки…' },
  runaway: { en: 'Hey! The last gate is running away!', bg: 'Ей! Последната порта бяга!' },
}

export const race: ActivityDef = {
  id: 'race',
  kind: 'surface',
  at: [-36, 68],
  title: { en: 'Zoom Gates', bg: 'Фиууу през портите' },
  how: { en: 'Run through the glowing gates. Two laps, as fast as you can!', bg: 'Мини през светещите порти. Две обиколки, колкото можеш по-бързо!' },
  controls: ['move'],
  praise: [
    { en: 'You made it! The slippers clapped.', bg: 'Стигна! Чехлите ти ръкопляскат.' },
    { en: 'Zoom! My pinwheels are dizzy!', bg: 'Фиу! Даже въртележките ми се замаяха!' },
    { en: 'Faster than ME?! Impossible! Wow!', bg: 'По-бърза от МЕН?! Не може да бъде! Уау!' },
  ],
  start,
}

function start(a: Activity) {
  const { kit, surface: w, player } = a, tmp = new Vector3(), dir = new Vector3()
  const spot = (i: number) => w.point(...gateAt(i))
  const cols = [C.magenta, C.mint, C.yellow, C.coral]

  const gates = Array.from({ length: LAP }, (_, i) => {
    const col = cols[i % 4]
    const posts = kit.many(kit.cyl(0.15, 0.19, 2.9, '#fff').geometry, 2, C.white, (k, d) => void d.position.set(k ? 1.7 : -1.7, 0, 0), { always: true })
    const knobs = kit.many(kit.ball(0.28, '#fff').geometry, 2, col, (k, d) => void d.position.set(k ? 1.7 : -1.7, 3, 0), { always: true })
    const banner = kit.box(3.5, 0.95, 0.14, col, { always: true, press: 0.2 })
    const num = kit.at(letters(kit, String(i + 1), 0.95, '#ffffff'), 0, 0, -0.1, 0, Math.PI)
    const flip = kit.at(kit.group(banner, num), 0, 2.5, 0)
    const legs = kit.group(
      kit.many(kit.cyl(0.07, 0.07, 0.7, '#fff').geometry, 2, C.ink, (k, d) => void d.position.set(k ? 1.7 : -1.7, -0.7, 0), { always: true }),
      kit.many(kit.capsule(0.15, 0.24, '#fff').geometry, 2, C.red, (k, d) => {
        d.position.set(k ? 1.7 : -1.7, -0.62, 0.1)
        d.rotation.x = Math.PI / 2
      }, { always: true }),
    )
    legs.visible = false
    const body = kit.group(posts, knobs, flip, legs), o = kit.group(body), at = spot(i)
    a.root.add(o)
    w.stand(o, at, { face: tmp.copy(at).add(spot(i + 1)).sub(spot(i + LAP - 1)) })
    o.visible = false
    return { o, body, flip, legs, home: at.clone(), quat: o.quaternion.clone() }
  })

  const mark = kit.group(
    kit.at(kit.cutout([[-0.24, 0.8], [0.24, 0.8], [0.24, 0.1], [0.6, 0.1], [0, -0.65], [-0.6, 0.1], [-0.24, 0.1]], 0.2, C.yellow, { always: true, glow: '#fff' }), 0, 4.3, 0),
    kit.at(kit.halo(4.4, '#f0b400'), 0, 2.3, 0),
  )
  // A little pointer at her feet, so the next gate is easy to find even when it is behind her.
  const compass = kit.group(kit.at(kit.cutout([[-0.42, -0.3], [0, 0.45], [0.42, -0.3], [0, -0.1]], 0.1, C.yellow, { always: true, glow: '#fff' }), 0, 0, 0, Math.PI / 2))
  a.root.add(mark, compass)

  const sleepers = [13, 15, 17, 19, 21].map((k, n) => {
    const o = slippers(kit), z = kit.at(letters(kit, 'Zz', 0.7, '#ffffff'), 0.2, 1.4, 0)
    const p = spot(k), q = spot(k + 1), at = p.clone().lerp(q, 0.55)
    dir.crossVectors(q.sub(p), at).normalize()
    at.addScaledVector(dir, n % 2 ? 0.45 : -0.45)
    const g = kit.group(o, z)
    g.scale.setScalar(1.25)
    g.name = 'slipper'
    a.root.add(g)
    w.stand(g, at, { face: p })
    g.visible = false
    return { g, o, z, cool: 0 }
  })

  let n = 0, t0 = 0, going = false, slow = 0, flee = -1, fled = false, ended = false
  const fleeFrom = new Vector3(), fleeTo = new Vector3()
  const pop = (o: { scale: { setScalar(v: number): void } }, to = 1) => void a.tween(0.35, (k) => o.scale.setScalar(Math.max(0.01, to * k)), ease.back)
  const show = (i: number) => {
    if (i >= TOTAL) return
    const g = gates[i % LAP]
    g.o.position.copy(g.home)
    g.o.quaternion.copy(g.quat)
    g.body.rotation.set(0, 0, 0)
    g.body.position.set(0, 0, 0)
    g.flip.rotation.set(0, 0, 0)
    g.o.visible = true
    g.o.name = `gate${i}`
    pop(g.o)
  }
  const aimMark = () => {
    const g = gates[n % LAP]
    mark.position.copy(g.o.position)
    mark.quaternion.copy(g.o.quaternion)
  }
  const pace = () => (n >= LAP ? 10 : 9)

  player.teleport(-36, 68, 90)
  player.enabled = false
  a.score(`0 / ${TOTAL}`)
  show(0)
  show(1)
  aimMark()
  mark.visible = false
  // big numbers hanging in front of the first gate
  const digits = ['3', '2', '1'].map((d, i) => {
    const o = kit.group(kit.at(letters(kit, d, 2.6, C.yellow), 0, 0, 0, 0, Math.PI))
    a.root.add(o)
    w.stand(o, tmp.copy(player.position).addScaledVector(player.forward, 2.6), { h: 4.6, face: gates[0].o.position })
    o.visible = false
    a.after(0.3 + i * 0.8, () => {
      o.visible = true
      if (i) digits[i - 1].visible = false
      pop(o)
      a.audio.play('tick')
    })
    return o
  })
  a.after(2.7, () => {
    digits[2].visible = false
    mark.visible = true
    a.toast(T.go)
    a.audio.play('honk')
    player.enabled = going = true
    player.speed = pace()
    t0 = a.time
    a.countdown(60, () => end(true))
  })

  const end = (late = false) => {
    if (ended) return
    ended = true
    mark.visible = compass.visible = false
    const took = a.time - t0
    a.finish(late ? 1 : took <= 26 ? 3 : took <= 40 ? 2 : 1)
  }

  const pass = () => {
    const g = gates[n % LAP]
    n++
    a.score(`${n} / ${TOTAL}`)
    a.audio.play('collect', 0.8 + n * 0.035)
    a.confetti(tmp.copy(g.o.position).addScaledVector(player.up, 2.4), undefined, 16, 0.7)
    const last = n === TOTAL
    void a.tween(0.6, (k) => {
      g.flip.rotation.x = k * Math.PI * 4
      if (!last) g.o.scale.setScalar(Math.max(0.01, k < 0.6 ? 1 : (1 - k) / 0.4))
    })
    if (last) return end()
    const was = n - 1
    a.after(0.65, () => {
      if (g.o.name === `gate${was}`) g.o.visible = false
    })
    show(n + 1)
    aimMark()
    if (n === 6) a.toast(T.cheer1)
    if (n === 18) a.toast(T.cheer2)
    if (n === LAP) {
      a.toast(T.lap2)
      a.audio.play('honk')
      for (const s of sleepers) {
        s.g.visible = true
        pop(s.g, 1.25)
      }
    }
    if (!slow) player.speed = pace()
  }

  return {
    update(dt: number) {
      if (ended) return
      const g = gates[n % LAP], up = player.up
      w.shape.project(player.position, 0, tmp)
      const far = tmp.distanceTo(g.o.position)

      // The very last gate has had enough and runs for it. Once.
      if (n === TOTAL - 1 && !fled && far < 4.6) {
        fled = true
        flee = 0
        g.legs.visible = true
        fleeFrom.copy(g.o.position)
        dir.set(0, 0, 1).applyQuaternion(g.o.quaternion)
        fleeTo.copy(fleeFrom).addScaledVector(dir, 6.6)
        a.audio.play('giggle')
        a.toast(T.runaway)
      }
      if (flee >= 0) {
        flee += dt
        const k = Math.min(1, flee / 0.95), stamp = Math.sin(a.time * 32)
        w.stand(g.o, tmp.lerpVectors(fleeFrom, fleeTo, ease.out(k)), { face: dir.copy(fleeTo).addScaledVector(fleeTo.clone().sub(fleeFrom), 2) })
        g.body.position.y = 0.7 + Math.abs(stamp) * (k < 1 ? 0.25 : 0.06)
        g.body.rotation.z = stamp * (k < 1 ? 0.12 : 0.02)
        aimMark()
        if (k < 1) return
      }
      const gx = Math.sin(a.time * 5) * 0.18
      mark.children[0].position.y = 4.3 + gx
      if (n === TOTAL - 1 && fled) mark.children[0].position.y += 0.6

      dir.copy(g.o.position).sub(player.position).addScaledVector(up, -dir.dot(up)).normalize()
      compass.visible = far > 3
      w.stand(compass, tmp.copy(player.position).addScaledVector(dir, 1.7 + gx), { h: 0.16, face: g.o.position })

      if (slow > 0) {
        slow -= dt
        if (slow <= 0) {
          slow = 0
          player.speed = pace()
        }
      }
      for (const s of sleepers) {
        if (!s.g.visible) continue
        s.o.scale.y = 1 + Math.sin(a.time * 3 + s.g.id) * 0.13
        s.z.position.y = 1.35 + ((a.time * 0.5 + s.g.id * 0.37) % 1) * 0.6
        s.cool -= dt
        if (s.cool > 0 || player.height > 0.8 || s.g.position.distanceTo(player.position) > 1.05) continue
        s.cool = 1.6
        slow = 1
        player.speed = 4
        player.shove(tmp.copy(player.position).sub(s.g.position), 9)
        a.audio.play('squeak')
        a.puff(s.g.position, '#ff9ccb', 12)
        a.toast(T.slipper)
      }
      if (going && w.shape.project(player.position, 0, tmp).distanceTo(g.o.position) < REACH) pass()
    },
  }
}
