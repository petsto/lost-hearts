import { Vector2 } from 'three'
import { clamp } from './math'

export type Button = 'left' | 'right' | 'up' | 'down' | 'jump' | 'use' | 'sink' | 'map' | 'back' | 'hint'
/** 'go' = jump OR use OR tap on the big button. The one-button-game button. */
export type AnyButton = Button | 'go'
/** What the player used last; decides which buttons the hints show. */
export type Device = 'keys' | 'touch' | 'pad'

const KEYS: Record<string, Button> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyE: 'use', Enter: 'use', ShiftLeft: 'sink', ShiftRight: 'sink', KeyC: 'sink', KeyM: 'map', Escape: 'back', KeyH: 'hint',
}

export class Input {
  /** Movement: x right, y up/forward, each -1..1. */
  readonly axis = new Vector2()
  /** Pointer in -1..1 screen space (y up). `pressed`/`released` last one frame; dx/dy are pixels moved this frame while down. */
  readonly pointer = { x: 0, y: 0, down: false, pressed: false, released: false, dx: 0, dy: 0 }
  /** While above 0, gameplay sees no input (dialogs, cutscenes). */
  locks = 0
  device: Device = 'keys'
  /** A controller's sticks: `padStick` also feeds `axis`; `look` turns the camera. x right, y up. */
  readonly padStick = new Vector2()
  readonly look = new Vector2()
  private watchers = new Set<() => void>()
  private heldSet = new Set<Button>()
  private hits = new Set<Button>()
  private stick = new Vector2()
  onFirstGesture?: () => void

  constructor(private el: HTMLElement) {
    const typing = () => document.activeElement instanceof HTMLInputElement
    addEventListener('keydown', (e) => {
      const b = KEYS[e.code]
      if (typing() || e.metaKey || e.ctrlKey) return
      this.setDevice('keys')
      if (!b) return
      e.preventDefault()
      this.onFirstGesture?.()
      if (!e.repeat) this.press(b)
    })
    addEventListener('keyup', (e) => {
      const b = KEYS[e.code]
      if (b) this.release(b)
    })
    addEventListener('blur', () => this.heldSet.clear())
    const move = (e: PointerEvent) => {
      this.pointer.x = (e.clientX / innerWidth) * 2 - 1
      this.pointer.y = -(e.clientY / innerHeight) * 2 + 1
    }
    const coarse = matchMedia('(pointer: coarse)').matches
    addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') this.setDevice('touch')
      else if (this.device === 'pad') this.setDevice(coarse ? 'touch' : 'keys')
    }, true)
    let lx = 0, ly = 0, active = -1
    el.addEventListener('pointerdown', (e) => {
      this.onFirstGesture?.()
      if (active !== -1) return
      active = e.pointerId
      move(e)
      lx = e.clientX
      ly = e.clientY
      this.pointer.down = this.pointer.pressed = true
    })
    addEventListener('pointermove', (e) => {
      if (active !== -1 && e.pointerId !== active) return
      if (active === -1 && e.target !== el) return
      move(e)
      if (this.pointer.down) {
        this.pointer.dx += e.clientX - lx
        this.pointer.dy += e.clientY - ly
        lx = e.clientX
        ly = e.clientY
      }
    })
    const up = (e: PointerEvent) => {
      if (e.pointerId !== active) return
      active = -1
      this.pointer.down = false
      this.pointer.released = true
    }
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    addEventListener('contextmenu', (e) => e.preventDefault())
    if (coarse) this.setDevice('touch')
  }
  setDevice(d: Device) {
    if (d === this.device) return
    this.device = d
    document.body.classList.toggle('touch', d === 'touch')
    document.body.classList.toggle('gamepad', d === 'pad')
    for (const fn of [...this.watchers]) fn()
  }
  onDevice(fn: () => void) {
    this.watchers.add(fn)
    return () => void this.watchers.delete(fn)
  }
  get touch() {
    return this.device === 'touch'
  }
  press(b: Button) {
    // A key that closes a dialog must not also jump or fly away.
    if (this.locked) return
    this.heldSet.add(b)
    this.hits.add(b)
  }
  release(b: Button) {
    this.heldSet.delete(b)
  }
  setPad(left: Vector2, right: Vector2) {
    this.padStick.copy(left)
    this.look.copy(right)
  }
  setStick(x: number, y: number) {
    this.stick.set(x, y)
  }
  get locked() {
    return this.locks > 0
  }
  held(b: AnyButton) {
    if (this.locked) return false
    return b === 'go' ? this.heldSet.has('jump') || this.heldSet.has('use') : this.heldSet.has(b)
  }
  /** True only on the frame the button went down. */
  pressed(b: AnyButton) {
    if (this.locked) return false
    return b === 'go' ? this.hits.has('jump') || this.hits.has('use') : this.hits.has(b)
  }
  begin() {
    const h = (b: Button) => (this.heldSet.has(b) ? 1 : 0)
    if (this.locked) {
      this.axis.set(0, 0)
      this.padStick.set(0, 0)
      this.look.set(0, 0)
    } else {
      this.axis.set(clamp(h('right') - h('left') + this.stick.x + this.padStick.x, -1, 1), clamp(h('up') - h('down') + this.stick.y + this.padStick.y, -1, 1))
      if (this.axis.lengthSq() > 1) this.axis.normalize()
    }
  }
  end() {
    this.hits.clear()
    this.pointer.pressed = this.pointer.released = false
    this.pointer.dx = this.pointer.dy = 0
  }
}
