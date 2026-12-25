import type { WorldDef } from '../../game/api'
import { GIRL } from '../../game/ui'
import { build } from './build'
import { paint } from './ground'
import { herd } from './herd'
import { apple, C, weld } from './models'
import { puzzle } from './puzzle'
import { EARTH, T } from './text'

const world: WorldDef = {
  id: 'earth',
  radius: 17,
  paint,
  sky: { paper: '#fdf9f0', scribble: '#a9d3ef', amount: 0.45 },
  face: { at: [14, 0], width: 56, lashes: true, cheeks: C.cheek },
  speaker: EARTH,
  tune: { bpm: 104, root: 60, scale: 'major', lead: 'toybox', drums: 'soft', melody: '0 . 2 4 . 2 4 . 5 . 4 2 - . . . 1 . 3 5 . 3 5 . 4 . 2 0 - . . .', bass: '0 3 4 0' },
  land: [6, 31],
  treat: { name: T.apple, build: apple },
  gem: { name: T.gem, color: '#58c4e6' },
  arrival: [
    { who: EARTH, mood: 'sad', text: T.arrive1 },
    { who: EARTH, mood: 'sad', text: T.arrive2 },
    { who: GIRL, text: T.arrive3 },
  ],
  restored: [
    { who: EARTH, mood: 'joy', text: T.restored1 },
    { who: EARTH, mood: 'happy', text: T.restored2 },
  ],
  chatter: { before: T.before, after: T.after },
  activities: [herd, puzzle],
  build,
  spaceExtras(kit, r) {
    const sky = kit.group(), puffs = weld(...kit.cloud(r * 0.2).children as never[])
    const spots: [number, number, number][] = [[0.75, 0.75, 0.85], [-1.05, 0.15, 0.85], [0.9, -0.5, -0.95], [-0.5, 0.8, -1]]
    sky.add(kit.many(puffs, 4, '#ffffff', (i, o) => {
      o.position.set(...spots[i]).multiplyScalar(r * 0.92)
      o.lookAt(o.position.x * 2, o.position.y * 2, o.position.z * 2)
    }, { always: true }))
    const moon = kit.group(kit.ball(r * 0.17, '#fbeeb8', { always: true }), kit.face(r * 0.3, 'sleepy', { cheeks: C.cheek }, r * 0.175)), orbit = kit.group(moon)
    return {
      object: kit.group(sky, orbit),
      update(_dt, t) {
        sky.rotation.y = Math.sin(t * 0.1) * 0.25
        const a = t * 0.14 + 0.9
        moon.position.set(Math.sin(a) * r * 1.55, r * 0.45 + Math.sin(a * 2) * r * 0.12, Math.cos(a) * r * 1.55)
        moon.rotation.y = Math.sin(a) * 0.6
      },
    }
  },
}
export default world
