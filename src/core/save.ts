import type { Lang } from './i18n'
import { WORLD_IDS, type WorldId } from '../worlds/meta'

export interface WorldSave {
  visited: boolean
  restored: boolean
  /** Best stars per activity id. */
  stars: Record<string, number>
  gems: [boolean, boolean, boolean]
}
export interface Save {
  v: 1
  lang: Lang
  name: string
  started: boolean
  hearts: number
  fruit: number
  muted: boolean
  finale: boolean
  worlds: Partial<Record<WorldId, WorldSave>>
}
const KEY = 'lost-hearts-save'
const fresh = (): Save => ({ v: 1, lang: navigator.language.startsWith('bg') ? 'bg' : 'en', name: '', started: false, hearts: 0, fruit: 0, muted: false, finale: false, worlds: {} })

/** Keep only what makes sense, so a damaged save can never break the game. */
function clean(raw: Record<string, unknown>): Partial<Save> {
  const base = fresh(), out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(base)) if (typeof raw[k] === typeof v && raw[k] !== null) out[k] = raw[k]
  if (out.lang !== 'en' && out.lang !== 'bg') out.lang = base.lang
  const worlds: Save['worlds'] = {}
  for (const id of WORLD_IDS) {
    const w = (out.worlds as Record<string, Partial<WorldSave>> | undefined)?.[id]
    if (!w || typeof w !== 'object') continue
    const stars = Object.entries(w.stars ?? {}).filter(([, n]) => typeof n === 'number')
    worlds[id] = { visited: !!w.visited, restored: !!w.restored, stars: Object.fromEntries(stars), gems: [0, 1, 2].map((i) => !!w.gems?.[i as 0]) as WorldSave['gems'] }
  }
  return { ...out, worlds }
}

export const save: Save = fresh()
let persist = true
export function loadSave(ephemeral: boolean) {
  persist = !ephemeral
  if (ephemeral) return
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (raw?.v === 1) Object.assign(save, clean(raw))
  } catch {
    // A broken or blocked save just means a new game.
  }
}
export function writeSave() {
  if (!persist) return
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch {
    // Private mode: play on without saving.
  }
}
export function resetSave() {
  const { lang, muted } = save
  Object.assign(save, fresh(), { lang, muted })
  writeSave()
}
export function worldSave(id: WorldId): WorldSave {
  return (save.worlds[id] ??= { visited: false, restored: false, stars: {}, gems: [false, false, false] })
}
