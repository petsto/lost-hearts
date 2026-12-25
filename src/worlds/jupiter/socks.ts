import { Quaternion, Vector3 } from 'three'
import { smooth } from '../../core/math'
import type { Activity, ActivityDef } from '../../game/api'
import { geysersOf, RING } from './geysers'
import { duck, sock } from './props'

const COLORS = ['#c92fa0', '#3f94d6', '#7fb93e', '#e9806e', '#8f6ee8', '#ffd21f', '#e94fb0', '#4bb8a9', '#f08a24', '#3f63c9', '#b3279a']
const T = {
  wait: { en: 'Stand on a hill and wait for the burp!', bg: 'Стъпи на могилка и чакай оригването!' },
  steer: { en: 'Steer in the air! Hold jump to float.', bg: 'Завивай във въздуха! Задръж скока, за да се рееш.' },
  duck: { en: 'My ducky! Catch my ducky!', bg: 'Патенцето ми! Хвани го!' },
  cloud: { en: 'Hey! I’m napping!', bg: 'Ей! Аз тук дремя!' },
}

interface Prize {
  o: ReturnType<Activity['kit']['group']>
  vent: number
  h: number
  orbit: number
  phase: number
  /** 0 = waiting to be caught, above 0 = flying into her arms. */
  got: number
  from: Vector3
}

