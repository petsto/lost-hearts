import type { L } from '../core/i18n'

export const WORLD_IDS = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'heart', 'banana', 'cherry'] as const
export type WorldId = (typeof WORLD_IDS)[number]

export interface WorldMeta {
  name: L
  /** Main crayon colour, used for the map, wipes and dialog portraits. */
  color: string
  /** Where it floats in space, and how big it is there. */
  pos: [number, number, number]
  size: number
}
/** How far apart the planets are. 1 = snug, like in the drawing. */
export const SPREAD = 1.25
/** Space layout. Owned by the core, so worlds never overlap. SPREAD is applied to `pos` below, except for the height. */
export const META: Record<WorldId, WorldMeta> = {
  sun: { name: { en: 'The Sun', bg: 'Слънцето' }, color: '#ffd21f', pos: [0, 0, 0], size: 30 },
  mercury: { name: { en: 'Mercury', bg: 'Меркурий' }, color: '#b59a86', pos: [58, 6, 30], size: 8 },
  venus: { name: { en: 'Venus', bg: 'Венера' }, color: '#f2a65a', pos: [-52, -5, 66], size: 11 },
  earth: { name: { en: 'Earth', bg: 'Земята' }, color: '#3b8fd1', pos: [22, 2, 108], size: 14 },
  mars: { name: { en: 'Mars', bg: 'Марс' }, color: '#e9806e', pos: [102, -8, 84], size: 10 },
  jupiter: { name: { en: 'Jupiter', bg: 'Юпитер' }, color: '#f3a043', pos: [-120, 4, 118], size: 24 },
  saturn: { name: { en: 'Saturn', bg: 'Сатурн' }, color: '#e8c66a', pos: [148, 8, -34], size: 18 },
  uranus: { name: { en: 'Uranus', bg: 'Уран' }, color: '#7fd4d2', pos: [54, -6, -128], size: 13 },
  neptune: { name: { en: 'Neptune', bg: 'Нептун' }, color: '#3f63c9', pos: [-86, 8, -116], size: 14 },
  heart: { name: { en: 'Heart Planet', bg: 'Планета Сърце' }, color: '#c92fa0', pos: [68, 14, 150], size: 11 },
  banana: { name: { en: 'Banana Planet', bg: 'Планета Банан' }, color: '#ffd93b', pos: [-34, 16, 172], size: 9 },
  cherry: { name: { en: 'Cherry Planet', bg: 'Планета Череша' }, color: '#b3279a', pos: [-138, -4, 8], size: 10 },
}
for (const m of Object.values(META)) m.pos = [m.pos[0] * SPREAD, m.pos[1], m.pos[2] * SPREAD]
