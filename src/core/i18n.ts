export type Lang = 'en' | 'bg'

/** Every piece of player-facing text is one of these. Both languages are required by the type. */
export interface L {
  en: string
  bg: string
}

let lang: Lang = 'en'
let playerName = ''
const listeners = new Set<() => void>()

export function getLang(): Lang {
  return lang
}

export function setLang(next: Lang) {
  lang = next
  document.documentElement.lang = next
  listeners.forEach((fn) => fn())
}

export function setPlayerName(name: string) {
  playerName = name
}

/** Translate. `{name}` becomes the explorer's name; other `{keys}` come from `vars`. */
export function t(text: L, vars: Record<string, string | number> = {}): string {
  const all: Record<string, string | number> = { name: playerName || (lang === 'bg' ? 'Звездичка' : 'Starry'), ...vars }
  return text[lang].replace(/\{(\w+)\}/g, (whole, key) => (key in all ? String(all[key]) : whole))
}

export function onLangChange(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