function start(a: Activity) {
  const { kit, player, surface: w } = a, geysers = geysersOf(w), TOTAL = 12
  geysers.restart(4)
  player.teleport(RING[0], RING[1], 0)
  // see a little more sky than usual
  const fov = a.camera.fov
  a.camera.fov = 62
  a.camera.updateProjectionMatrix()

  const prizes: Prize[] = []
  const add = (o: Prize['o'], vent: number, h: number, orbit: number, phase: number) => {
    a.root.add(o)
    prizes.push({ o, vent, h, orbit, phase, got: 0, from: new Vector3() })
  }
  for (let i = 0; i < 11; i++) {
    const g = kit.group(kit.group(sock(kit, COLORS[i])), kit.halo(2.1, i < 6 ? '#ffd21f' : '#ff8fc0'))
    if (i < 6) add(g, i, 3.5, 0, i)
    else add(g, i - 6, 5.6, 2.2, i * 1.3)
  }

  const cloudFace = kit.face(1.15, 'grumpy', { eyes: 'dot' })
  cloudFace.position.set(0, 0.02, 0.62)
  const cloud = kit.group(kit.cloud(1.05, '#a98a78', { always: true }), cloudFace)
  cloud.visible = false
  a.root.add(cloud)

  let caught = 0, launches = 0, angle = 0, spin = 0, grumble = 0, bumps = 0, cloudAngle = 0, cloudK = 0
  const chest = new Vector3(), up = new Vector3(), x = new Vector3(), z = new Vector3(), away = new Vector3()
  const centre = w.point(RING[0], RING[1]), show = () => a.score(`${caught} / ${TOTAL}`)
  const end = () => a.finish(caught >= TOTAL ? 3 : caught >= 7 ? 2 : 1)
  show()
  a.hint(T.wait)
  a.countdown(60, end)
  geysers.onLaunch = () => {
    if (++launches === 1) a.hint(T.steer)
    else if (launches === 4 && caught < 11) a.hint()
  }

  const frame = (at: Vector3, seed: Vector3) => {
    w.shape.up(at, up)
    x.copy(seed).addScaledVector(up, -seed.dot(up)).normalize()
    z.crossVectors(x, up)
  }
  const SEED = new Vector3(0, 1, 0), turn = new Quaternion(), Y = new Vector3(0, 1, 0)

  return {
    update(dt: number) {
      const speed = a.time > 25 ? 3.5 : 5
      angle += (dt / speed) * Math.PI * 2
      spin += dt
      chest.copy(player.position).addScaledVector(player.up, 1)
      for (const p of prizes) {
        if (p.got < 0) continue
        if (p.got > 0) {
          p.got += dt * 4
          p.o.position.lerpVectors(p.from, chest, Math.min(1, p.got))
          p.o.scale.setScalar(Math.max(0.001, 1 - p.got * 0.8))
          if (p.got >= 1) {
            p.o.visible = false
            p.got = -1
          }
          continue
        }
        const top = geysers.tops[p.vent], s = angle + p.phase
        frame(top, SEED)
        p.o.position.copy(top).addScaledVector(up, p.h + Math.sin(spin * 2.2 + p.phase) * 0.16)
        if (p.orbit) p.o.position.addScaledVector(x, Math.cos(s) * p.orbit).addScaledVector(z, Math.sin(s) * p.orbit)
        p.o.quaternion.setFromUnitVectors(Y, up)
        p.o.children[0].quaternion.copy(turn.setFromAxisAngle(Y, p.orbit ? -s : spin * 1.5 + p.phase))
        // the ones between her and the camera shrink away instead of filling the screen
        p.o.scale.setScalar(Math.max(0.001, smooth(3, 7, p.o.position.distanceTo(a.camera.position))))
        if (p.o.position.distanceTo(chest) > 1.6) continue
        p.got = 0.001
        p.from.copy(p.o.position)
        caught++
        show()
        a.puff(p.o.position, COLORS[prizes.indexOf(p)] ?? '#ffd21f', 12)
        if (caught === TOTAL) {
          a.audio.play('quack')
          a.after(0.18, () => a.audio.play('quack', 1.25))
          end()
          return
        }
        a.audio.play('pop', 0.8 + caught * 0.09)
        if (caught === 11) {
          // the surprise guest, at a hill she is not standing on
          const near = geysers.tops.map((t, i) => ({ i, d: t.distanceTo(player.position) })).sort((m, n) => m.d - n.d)[1].i
          add(kit.group(duck(kit), kit.halo(3.4, '#ff8fc0')), near, 6, 2, 0)
          geysers.forced = near
          a.hint(T.duck)
          if (a.time > 45) a.countdown(15, end) // always enough time for the duck
          a.audio.play('quack')
          a.after(0.35, () => a.audio.play('quack', 1.2))
        }
        break
      }

      // a grumpy neighbour drifts by
      if (a.time > 22) {
        cloud.visible = true
        cloudK = Math.min(1, cloudK + dt * 0.7)
        cloudAngle += dt * 0.28
        frame(centre, SEED)
        cloud.position.copy(centre).addScaledVector(x, Math.cos(cloudAngle) * 4.7).addScaledVector(z, Math.sin(cloudAngle) * 4.7)
        w.stand(cloud, cloud.position, { h: 4 + Math.sin(spin * 1.4) * 0.25, face: a.camera.position })
        cloud.scale.setScalar(cloudK)
        cloudFace.update(dt)
        grumble -= dt
        if (grumble <= 0 && cloud.position.distanceTo(chest) < 1.45) {
          grumble = 4
          player.shove(away.subVectors(chest, cloud.position), 5)
          a.audio.play('squeak')
          a.puff(cloud.position, '#a98a78', 14)
          if (bumps++ % 3 === 0) a.toast(T.cloud)
        }
      }
    },
    dispose() {
      geysers.restart(7)
      geysers.onLaunch = undefined
      a.camera.fov = fov
      a.camera.updateProjectionMatrix()
    },
  }
}

export const socks: ActivityDef = {
  id: 'geysers',
  kind: 'surface',
  at: RING,
  title: { en: 'Sock Geysers', bg: 'Чорапени гейзери' },
  how: {
    en: 'I burped and all my socks flew out! Stand on a hill, wait for the burp and fly!',
    bg: 'Оригнах се и всичките ми чорапи изхвърчаха! Стъпи на могилка, изчакай оригването и полети!',
  },
  prompt: { en: 'Catch socks', bg: 'Лови чорапи' },
  controls: ['move', 'jump'],
  praise: [
    { en: 'One warm foot is better than none!', bg: 'По-добре един топъл крак, отколкото нито един!' },
    { en: 'So many socks! Some of them even match!', bg: 'Колко чорапи! Някои даже са чифт!' },
    { en: 'All the socks AND the duck! You fly like a burp!', bg: 'Всички чорапи И патенцето! Летиш като оригване!' },
  ],
  start,
}
