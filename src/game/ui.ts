import { drawFace, drawHeartling, type FaceStyle, type Mood } from '../art/face'
import { makeRng } from '../core/math'
import { getLang, type L, onLangChange, setLang, t } from '../core/i18n'
import { fullscreenKind, isFullscreen, onFullscreenChange, toggleFullscreen } from '../core/fullscreen'
import type { Audio } from '../core/audio'
import type { Input } from '../core/input'
import type { Pad } from '../core/pad'
import { save, writeSave, worldSave } from '../core/save'
import { META, SPREAD, WORLD_IDS, type WorldId } from '../worlds/meta'

export interface Speaker {
  name: L
  color: string
  face?: FaceStyle
  /** Pitch of the nonsense voice in Hz: 150 = huge planet, 300 = person, 550 = tiny thing. */
  voice?: number
}
export interface Line {
  who: Speaker
  text: L
  mood?: Mood
}
export const GIRL: Speaker = { name: { en: '{name}', bg: '{name}' }, color: '#ffd9b0', face: { eyes: 'dot', cheeks: '#ff9db0' }, voice: 390 }
export const WHATSIT: Speaker = { name: { en: 'Whatsit', bg: 'Каквосъм' }, color: '#c9399f', face: { eyes: 'dot' }, voice: 620 }

