import { Color, SphereGeometry, Vector3 } from 'three'
import type { Activity } from '../../game/api'
import { clamp, ease, lerp } from '../../core/math'
import { makeChef, makeSpatula } from './cast'
import { SUN, T } from './text'

const A = { always: true } as const
const SECONDS = 45, SNEEZE_AT = 22, GOLD = 0.7, TOO_LATE = 1.12, BURNT = 1.3
const PAN = new Vector3(0, 0.32, 1.2), PLATE = new Vector3(3.9, 0.1, 1.2), BIN = new Vector3(6.8, 0.9, 0.3)
const RAW = new Color('#fff0bd'), WARM = new Color('#ffdf94'), GOLDEN = new Color('#f3a043'), DARK = new Color('#5f3a22')

export function pancakes(a: Activity) {
  const { kit: k } = a
  a.sky('#fff6dc', '#ffb74d', 0.55)
  let aspect = 0
  const frame = () => {
    if (aspect === a.camera.aspect) return
    aspect = a.camera.aspect
    // Narrow screens step back so that the bin still fits.
    const d = Math.max(1, 1.62 / aspect)
    a.camera.position.set(0.5, 1.9 + 3.3 * d, 1 + 10.6 * d)
    a.camera.lookAt(0.5, 2.25, 0)
  }
  frame()

  // --- the kitchen ---
  const R = 40
  a.root.add(k.at(k.ball(R, '#ffd21f'), 0, -R, 0))
  const sunFace = k.face(9.6, 'happy', SUN.face, 8.15)
  const dome = k.group(k.ball(8, '#ffe03f'), sunFace)
  k.at(dome, 0.4, -0.6, -12.5, -0.42, 0, 0)
  const ray = k.cone(0.42, 1, '#fff').geometry
  a.root.add(k.at(k.many(ray, 15, '#ffffff', (i, o) => {
    const t = lerp(-1.75, 1.75, i / 14)
    o.position.set(Math.sin(t) * 8.5, Math.cos(t) * 8.5, 0)
    o.rotation.z = -t
    o.scale.set(1, i % 2 ? 2.2 : 3.4, 1)
    return i % 2 ? '#f3a043' : '#ffd21f'
  }), 0.4, -0.6, -12.5))
  a.root.add(dome)
  const flame = k.lathe([[0, -0.1], [0.3, 0.05], [0.4, 0.3], [0.33, 0.6], [0.16, 0.95], [0, 1.3]], '#fff').geometry
  a.root.add(k.many(flame, 18, '#ffffff', (i, o) => {
    const x = (i < 9 ? -1 : 1) * (7.6 + (i % 3) * 1.4), z = -5 + Math.floor((i % 9) / 3) * 2.2
    o.position.set(x + (i % 2) * 0.4, Math.sqrt(R * R - x * x - z * z) - R - 0.1, z)
    o.rotation.z = ((i % 3) - 1) * -0.25
    o.scale.set(1, 1 + (i % 4) * 0.35, 1)
    return ['#f3a043', '#ffe766', '#e9806e'][i % 3]
  }, { sway: 0.06 }))
  // sunspot = frying pan, with a handle
  a.root.add(k.at(k.cyl(2.15, 2.3, 0.22, '#8a4f2c', { ...A, press: 0.25 }), PAN.x, -0.02, PAN.z), k.at(k.ring(2.12, 0.13, '#d98148', A), PAN.x, 0.22, PAN.z, Math.PI / 2, 0, 0))
  a.root.add(k.at(k.capsule(0.2, 1.6, '#d98148', A), PAN.x + 1.2, 0.12, PAN.z + 2.75, Math.PI / 2, 0, -0.4))
  a.root.add(k.at(k.cyl(1.35, 0.9, 0.16, '#3f94d6', A), PLATE.x, -0.18, PLATE.z))
  const binFace = k.face(0.95, 'happy', { eyes: 'dot' })
  a.root.add(k.at(k.lathe([[0, 0], [0.55, 0], [0.75, 1.25], [0.85, 1.25], [0.85, 1.4], [0.62, 1.4], [0.5, 0.2], [0, 0.2]], '#9a8fb0', A), BIN.x, -0.62, BIN.z), k.at(binFace, BIN.x, 0.2, BIN.z + 0.73, -0.14, 0, 0))

  const chef = makeChef(k)
  k.at(chef.object, -5.9, -0.45, -0.4, 0, 0.45, 0).scale.setScalar(1.15)
  a.root.add(chef.object)
  const girl = a.girl()
  k.at(girl, -3.25, -0.13, 1.5, 0, 1.05, 0).scale.setScalar(1.25)
  girl.pose = 'push'
  const spatula = k.group(k.at(makeSpatula(k, 1.15), 0, 0, 0, Math.PI / 2, 0, 0))
  k.at(spatula, 0, 0.98, 0.45, 0.3, 0, 0)
  girl.add(spatula)

  // --- the pancake on the pan (one object, used again and again) ---
  const cakeBody = k.cyl(1.12, 1.18, 0.26, RAW, { ...A, press: 0.2 })
  const cakeFace = k.at(k.face(1.7, 'happy', { eyes: 'dot', cheeks: '#e9806e' }), 0, 0.275, 0.05, -Math.PI / 2, 0, 0)
  const cake = k.group(cakeBody, cakeFace)
  const halo = k.at(k.halo(6.4, '#e94fb0'), 0, 0.2, 0)
  halo.visible = false
  halo.material.depthTest = false
  a.root.add(cake, halo)
  halo.position.copy(PAN)
  const col = new Color()

  let phase: 'drop' | 'cook' | 'stack' | 'bin' | 'sneeze' = 'drop'
  let t = 0, cook = 3, tiny = false, made = 0, tried = 0, top = 0, lock = 0, hop = 0, golden = false, sneezed = false, hintLeft = 0, flip = 0, blown = false
  const from = new Vector3(), to = new Vector3()
  const pieces: { o: ReturnType<typeof k.cyl>; y: number }[] = []
  const paint = (p: number) => {
    if (p < GOLD) col.copy(RAW).lerp(WARM, p / GOLD)
    else col.copy(GOLDEN).lerp(DARK, clamp((p - 1) / (BURNT - 1)))
    cakeBody.material.setColor(col)
  }
  const mood = (m: 'happy' | 'joy' | 'grumpy' | 'wow') => cakeFace.mood !== m && cakeFace.setMood(m)
  const say = (l?: Parameters<typeof a.hint>[0], s = 1.4) => {
    a.hint(l)
    hintLeft = s
  }
  const next = () => {
    phase = 'drop'
    t = 0
    golden = false
    halo.visible = false
    tried++
    tiny = made >= 10 && tried % 3 === 0
    cook = Math.max(1.5, 3 - 0.12 * made) * (tiny ? 0.8 : 1)
    cake.scale.setScalar(tiny ? 0.62 : 1)
    cake.rotation.set(0, 0, 0)
    cake.visible = true
    mood('happy')
    paint(0)
  }
  const toss = (kind: 'stack' | 'bin', x: number, y: number, z: number) => {
    phase = kind
    t = 0
    halo.visible = false
    from.copy(cake.position)
    to.set(x, y, z)
    flip = 1
  }
  const end = () => a.finish(made >= 13 ? 3 : made >= 7 ? 2 : 1)
  a.score('🥞 0')
  a.countdown(SECONDS, end)
  next()

  return {
    update(dt: number) {
      frame()
      t += dt
      lock -= dt
      hop = Math.max(0, hop - dt * 3.2)
      flip = Math.max(0, flip - dt * 2.6)
      spatula.rotation.x = 0.3 - Math.sin(flip * Math.PI) * 1.2
      if (hintLeft > 0 && (hintLeft -= dt) <= 0) a.hint()
      sunFace.update(dt)
      chef.face.update(dt)
      chef.object.position.y = -0.45 + Math.abs(Math.sin(a.time * 3.4)) * (golden ? 0.35 : 0.07)
      for (const [i, p] of pieces.entries()) p.o.position.x = PLATE.x + Math.sin(a.time * 1.7 + i * 0.22) * 0.0028 * i * i * 0.5 + ((i * 37) % 7 - 3) * 0.025
      const go = a.input.pressed('go') || a.input.pointer.pressed

      if (!sneezed && a.time >= SNEEZE_AT && phase === 'cook') {
        sneezed = true
        phase = 'sneeze'
        t = 0
        blown = false
        halo.visible = false
        mood('wow')
        sunFace.setMood('wow')
        say(T.ahah, 9)
        a.after(0.35, () => a.audio.play('sneeze'))
      }
      if (phase === 'sneeze') {
        a.countdown(SECONDS - SNEEZE_AT, end) // the clock politely waits
        dome.scale.setScalar(1 + 0.05 * Math.sin(clamp(t / 0.8) * Math.PI * 0.5) * (t < 0.8 ? 1 : 0))
        if (t >= 0.8 && !blown) {
          blown = true
          say(T.choo, 1.4)
          sunFace.setMood('sneeze')
          a.shake(1.1)
          a.confetti(new Vector3(0.4, 2.6, -3.6), ['#ffd21f', '#f3a043', '#fff8e8'], 40)
          chef.face.setMood('wow')
          from.copy(cake.position)
        }
        if (blown) {
          // It sticks to his forehead and stays there.
          const q = clamp((t - 0.8) / 0.75)
          cake.position.lerpVectors(from, to.set(0.4, 6.0, -7.75), q)
          cake.position.y += Math.sin(q * Math.PI) * 2.2
          cake.rotation.x = q * (Math.PI * 4 + 0.62)
          if (q >= 1) {
            const stuck = cakeBody.clone()
            stuck.material = k.ball(0.1, GOLDEN, { ...A, press: 0.2 }).material
            stuck.position.copy(cake.position)
            stuck.rotation.copy(cake.rotation)
            a.root.add(stuck)
            a.audio.play('squish')
            a.puff(cake.position, '#ffe9a8', 16, 0.4)
            sunFace.setMood('silly')
            a.after(5, () => sunFace.setMood('happy'))
            chef.face.setMood('happy')
            cake.position.copy(PAN)
            next()
            t = -0.5
          }
        }
        return
      }
      if (phase === 'drop') {
        const q = clamp(t / 0.32)
        cake.visible = t >= 0
        cake.position.set(PAN.x, PAN.y + (1 - q * q) * 6, PAN.z)
        if (q >= 1) {
          phase = 'cook'
          t = 0
          hop = 0.5
          a.audio.play('land')
          a.puff(cake.position, '#fff8e8', 6)
        }
      } else if (phase === 'cook') {
        const p = t / cook, s = tiny ? 0.62 : 1
        paint(p)
        const bounce = Math.sin(hop * Math.PI)
        cake.position.set(PAN.x, PAN.y + bounce * 0.7, PAN.z)
        const wob = golden ? Math.sin(a.time * 22) * 0.04 : 0
        cake.scale.set(s * (1 + bounce * 0.08 + wob), s * (1 + Math.min(p, 1) * 0.35), s * (1 + bounce * 0.08 - wob))
        if (!golden && p >= GOLD) {
          golden = true
          halo.visible = true
          mood('joy')
          a.audio.play('tick', 1.4)
        }
        if (golden && p > TOO_LATE) {
          halo.visible = false
          mood('grumpy')
        }
        halo.scale.setScalar(s * (1 + Math.sin(a.time * 12) * 0.05))
        if (p >= BURNT || (go && p > TOO_LATE)) {
          a.audio.play('oops')
          a.puff(cake.position, '#8b8794', 14, 0.4)
          say(T.burnt)
          toss('bin', BIN.x, BIN.y, BIN.z)
        } else if (go && golden) {
          made++
          golden = false
          a.score(`🥞 ${made}`)
          a.audio.play('pop', 0.9 + made * 0.05)
          a.puff(cake.position, '#ffd21f', 12)
          toss('stack', PLATE.x, PLATE.y + top, PLATE.z)
        } else if (go && lock <= 0) {
          lock = 0.6
          hop = 1
          flip = 0.8
          a.audio.play('squish')
          a.puff(cake.position, '#ffe9a8', 8)
          say(T.raw)
        }
      } else {
        const good = phase === 'stack', q = clamp(t / 0.6)
        cake.position.lerpVectors(from, to, q)
        cake.position.y += Math.sin(q * Math.PI) * (good ? 3.4 : 2.4)
        cake.rotation.x = good ? ease.out(q) * Math.PI * 4 : 0
        cake.rotation.z = good ? 0 : -q * 2
        if (!good) cake.scale.setScalar((tiny ? 0.62 : 1) * (1 - q * 0.55))
        if (q >= 1) {
          if (good) {
            const thick = tiny ? 0.2 : 0.3, r = tiny ? 0.75 : 1.12
            const o = k.at(k.cyl(r, r * 1.05, thick, made % 2 ? '#f3a043' : '#ffc45e', { ...A, press: 0.2 }), PLATE.x, PLATE.y + top - 0.1, PLATE.z)
            pieces.push({ o, y: top })
            a.root.add(o)
            top += thick
            a.audio.play('squish', 1.5)
          } else {
            a.audio.play('burp', 1.6)
            binFace.setMood('joy')
            a.after(1, () => binFace.setMood('happy'))
          }
          next()
        }
      }
    },
  }
}
