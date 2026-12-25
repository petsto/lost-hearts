import { Group } from 'three'
import { bananaWorld, heartWorld } from '../art/shape'
import type { ActivityDef, WorldDef } from '../game/api'
import { hashString } from '../core/math'
import { META, WORLD_IDS, type WorldId } from './meta'

const files = import.meta.glob<{ default: WorldDef }>('./*/index.ts')
export const worlds = {} as Record<WorldId, WorldDef>

/** A plain ball, so the game still runs when a world fails to load. */
function placeholder(id: WorldId): WorldDef {
  const m = META[id], text = { en: 'Hello!', bg: 'Здравей!' }
  const speaker = { name: m.name, color: m.color, face: { lashes: true }, voice: 170 }
  const act = (n: number): ActivityDef => ({
    id: `a${n}`, title: text, how: text, controls: ['move'], at: [40, n * 90], kind: 'surface', praise: [text, text, text],
    start: (a) => {
      a.after(1, () => a.finish(3))
      return { update() {} }
    },
  })
  return {
    id, radius: 15, shape: id === 'heart' ? () => heartWorld(16) : id === 'banana' ? () => bananaWorld(10) : undefined, sky: { paper: '#fdf9f0', scribble: m.color, amount: 0.3 }, face: { at: [25, 0] }, speaker,
    paint(p) {
      p.fill(m.color)
      for (let i = 0; i < 5; i++) p.blob({ lat: -50 + i * 26, lon: 70 + i * 74, r: 17, color: '#fff3d0', seed: hashString(id) % 97 })
    },
    tune: { bpm: 100, root: 60, scale: 'penta', melody: '0 . 2 . 4 . 2 .', bass: '0 0 3 4' },
    land: [75, 180], treat: { name: text, build: (k) => k.ball(0.35, m.color, { always: true }) }, gem: { name: text, color: '#5fc7dd' },
    arrival: [{ who: speaker, text }], restored: [{ who: speaker, text }], chatter: { before: [text], after: [text] },
    activities: [act(1), act(2)], build() {}, spaceExtras: () => ({ object: new Group() }),
  }
}

/** Loads every world module; `only` loads a single one, which keeps development of worlds independent. */
export async function loadWorlds(only?: WorldId) {
  await Promise.all(
    WORLD_IDS.map(async (id) => {
      worlds[id] = placeholder(id)
      const load = files[`./${id}/index.ts`]
      if (!load || (only && only !== id)) return
      try {
        worlds[id] = (await load()).default
      } catch (e) {
        console.error(`World "${id}" failed to load`, e)
      }
    }),
  )
}
