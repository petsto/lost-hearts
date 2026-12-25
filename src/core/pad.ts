import { Vector2 } from 'three'

export type PadButton = 'a' | 'b' | 'x' | 'y' | 'menu' | 'up' | 'down' | 'left' | 'right'
/** Where the "standard" layout keeps each button. */
const INDEX: Record<PadButton, number> = { a: 0, b: 1, x: 2, y: 3, menu: 9, up: 12, down: 13, left: 14, right: 15 }
const NAMES = Object.keys(INDEX) as PadButton[]
/** Sticks never rest exactly in the middle, so the first bit of travel counts as nothing. */
const DEAD = 0.2

const down = (p: Gamepad, i: number) => !!p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5)
function stick(out: Vector2, x = 0, y = 0) {
  const l = Math.hypot(x, y)
  return l < DEAD ? out.set(0, 0) : out.set(x, -y).multiplyScalar(Math.min(1, (l - DEAD) / (0.95 - DEAD)) / l)
}

/** Reads a game controller. Browsers send no button events for these, so `poll` runs once per step. */
export class Pad {
  /** x right, y up, each -1..1. */
  readonly left = new Vector2()
  readonly right = new Vector2()
  held = new Set<PadButton>()
  /** Buttons that went down / came up since the last poll. */
  readonly hits = new Set<PadButton>()
  readonly ups = new Set<PadButton>()
  /** What happened to the controller itself in the last poll. */
  news?: 'on' | 'off' | 'odd'
  private index = -1
  private fresh = true
  private buzzEnd = 0
  private buzzPower = 0

  constructor() {
    // Whatever is held when the player comes back is old news, not a new press.
    addEventListener('blur', () => (this.fresh = true))
    document.addEventListener('visibilitychange', () => (this.fresh = true))
  }
  /** What each connected controller held at the last poll. */
  private was = new Map<number, Set<PadButton>>()
  private odd = false
  poll() {
    let all: (Gamepad | null)[] = []
    try {
      all = [...navigator.getGamepads()]
    } catch { /* switched off by the page's host */ }
    const pads = all.filter((p): p is Gamepad => !!p?.connected && p.mapping === 'standard')
    const now = new Map(pads.map((p) => [p.index, new Set(NAMES.filter((n) => down(p, INDEX[n])))]))
    const pressed = (p: Gamepad) => {
      const old = this.was.get(p.index)
      return !!old && [...now.get(p.index)!].some((n) => !old.has(n))
    }
    const before = this.index, mine = pads.find((p) => p.index === before)
    // A second controller takes over with a new press; a jammed button on it does not count.
    const p = (mine && !pressed(mine) && pads.find((q) => q !== mine && pressed(q))) || mine || pads[0]
    this.index = p?.index ?? -1
    this.news = before < 0 && p ? 'on' : before >= 0 && !p ? 'off' : undefined
    if (!pads.length && !this.odd && all.some((q) => q?.connected && q.buttons.some((b) => b.pressed))) {
      this.odd = true
      this.news = 'odd'
    }
    const held = (p && now.get(p.index)) ?? new Set<PadButton>()
    this.ups.clear()
    for (const n of this.held) if (before !== this.index || !held.has(n)) this.ups.add(n)
    // The press that connects a controller, or one from before a pause, is not meant for the game.
    const old = before === this.index ? this.held : (p && this.was.get(p.index)) ?? held
    this.hits.clear()
    if (!this.fresh) for (const n of held) if (!old.has(n)) this.hits.add(n)
    this.held = held
    this.was = now
    this.fresh = false
    stick(this.left, p?.axes[0], p?.axes[1])
    stick(this.right, p?.axes[2], p?.axes[3])
  }
  /** The player is really using it: a drifting stick alone does not count. */
  get busy() {
    return this.news === 'on' || this.hits.size > 0 || this.left.length() > 0.5 || this.right.length() > 0.5
  }
  /** Shakes the controller, where the browser can. `power` 0..1. */
  buzz(power: number, ms: number) {
    const now = performance.now()
    if (this.index < 0 || (now < this.buzzEnd && power <= this.buzzPower)) return
    this.buzzEnd = now + ms
    this.buzzPower = power
    try {
      void navigator.getGamepads()[this.index]?.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, power), weakMagnitude: Math.min(1, power * 0.8) })?.catch(() => {})
    } catch { /* no motors */ }
  }
}