const INK = '#23202a'
const svg = (body: string, box = '0 0 32 32') => `<svg viewBox="${box}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
export const ICON = {
  heart: svg('<path fill="#f0668d" d="M16 9C14 3 4 3 4 11c0 7 10 10 12 17 2-7 12-10 12-17 0-8-10-8-12-2z"/><path d="M12 11v3M20 11v3M13 17c2 3 4 3 6 0"/>'),
  halfL: svg('<path fill="#f0668d" d="M16 9C14 3 4 3 4 11c0 7 10 10 12 17l-2-6 3-4-3-4z"/>'),
  halfR: svg('<path fill="#f0668d" d="M16 9C18 3 28 3 28 11c0 7-10 10-12 17l-2-6 3-4-3-4z"/>'),
  heartEmpty: svg('<path stroke-dasharray="3 4" d="M16 9C14 3 4 3 4 11c0 7 10 10 12 17 2-7 12-10 12-17 0-8-10-8-12-2z"/>'),
  gem: svg('<path fill="#5fc7dd" d="M9 5h14l6 8-13 15L3 13z"/><path d="M3 13h26M11 13l5 15 5-15-5-8z"/>'),
  gemEmpty: svg('<path stroke-dasharray="3 4" d="M9 5h14l6 8-13 15L3 13z"/>'),
  fruit: svg('<path fill="#c2278f" d="M9 16a6 6 0 1 0 .1 0M22 17a5.500 5.500 0 1 0 .1 0"/><path d="M9 16C10 9 15 5 21 4c0 5 1 9 1 13"/><path fill="#6fae3a" d="M21 4c4-2 7 0 8 2-3 2-6 1-8-2z"/>'),
  star: svg('<path fill="#ffd21f" d="M16 3l4 9 9 1-7 6 2 10-8-5-8 5 2-10-7-6 9-1z"/>'),
  starEmpty: svg('<path stroke-dasharray="3 4" d="M16 3l4 9 9 1-7 6 2 10-8-5-8 5 2-10-7-6 9-1z"/>'),
  map: svg('<path fill="#fff1b8" d="M3 7l8-3 10 4 8-3v20l-8 3-10-4-8 3z"/><path d="M11 4v20M21 8v20"/>'),
  book: svg('<path fill="#8fd0ef" d="M16 7C12 4 7 4 3 5v21c4-1 9-1 13 2 4-3 9-3 13-2V5c-4-1-9-1-13 2z"/><path d="M16 7v21"/>'),
  sound: svg('<path fill="#b7de8c" d="M4 12h6l8-7v22l-8-7H4z"/><path d="M22 11c3 3 3 7 0 10M26 7c5 5 5 13 0 18"/>'),
  mute: svg('<path fill="#ddd" d="M4 12h6l8-7v22l-8-7H4z"/><path d="M22 12l7 8M29 12l-7 8"/>'),
  full: svg('<path d="M4 12V4h8M20 4h8v8M28 20v8h-8M12 28H4v-8"/>'),
  unfull: svg('<path d="M12 4v8H4M28 12h-8V4M20 28v-8h8M4 20h8v8"/>'),
  share: svg('<path d="M11 12H7v16h18V12h-4M16 20V3M11 8l5-5 5 5"/>'),
  rocket: svg('<path fill="#f0668d" d="M16 3c6 5 7 12 5 19H11C9 15 10 8 16 3z"/><path fill="#ffd21f" d="M12 23l1 6 3-3 3 3 1-6"/><circle cx="16" cy="13" r="2.500" fill="#fff"/>'),
  close: svg('<path d="M7 7l18 18M25 7L7 25"/>'),
  retry: svg('<path d="M26 16a10 10 0 1 1-3-7M24 3v7h-7"/>'),
  hand: svg('<path fill="#ffd9b0" d="M12 28c-4-4-7-7-8-10 2-2 4 0 6 2V7c0-3 4-3 4 0v7c1-2 4-2 4 0 1-2 4-1 4 1 1-1 4-1 4 2 0 6-1 8-3 11z"/>'),
  up: svg('<path fill="#ffd21f" d="M16 4l10 12h-6v11h-8V16H6z"/>'),
  down: svg('<path fill="#8fd0ef" d="M16 28L6 16h6V5h8v11h6z"/>'),
}
export type IconName = keyof typeof ICON

const TXT = {
  title: { en: 'The Lost Hearts', bg: 'Изгубените сърца' },
  tagline: { en: 'a crayon adventure across the solar system', bg: 'приключение с пастели из Слънчевата система' },
  who: { en: 'What is your explorer called?', bg: 'Как се казва твоята откривателка?' },
  play: { en: 'Let’s fly!', bg: 'Да летим!' },
  resume: { en: 'Keep flying!', bg: 'Летим нататък!' },
  again: { en: 'New game', bg: 'Нова игра' },
  yes: { en: 'Yes, start again', bg: 'Да, отначало' },
  no: { en: 'No, go back', bg: 'Не, назад' },
  sure: { en: 'Really start again?', bg: 'Наистина ли започваме отначало?' },
  map: { en: 'Where shall we go?', bg: 'Накъде да летим?' },
  book: { en: 'Sticker book', bg: 'Албум със съкровища' },
  mapHint: { en: 'Pick a planet and the car drives itself.', bg: 'Избери планета и колата ще лети сама.' },
  next: { en: 'next', bg: 'нататък' },
  start: { en: 'Start!', bg: 'Старт!' },
  retry: { en: 'Again', bg: 'Пак' },
  done: { en: 'Done', bg: 'Готово' },
  leave: { en: 'Fly away', bg: 'Отлитаме' },
  quit: { en: 'Stop the game', bg: 'Спри играта' },
  sound: { en: 'Sound', bg: 'Звук' },
  full: { en: 'Full screen', bg: 'Цял екран' },
  unfull: { en: 'Leave full screen', bg: 'Изход от цял екран' },
  fullShare: { en: 'Tap Share in your browser', bg: 'Натисни „Споделяне“ в браузъра' },
  fullAdd: { en: 'Choose “Add to Home Screen”, then open the game from there.', bg: 'Избери „Добавяне към началния екран“ и отвори играта оттам.' },
  notYet: { en: 'Not visited yet', bg: 'Още не си била тук' },
} satisfies Record<string, L>

export type ControlHint = 'move' | 'jump' | 'go' | 'pointer' | 'use'
const HINTS: Record<ControlHint, { keys: L; text: L }> = {
  move: { keys: { en: '← ↑ ↓ →', bg: '← ↑ ↓ →' }, text: { en: 'move', bg: 'движение' } },
  jump: { keys: { en: 'Space', bg: 'Интервал' }, text: { en: 'jump', bg: 'скок' } },
  go: { keys: { en: 'Space', bg: 'Интервал' }, text: { en: 'action', bg: 'действие' } },
  use: { keys: { en: 'E', bg: 'E' }, text: { en: 'use', bg: 'използвай' } },
  pointer: { keys: { en: 'Mouse', bg: 'Мишка' }, text: { en: 'tap or drag', bg: 'натискай или влачи' } },
}

/** Pictures of the controller's parts, for `{A}`-style marks in hints. */
const PAD_ART: Record<string, string> = {
  L: '<i class="pad small"><i></i></i>', A: '<i class="gp a">A</i>', B: '<i class="gp b">B</i>', X: '<i class="gp x">X</i>', Y: '<i class="gp y">Y</i>', M: '<i class="gp m">≡</i>',
}
/** Text as HTML, with `{A}` turned into a picture of that button. */
const marks = (s: string) => esc(s).replace(/\{([LABXYM])\}/g, (_, k: string) => PAD_ART[k])
const PAD_HINTS: Record<ControlHint, string> = { move: 'L', jump: 'A', go: 'A', use: 'X', pointer: 'L' }

interface Layer {
  node: HTMLElement
  key?: (code: string) => void
  /** When it opened: the press that opened it must not also choose something. */
  since: number
  wait?: number
  sel?: HTMLElement
  /** Where the selection was, to find it again after a redraw. */
  at?: { x: number; y: number }
  /** The stick has been in the middle since it opened, so a push is meant for this menu. */
  ready?: boolean
  /** Set for the row of buttons at the top of the screen. */
  close?: () => void
}
const middle = (e: Element) => {
  const r = e.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (html) e.innerHTML = html
  return e
}
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

/** A scribbled ball with a face: used in dialogs, the map and the sticker book. */
export function drawPortrait(c: HTMLCanvasElement, who: { color: string; face?: FaceStyle }, mood: Mood, opts: { grey?: boolean; girl?: boolean; heart?: boolean; talk?: boolean; world?: string } = {}) {
  const g = c.getContext('2d')!, S = c.width, r = makeRng(7)
  g.clearRect(0, 0, S, S)
  g.save()
  g.scale(S / 256, S / 256)
  const col = opts.grey ? '#b9b7b5' : who.color
  if (opts.girl) {
    g.fillStyle = '#6b4334'
    g.strokeStyle = INK
    g.lineWidth = 5
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      g.beginPath()
      g.ellipse(128 + s * (92 + i * 22), 128 + i * 5, 14, 19, 0, 0, 7)
      g.fill()
      g.stroke()
    }
  }
  const R = opts.girl ? 84 : opts.world === 'saturn' ? 78 : 104
  const outline = () => {
    g.beginPath()
    if (opts.world === 'heart') {
      g.moveTo(128, 84)
      g.bezierCurveTo(112, 8, 14, 10, 16, 100)
      g.bezierCurveTo(18, 168, 100, 190, 128, 246)
      g.bezierCurveTo(156, 190, 238, 168, 240, 100)
      g.bezierCurveTo(242, 10, 144, 8, 128, 84)
    } else if (opts.world === 'banana') {
      g.moveTo(186, 8)
      g.bezierCurveTo(20, 40, 10, 216, 196, 250)
      g.bezierCurveTo(206, 246, 212, 236, 204, 226)
      g.bezierCurveTo(150, 176, 160, 80, 208, 30)
      g.bezierCurveTo(210, 14, 200, 6, 186, 8)
    } else {
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2, q = R + Math.sin(a * 3 + 1) * 2.5
        g.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q)
      }
    }
    g.closePath()
  }
  const ring = (from: number, to: number) => {
    for (const [w, c] of [[20, INK], [11, opts.grey ? '#d3d0cc' : '#f0668d']] as const) {
      g.lineWidth = w
      g.strokeStyle = c
      g.beginPath()
      g.ellipse(128, 132, 116, 34, -0.2, from, to)
      g.stroke()
    }
  }
  if (opts.world === 'saturn') ring(Math.PI, Math.PI * 2)
  g.save()
  outline()
  g.clip()
  g.fillStyle = '#fffdf6'
  g.fillRect(0, 0, 256, 256)
  g.globalAlpha = 0.6
  g.fillStyle = col
  g.fillRect(0, 0, 256, 256)
  g.globalAlpha = 0.55
  g.strokeStyle = col
  for (let i = -18; i < 40; i++) {
    g.lineWidth = 5 + r() * 6
    g.beginPath()
    g.moveTo(i * 9 + r() * 6, 0)
    g.lineTo(i * 9 + 60 + r() * 14, 256)
    g.stroke()
  }
  g.globalAlpha = 1
  if (opts.girl) {
    g.fillStyle = '#6b4334'
    g.beginPath()
    g.ellipse(128, 42, 92, 44, 0, 0, 7)
    g.fill()
  }
  g.restore()
  g.strokeStyle = INK
  g.lineWidth = 6
  outline()
  g.stroke()
  if (opts.world === 'saturn') ring(0, Math.PI)
  if (opts.world === 'cherry') {
    g.lineWidth = 7
    g.beginPath()
    g.moveTo(128, 30)
    g.quadraticCurveTo(134, 10, 160, 2)
    g.stroke()
    g.fillStyle = opts.grey ? '#d3d0cc' : '#6fae3a'
    g.lineWidth = 5
    g.beginPath()
    g.ellipse(186, 14, 28, 11, 0.2, 0, 7)
    g.fill()
    g.stroke()
  }
  const k = opts.world === 'banana' ? 0.24 : opts.world === 'saturn' ? 0.27 : 0.352
  g.translate((opts.world === 'banana' ? 112 : 128) - 256 * k, (opts.world === 'saturn' ? 106 : 124) - 188 * k)
  g.scale(k, k)
  drawFace(g, mood, who.face ?? { lashes: true }, opts.talk)
  g.restore()
  if (opts.heart) {
    g.save()
    g.translate(S * 0.64, S * 0.6)
    g.scale((S / 256) * 0.3, (S / 256) * 0.3)
    drawHeartling(g, '#f58fb0')
    g.restore()
  }
}

export class UI {
  readonly root = document.getElementById('ui')!
  private hud = el('div', 'hud')
  private counters = el('div', 'counters card')
  private quest = el('div', 'quest card')
  private buttons = el('div', 'buttons')
  private promptEl = el('div', 'prompt')
  private toasts = el('div', 'toasts')
  private bar = el('div', 'gamebar')
  private arrows = el('div', 'arrows')
  private touch = el('div', 'touchpad')
  private hintEl = el('div', 'hintline')
  private questData?: { world: WorldId; acts: { id: string; done: boolean }[]; gems: boolean[] }
  private barData: { score?: string; time?: number; hint?: L; title?: L } = {}
  private quitCb?: () => void
  onLeave?: () => void
  onMap?: () => void
  onBook?: () => void
  /** True while a dialog, card or menu is open. */
  modal = 0

  constructor(private input: Input, private audio: Audio) {
    this.root.append(this.arrows, this.hud, this.bar, this.toasts, this.promptEl, this.hintEl, this.touch)
    this.hud.append(this.counters, this.quest, this.buttons)
    this.hud.hidden = this.bar.hidden = true
    this.buildTouch()
    onLangChange(() => this.refresh())
    onLangChange(() => this.drawControls())
    onFullscreenChange(() => this.root.querySelectorAll<HTMLButtonElement>('.full').forEach((b) => this.drawFull(b)))
    input.onDevice(() => {
      this.drawControls()
      if (input.device !== 'pad') this.layers.at(-1)?.close?.()
    })
  }

  // --- HUD -------------------------------------------------------------------
  showHud(v: boolean) {
    this.hud.hidden = !v
    this.refresh()
  }
  setQuest(q?: { world: WorldId; acts: { id: string; done: boolean }[]; gems: boolean[] }) {
    this.questData = q
    this.refresh()
  }
  refresh() {
    this.counters.innerHTML = `<span>${ICON.heart}<b>${save.hearts}</b></span><span>${ICON.fruit}<b>${save.fruit}</b></span>`
    const q = this.questData
    this.quest.hidden = false
    if (q) {
      const halves = q.acts.map((a, i) => `<i>${a.done ? (i ? ICON.halfR : ICON.halfL) : ICON.heartEmpty}</i>`).join('')
      this.quest.innerHTML = `<b>${esc(t(META[q.world].name))}</b><span>${halves}</span><span>${q.gems.map((g) => `<i>${g ? ICON.gem : ICON.gemEmpty}</i>`).join('')}</span>`
    } else {
      const n = WORLD_IDS.filter((w) => save.worlds[w]?.restored).length
      this.quest.innerHTML = `<span><i>${ICON.heart}</i><b>${n} / ${WORLD_IDS.length}</b></span>`
    }
    this.buttons.replaceChildren(
      ...(q ? [this.button('rocket', TXT.leave, () => this.onLeave?.(), true)] : [this.button('map', TXT.map, () => this.onMap?.())]),
      this.button('book', TXT.book, () => this.onBook?.()),
      this.button(save.muted ? 'mute' : 'sound', TXT.sound, () => {
        save.muted = !save.muted
        writeSave()
        this.audio.setMuted(save.muted)
        this.audio.play('collect')
        this.refresh()
      }),
      ...this.fullButton(),
      this.langButton(),
    )
    this.bar.querySelector('button')?.remove()
    this.renderBar()
  }
  bump() {
    this.counters.classList.remove('bump')
    void this.counters.offsetWidth
    this.counters.classList.add('bump')
  }
  private button(icon: IconName, label: L, fn: () => void, wide = false) {
    const b = el('button', `ib${wide ? ' wide' : ''}`, ICON[icon] + (wide ? `<b>${esc(t(label))}</b>` : ''))
    b.title = t(label)
    b.setAttribute('aria-label', t(label))
    b.onclick = () => {
      b.blur()
      this.audio.start()
      this.audio.play('click')
      fn()
    }
    return b
  }
  /** The full screen switch, or nothing where it would not help. */
  private fullButton() {
    if (fullscreenKind === 'none') return []
    const b = this.button('full', TXT.full, () => (fullscreenKind === 'tip' ? this.fullTip() : void toggleFullscreen()))
    b.type = 'button'
    b.classList.add('full')
    this.drawFull(b)
    return [b]
  }
  private drawFull(b: HTMLButtonElement) {
    const on = isFullscreen()
    b.innerHTML = ICON[on ? 'unfull' : 'full']
    b.title = t(on ? TXT.unfull : TXT.full)
    b.setAttribute('aria-label', b.title)
  }
  /** iPhones only fill the screen when the game is opened from the home screen. */
  private fullTip() {
    const veil = el('div', 'veil')
    const card = el('div', 'panel card', `<h2>${esc(t(TXT.full))}</h2><p>${ICON.share} ${esc(t(TXT.fullShare))}</p><p>${esc(t(TXT.fullAdd))}</p>`)
    const ok = el('button', 'big main', esc(t(TXT.done)))
    card.append(ok)
    veil.append(card)
    const close = this.open(veil)
    const end = () => {
      off()
      close()
    }
    ok.onclick = end
    const off = this.keys((c) => ['Space', 'Enter', 'KeyE', 'Escape'].includes(c) && end())
  }
  private langButton() {
    const b = el('button', 'ib lang', getLang() === 'en' ? 'БГ' : 'EN')
    b.title = getLang() === 'en' ? 'Български' : 'English'
    b.onclick = () => {
      b.blur()
      save.lang = getLang() === 'en' ? 'bg' : 'en'
      writeSave()
      setLang(save.lang)
    }
    return b
  }

  prompt(text?: L) {
    const s = text ? `${this.input.device === 'pad' ? PAD_ART.X : '<kbd>E</kbd>'}${esc(t(text))}` : ''
    if (this.promptEl.dataset.s === s) return
    this.promptEl.dataset.s = s
    this.promptEl.innerHTML = s
    this.promptEl.classList.toggle('on', !!s)
  }
  private lines?: { keys: L; pad: L }
  controlsLine(keys?: L, pad = keys) {
    this.lines = keys && pad ? { keys, pad } : undefined
    this.drawControls()
  }
  private drawControls() {
    const l = this.lines
    this.hintEl.innerHTML = !l ? '' : this.input.device === 'pad' ? t(l.pad).split(' · ').map((s) => `<span>${marks(s)}</span>`).join(' · ') : esc(t(l.keys))
  }
  toast(text: L, icon?: IconName, vars?: Record<string, string | number>) {
    const e = el('div', 'toast card', `${icon ? ICON[icon] : ''}<b>${esc(t(text, vars))}</b>`)
    this.toasts.append(e)
    while (this.toasts.childElementCount > 3) this.toasts.firstElementChild!.remove()
    setTimeout(() => e.classList.add('out'), 2600)
    setTimeout(() => e.remove(), 3100)
  }
  /** Screen-edge pointers. x,y in -1..1; `edge` = off screen. */
  setArrows(list: { x: number; y: number; angle: number; edge: boolean; color: string; label: string }[]) {
    while (this.arrows.childElementCount < list.length) this.arrows.append(el('div', 'arrow', `<i>${svg('<path fill="currentColor" d="M28 16L10 5l5 11-5 11z"/>')}</i><b></b>`))
    ;[...this.arrows.children].forEach((c, i) => {
      const e = c as HTMLElement, a = list[i]
      e.hidden = !a
      if (!a) return
      e.style.transform = `translate(${((a.x + 1) / 2) * innerWidth}px, ${((1 - a.y) / 2) * innerHeight}px)`
      e.classList.toggle('edge', a.edge)
      e.classList.toggle('l', a.x < -0.6)
      e.classList.toggle('r', a.x > 0.6)
      const i0 = e.firstElementChild as HTMLElement
      i0.style.color = a.color
      i0.style.transform = `rotate(${a.angle}rad)`
      const b = e.lastElementChild as HTMLElement
      if (b.textContent !== a.label) b.textContent = a.label
    })
  }

  // --- activity bar ------------------------------------------------------------
  gameBar(on: boolean, quit?: () => void) {
    this.bar.hidden = !on
    this.quitCb = quit
    this.barData = {}
    this.bar.querySelector('button')?.remove()
    this.renderBar()
  }
  setBar(d: Partial<typeof this.barData>) {
    Object.assign(this.barData, d)
    this.renderBar()
  }
  private renderBar() {
    if (this.bar.hidden) {
      this.toasts.style.top = ''
      return
    }
    const d = this.barData
    const time = d.time === undefined ? '' : `<span class="time${d.time <= 5 ? ' low' : ''}">${Math.ceil(d.time)}</span>`
    const html = `${d.score !== undefined ? `<span class="score">${esc(d.score)}</span>` : ''}${time}${d.hint ? `<em>${marks(t(d.hint))}</em>` : ''}`
    let inner = this.bar.querySelector('.card') as HTMLElement | null
    if (!inner) {
      inner = el('div', 'card')
      this.bar.append(inner)
    }
    if (inner.dataset.s !== html) {
      inner.dataset.s = html
      inner.innerHTML = html
      inner.hidden = !html
    }
    // Keep the same button: a new one every frame could never be clicked.
    if (this.quitCb && !this.bar.querySelector('button')) this.bar.append(this.button('close', TXT.quit, () => this.quitCb?.()))
    // Pop-up messages go below the bar, however tall it is.
    this.toasts.style.top = `${Math.max(84, this.bar.offsetTop + this.bar.offsetHeight + 12)}px`
  }
  clearToasts() {
    this.toasts.replaceChildren()
  }

  // --- modal helpers -------------------------------------------------------------
  private open(node: HTMLElement) {
    // A dialog that was on its way replaces the row of buttons at the top.
    this.layers.at(-1)?.close?.()
    this.modal++
    this.root.classList.add('busy')
    this.input.locks++
    this.root.append(node)
    const layer: Layer = { node, since: performance.now() }
    this.layers.push(layer)
    return () => {
      node.remove()
      this.layers.splice(this.layers.indexOf(layer), 1)
      this.modal--
      this.root.classList.toggle('busy', this.modal > 0)
      this.input.locks--
    }
  }
  // --- controller in menus ---------------------------------------------------------
  private layers: Layer[] = []
  private dir = ''
  private wait = 0
  /** Lets the controller choose from the buttons at the top of the screen. */
  pickButton() {
    if (this.hud.hidden || this.layers.length) return
    const layer: Layer = { node: this.buttons, since: performance.now() }
    layer.close = () => {
      layer.sel?.classList.remove('sel')
      this.layers.splice(this.layers.indexOf(layer), 1)
      this.input.locks--
    }
    this.layers.push(layer)
    this.input.locks++
  }
  /** One step of controller input. Returns true when a menu took it, so the game must not. */
  pad(p: Pad, dt: number): boolean {
    const { left, right, held, hits } = p
    let dir = held.has('left') ? 'left' : held.has('right') ? 'right' : held.has('up') ? 'up' : held.has('down') ? 'down' : ''
    // A stick needs a clear push to start and a clear return to stop.
    if (!dir && left.length() > (this.dir ? 0.35 : 0.55)) dir = Math.abs(left.x) > Math.abs(left.y) ? (left.x < 0 ? 'left' : 'right') : left.y > 0 ? 'up' : 'down'
    this.wait -= dt
    const moved = !!dir && (dir !== this.dir || this.wait <= 0)
    if (moved) this.wait = dir !== this.dir ? 0.42 : 0.2
    this.dir = dir
    const layer = this.layers.at(-1)
    if (!layer) return false
    if (!dir) layer.ready = true
    const all = [...layer.node.querySelectorAll('button')].filter((b) => b.getClientRects().length > 0)
    if (!layer.sel || !all.includes(layer.sel as HTMLButtonElement)) {
      // First look, or the menu was redrawn: the marked one, the nearest to where we were, or the main button.
      const { at } = layer
      const far = (b: Element) => Math.hypot(middle(b).x - at!.x, middle(b).y - at!.y)
      layer.sel = all.find((b) => b.matches('.here')) ?? (at ? [...all].sort((a, b) => far(a) - far(b))[0] : all.find((b) => b.matches('.main')) ?? all[0])
    }
    if (performance.now() - layer.since > (layer.wait ?? 120)) {
      if (moved && layer.ready && layer.sel) {
        const from = middle(layer.sel), sx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0, sy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0
        let best = Infinity
        for (const b of all) {
          const m = middle(b), dx = m.x - from.x, dy = m.y - from.y, along = dx * sx + dy * sy, across = Math.abs(dx * sy) + Math.abs(dy * sx)
          if (b === layer.sel || along < 6 || across > along * 2.5 || along + across * 2 >= best) continue
          best = along + across * 2
          layer.sel = b
        }
        if (best < Infinity) {
          this.audio.play('click')
          layer.sel.scrollIntoView({ block: 'nearest' })
        }
      }
      const book = layer.node.querySelector('.bookcard'), scroll = held.has('up') ? 1 : held.has('down') ? -1 : left.y || right.y
      if (book && scroll) book.scrollTop -= scroll * 900 * dt
      if (hits.has('a') || hits.has('x')) {
        const b = layer.sel
        layer.close?.()
        // Dialogs without buttons, and the credits, move on by key.
        if (b && !layer.node.classList.contains('credits')) b.click()
        else layer.key?.('Enter')
        return true
      }
      if (hits.has('b') || (hits.has('menu') && layer.close)) {
        if (layer.close) layer.close()
        else layer.key?.('Escape')
        return true
      }
      if (hits.has('y')) layer.key?.('KeyM')
    }
    for (const b of all) b.classList.toggle('sel', b === layer.sel)
    if (layer.sel) layer.at = middle(layer.sel)
    return true
  }

  private keys(fn: (code: string) => void, wait = 120) {
    const layer = this.layers.at(-1)
    if (layer) {
      layer.key = fn
      layer.wait = wait
    }
    const h = (e: KeyboardEvent) => {
      if (e.repeat || document.activeElement instanceof HTMLInputElement) return
      fn(e.code)
    }
    // Wait a beat so the key that opened this does not also close it.
    const id = setTimeout(() => addEventListener('keydown', h), wait)
    return () => {
      clearTimeout(id)
      removeEventListener('keydown', h)
    }
  }

  /** Shows one speech bubble and resolves when the player moves on. With `options`, resolves to the picked index. */
  say(line: Line, options?: L[], onTalk?: (talking: boolean) => void): Promise<number> {
    return new Promise((resolve) => {
      const box = el('div', 'dialog')
      const canvas = el('canvas')
      canvas.width = canvas.height = 220
      const bubble = el('div', 'bubble card', `<h3>${esc(t(line.who.name))}</h3><p></p>`)
      const p = bubble.querySelector('p')!
      box.append(canvas, bubble)
      const close = this.open(box)
      const mood = line.mood ?? 'happy', girl = line.who === GIRL
      let full = t(line.text), shown = 0, done = false
      const portrait = (talk: boolean) => drawPortrait(canvas, line.who, mood, { girl, talk, world: WORLD_IDS.find((id) => META[id].name.en === line.who.name.en) })
      portrait(false)
      onTalk?.(true)
      const finishTyping = () => {
        if (done) return
        done = true
        shown = full.length
        p.textContent = full
        portrait(false)
        onTalk?.(false)
        if (options) {
          const row = el('div', 'options')
          options.forEach((o, i) => {
            const b = el('button', 'big', `<kbd>${i + 1}</kbd>${esc(t(o))}`)
            b.onclick = (e) => {
              e.stopPropagation()
              end(i)
            }
            row.append(b)
          })
          bubble.append(row)
        } else bubble.append(el('span', 'more', `${esc(t(TXT.next))} ▸`))
      }
      const timer = setInterval(() => {
        if (done) return
        shown += 1
        p.textContent = full.slice(0, shown)
        if (shown % 3 === 0 && /\p{L}/u.test(full[shown] ?? '')) {
          this.audio.babble(line.who.voice ?? 260, full.charCodeAt(shown))
          portrait(Math.floor(shown / 3) % 2 === 0)
        }
        if (shown >= full.length) finishTyping()
      }, 24)
      const offLang = onLangChange(() => {
        full = t(line.text)
        bubble.querySelector('h3')!.textContent = t(line.who.name)
        if (done) p.textContent = full
      })
      const end = (i: number) => {
        clearInterval(timer)
        offKeys()
        offLang()
        this.audio.play('click')
        close()
        resolve(i)
      }
      const advance = () => (done ? !options && end(0) : finishTyping())
      box.onclick = advance
      const offKeys = this.keys((code) => {
        if (options && done && /^Digit[1-9]$/.test(code) && Number(code[5]) <= options.length) end(Number(code[5]) - 1)
        else if (['Space', 'Enter', 'KeyE', 'Escape'].includes(code)) advance()
      })
    })
  }

  /** "How to play" card before an activity. Resolves true for start, false for no thanks. */
  introCard(o: { title: L; how: L; controls: ControlHint[]; pad?: ControlHint[]; best?: number }): Promise<boolean> {
    return new Promise((resolve) => {
      const veil = el('div', 'veil')
      // on a touch screen, show the on-screen buttons instead of the keys
      const pad: Partial<Record<ControlHint, string>> = { move: '<i class="pad"><i></i></i>', jump: `<i class="pad">${ICON.up}</i>`, go: `<i class="pad">${ICON.hand}</i>`, use: `<i class="pad">${ICON.hand}</i>` }
      const key = (c: ControlHint) => (this.input.touch ? pad[c] ?? `<kbd>${esc(t({ en: 'Finger', bg: 'Пръст' }))}</kbd>` : `<kbd>${esc(t(HINTS[c].keys))}</kbd>`)
      const hints = () => {
        const { device } = this.input, tap = o.controls.includes('pointer')
        // Nobody taps with a controller: games played by tapping are played with the stick and A.
        if (device === 'pad') return (o.pad ?? (tap ? (['move', 'go'] as const) : o.controls)).map((c) => `<span>${PAD_ART[PAD_HINTS[c]]}${esc(t(HINTS[c].text))}</span>`).join('')
        return (device === 'touch' && tap ? (['pointer'] as const) : o.controls).map((c) => `<span>${key(c)}${esc(t(HINTS[c].text))}</span>`).join('')
      }
      const stars = o.best ? `<div class="stars">${[1, 2, 3].map((n) => (n <= o.best! ? ICON.star : ICON.starEmpty)).join('')}</div>` : ''
      const card = el('div', 'panel card', `<h2>${esc(t(o.title))}</h2>${stars}<p>${esc(t(o.how))}</p><div class="hints">${hints()}</div>`)
      const offDevice = this.input.onDevice(() => (card.querySelector('.hints')!.innerHTML = hints()))
      const go = el('button', 'big main', esc(t(TXT.start)))
      const row = el('div', 'options')
      row.append(this.button('close', TXT.quit, () => end(false)), go)
      card.append(row)
      veil.append(card)
      const close = this.open(veil)
      const end = (ok: boolean) => {
        off()
        offDevice()
        close()
        this.audio.play(ok ? 'pop' : 'click')
        resolve(ok)
      }
      go.onclick = () => end(true)
      const off = this.keys((c) => (['Space', 'Enter', 'KeyE'].includes(c) ? end(true) : c === 'Escape' && end(false)))
    })
  }
  resultCard(o: { title: L; stars: number; text: L; first: boolean }): Promise<'again' | 'done'> {
    return new Promise((resolve) => {
      const veil = el('div', 'veil')
      const card = el('div', 'panel card', `<h2>${esc(t(o.title))}</h2><div class="stars big">${[1, 2, 3].map((n) => (n <= o.stars ? ICON.star : ICON.starEmpty)).join('')}</div>${o.first ? `<div class="reward">${ICON.halfL}</div>` : ''}<p>${esc(t(o.text))}</p>`)
      const row = el('div', 'options')
      const again = el('button', 'big', `${ICON.retry}${esc(t(TXT.retry))}`), ok = el('button', 'big main', esc(t(TXT.done)))
      row.append(again, ok)
      card.append(row)
      veil.append(card)
      const close = this.open(veil)
      const end = (r: 'again' | 'done') => {
        off()
        close()
        resolve(r)
      }
      again.onclick = () => end('again')
      ok.onclick = () => end('done')
      // Someone still busy pressing must get to see the stars.
      const off = this.keys((c) => (['Space', 'Enter', 'KeyE', 'Escape'].includes(c) ? end('done') : c === 'KeyR' && end('again')), 800)
    })
  }

  /** Space map laid out like the drawing. Resolves to the chosen world. */
  map(at: { x: number; z: number; near?: WorldId }): Promise<WorldId | undefined> {
    return new Promise((resolve) => {
      const veil = el('div', 'veil')
      const card = el('div', 'panel card mapcard', `<h2>${esc(t(TXT.map))}</h2><p>${esc(t(TXT.mapHint))}</p>`)
      const sheet = el('div', 'sheet')
      const X = (x: number) => ((x / SPREAD + 178) / 356) * 100, Y = (z: number) => ((z / SPREAD + 160) / 366) * 100
      for (const id of WORLD_IDS) {
        const m = META[id], s = save.worlds[id]
        const b = el('button', `spot${s?.restored ? ' ok' : ''}`)
        const c = el('canvas')
        c.width = c.height = 160
        drawPortrait(c, { color: m.color, face: { lashes: true } }, s?.restored ? 'happy' : 'sad', { grey: !s?.restored, heart: s?.restored, world: id })
        const size = 7 + m.size * 0.38
        b.style.cssText = `left:${X(m.pos[0])}%;top:${Y(m.pos[2])}%;--s:${size}vmin`
        b.append(c, el('b', '', esc(t(m.name))))
        b.onclick = () => end(id)
        sheet.append(b)
      }
      // The controller starts at the planet the car is closest to.
      const far = (id: WorldId) => Math.hypot(META[id].pos[0] - at.x, META[id].pos[2] - at.z)
      sheet.children[WORLD_IDS.indexOf(at.near ?? [...WORLD_IDS].sort((a, b) => far(a) - far(b))[0])].classList.add('here')
      const me = el('div', 'me', ICON.rocket)
      me.style.cssText = `left:${X(at.x)}%;top:${Y(at.z)}%`
      sheet.append(me)
      card.append(sheet, this.button('close', TXT.done, () => end()))
      veil.append(card)
      const close = this.open(veil)
      const end = (id?: WorldId) => {
        off()
        close()
        resolve(id)
      }
      const off = this.keys((c) => ['Escape', 'KeyM'].includes(c) && end())
    })
  }

  book(gemNames: (id: WorldId) => { name: L; acts: { id: string; title: L }[] } | undefined): Promise<void> {
    return new Promise((resolve) => {
      const veil = el('div', 'veil')
      const card = el('div', 'panel card bookcard', `<h2>${esc(t(TXT.book))}</h2>`)
      const grid = el('div', 'grid')
      for (const id of WORLD_IDS) {
        const m = META[id], s = worldSave(id), info = gemNames(id)
        const page = el('div', `page${s.visited ? '' : ' off'}`)
        const c = el('canvas')
        c.width = c.height = 160
        drawPortrait(c, { color: m.color, face: { lashes: true } }, s.restored ? 'joy' : 'sad', { grey: !s.restored, heart: s.restored, world: id })
        page.append(c)
        const acts = (info?.acts ?? []).map((a) => `<div class="row"><small>${esc(t(a.title))}</small><span>${[1, 2, 3].map((n) => (n <= (s.stars[a.id] ?? 0) ? ICON.star : ICON.starEmpty)).join('')}</span></div>`).join('')
        page.append(el('div', '', `<b>${esc(t(m.name))}</b>${s.visited ? `${acts}<div class="row"><small>${info ? esc(t(info.name)) : ''}</small><span>${s.gems.map((g) => (g ? ICON.gem : ICON.gemEmpty)).join('')}</span></div>` : `<small>${esc(t(TXT.notYet))}</small>`}`))
        grid.append(page)
      }
      card.append(grid, this.button('close', TXT.done, () => end()))
      veil.append(card)
      const close = this.open(veil)
      const end = () => {
        off()
        close()
        resolve()
      }
      const off = this.keys((c) => ['Escape', 'Enter', 'Space'].includes(c) && end())
    })
  }

  /** Title screen. Resolves to 'new' or 'resume'. */
  title(): Promise<'new' | 'resume'> {
    return new Promise((resolve) => {
      const wrap = el('div', 'title')
      const close = this.open(wrap)
      let confirming = false
      const draw = () => {
        const has = save.started
        const old = (wrap.querySelector('input') as HTMLInputElement | null)?.value ?? save.name
        wrap.replaceChildren()
        const langs = el('div', 'langs')
        for (const [code, label] of [['en', 'English'], ['bg', 'Български']] as const) {
          const b = el('button', `big${getLang() === code ? ' main' : ''}`, label)
          b.onclick = () => {
            this.audio.start()
            save.lang = code
            writeSave()
            setLang(code)
          }
          langs.append(b)
        }
        langs.append(...this.fullButton())
        let n = 0
        const title = t(TXT.title).split(' ').map((w) => `<i>${[...w].map((c) => `<span class="c${n % 3}" style="--i:${n++}">${c}</span>`).join('')}</i>`).join(' ')
        wrap.append(el('div', 'logo', `<h1>${title}</h1><p>${esc(t(TXT.tagline))}</p>`))
        const form = el('form', 'card panel')
        const input = el('input')
        input.maxLength = 16
        input.value = old
        input.autocomplete = 'off'
        input.setAttribute('aria-label', t(TXT.who))
        const label = el('label', '', `<span>${esc(t(TXT.who))}</span>`)
        label.append(input)
        const go = el('button', 'big main huge', esc(t(has ? TXT.resume : TXT.play)))
        const finish = (mode: 'new' | 'resume') => {
          save.name = input.value.trim().slice(0, 16)
          offLang()
          this.audio.start()
          this.audio.play('magic')
          close()
          resolve(mode)
        }
        form.onsubmit = (e) => {
          e.preventDefault()
          finish(has ? 'resume' : 'new')
        }
        form.append(label, go)
        if (has) {
          // After "New game", the same spot says "No", so an impatient double tap changes nothing.
          const ask = (label: L, fn: () => void) => {
            const b = el('button', 'plain', esc(t(label)))
            b.type = 'button'
            b.onclick = fn
            return b
          }
          const set = (v: boolean) => () => {
            confirming = v
            draw()
          }
          if (confirming) {
            const no = ask(TXT.no, set(false))
            no.classList.add('here')
            form.append(no, el('span', 'sure', esc(t(TXT.sure))), ask(TXT.yes, () => finish('new')))
          } else form.append(ask(TXT.again, set(true)))
        }
        wrap.append(form, ...(confirming ? [] : [langs]))
      }
      const offLang = onLangChange(draw)
      draw()
    })
  }

  credits(o: { img: string; lines: L[]; button: L }): Promise<void> {
    return new Promise((resolve) => {
      const veil = el('div', 'veil credits')
      const pic = el('div', 'polaroid', `<img alt="" src="${o.img}">`)
      const card = el('div', 'panel card', o.lines.map((l, i) => (i ? `<p>${esc(t(l))}</p>` : `<h2>${esc(t(l))}</h2>`)).join(''))
      const b = el('button', 'big main', esc(t(o.button)))
      card.append(b)
      veil.append(pic, card)
      const close = this.open(veil)
      const end = () => {
        off()
        close()
        resolve()
      }
      b.onclick = end
      // Hurrying through the last dialog must not skip the drawing.
      const from = performance.now() + 3000
      const off = this.keys((c) => performance.now() > from && ['Space', 'Enter', 'KeyE', 'Escape'].includes(c) && end())
    })
  }

  // --- touch controls ----------------------------------------------------------
  private buildTouch() {
    const stick = el('div', 'stick', '<i></i>'), nub = stick.firstElementChild as HTMLElement
    let id = -1
    const move = (e: PointerEvent) => {
      const r = stick.getBoundingClientRect(), R = r.width / 2
      let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R
      const l = Math.hypot(x, y)
      if (l > 1) {
        x /= l
        y /= l
      }
      nub.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`
      this.input.setStick(Math.abs(x) < 0.15 ? 0 : x, Math.abs(y) < 0.15 ? 0 : -y)
    }
    stick.onpointerdown = (e) => {
      id = e.pointerId
      stick.setPointerCapture(id)
      move(e)
    }
    stick.onpointermove = (e) => e.pointerId === id && move(e)
    stick.onpointerup = stick.onpointercancel = () => {
      id = -1
      nub.style.transform = ''
      this.input.setStick(0, 0)
    }
    const btn = (cls: string, icon: IconName, b: 'jump' | 'use' | 'sink') => {
      const e = el('button', `tb ${cls}`, ICON[icon])
      e.onpointerdown = (ev) => {
        ev.preventDefault()
        this.audio.start()
        this.input.press(b)
      }
      e.onpointerup = e.onpointercancel = e.onpointerleave = () => this.input.release(b)
      return e
    }
    this.touch.append(stick, btn('jump', 'up', 'jump'), btn('use', 'hand', 'use'), btn('sink', 'down', 'sink'))
  }
  /** Which touch controls to show: 'space', 'walk', 'pointer' or 'none'. */
  touchMode(mode: 'space' | 'walk' | 'pointer' | 'none') {
    this.touch.dataset.mode = mode
  }
}
