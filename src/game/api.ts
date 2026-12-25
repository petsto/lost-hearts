import type { Object3D, PerspectiveCamera, Vector3 } from 'three'
import type { BrickCar, Girl, GirlPose } from '../art/actors'
import type { Face, FaceStyle, Mood } from '../art/face'
import type { Kit } from '../art/kit'
import type { PlanetPainter } from '../art/painter'
import type { WorldShape } from '../art/shape'
import type { Audio, Tune } from '../core/audio'
import type { L } from '../core/i18n'
import type { Input } from '../core/input'
import type { Rng } from '../core/math'
import type { WorldId } from '../worlds/meta'
import type { ControlHint, Line, Speaker } from './ui'

/** What each world module default-exports. */
export interface WorldDef {
  id: WorldId
  /** Walkable radius. 13 = tiny, 16 = normal, 20 = big. */
  radius: number
  /** Leave out for a plain ball. Use ballShape(radius, relief), heartWorld(radius) or bananaWorld(radius). */
  shape?: () => WorldShape
  /** Colour in the planet. Shown both from space and underfoot. */
  paint(p: PlanetPainter): void
  sky: { paper: string; scribble: string; /** 0..1, default 0.4 */ amount?: number }
  /** The planet's own face, lying on the ground at `at`. `width` in degrees of the planet, default 62. */
  face: FaceStyle & { at: [lat: number, lon: number]; width?: number }
  /** The planet talks with this voice. */
  speaker: Speaker
  /** Decorations seen from space only: rings, stalks, moons. Local units: planet centre = origin, radius = `r`. */
  spaceExtras?(kit: Kit, r: number): { object: Object3D; update?(dt: number, t: number): void }
  tune: Tune
  /** Where the car lands. */
  land: [lat: number, lon: number]
  /** The special fruit/thing scattered here. Build it about 0.7 units big, centred on the origin. */
  treat: { name: L; build(kit: Kit): Object3D }
  /** The hidden gem type of this world (3 to find). */
  gem: { name: L; color: string; build?(kit: Kit): Object3D }
  /** Dialog on the very first landing. The planet has lost its heart: show its personality and its problem. */
  arrival: Line[]
  /** Dialog after the heart is back. */
  restored: Line[]
  /** What the planet says when talked to, before / after its heart is back. One is picked each time. */
  chatter: { before: L[]; after: L[] }
  activities: [ActivityDef, ActivityDef]
  /** Fill the world: scenery, characters, secrets. */
  build(w: Surface): void
}

export interface ActivityDef {
  id: string
  title: L
  /** One or two short sentences: what to do. */
  how: L
  controls: ControlHint[]
  /** What the card shows for a game controller, when that differs. */
  pad?: ControlHint[]
  /** Where on the planet it starts. */
  at: [lat: number, lon: number]
  /** Prompt when standing there. Default "Play". */
  prompt?: L
  /** 'surface' = played by walking around the planet. 'stage' = own little scene with its own camera. */
  kind: 'surface' | 'stage'
  /** Shown on the result card for 1, 2 and 3 stars. */
  praise: [L, L, L]
  start(a: Activity): { update(dt: number): void; dispose?(): void }
}

export interface Tools {
  readonly kit: Kit
  readonly audio: Audio
  readonly input: Input
  /** Seeded random: the same on every visit. */
  readonly rng: Rng
  /** Runs every frame until the world (or activity) ends. Returns a stop function. */
  onUpdate(fn: (dt: number, time: number) => void): () => void
  after(seconds: number, fn: () => void): void
  /** Repeats. Returns a stop function. */
  every(seconds: number, fn: () => void): () => void
  /** Calls fn with 0..1 over `seconds`. Resolves at the end. */
  tween(seconds: number, fn: (k: number) => void, ease?: (k: number) => number): Promise<void>
  toast(text: L): void
  /** Speech bubbles, one after another. The player presses a key to go on. */
  say(...lines: Line[]): Promise<void>
  /** A speech bubble with 2-3 answers. Resolves to the picked index. */
  ask(line: Line, options: L[]): Promise<number>
  /** Burst of crayon confetti at a world position. */
  confetti(at: Vector3, colors?: string[], count?: number, size?: number): void
  /** Small puff, e.g. dust or a splash. */
  puff(at: Vector3, color?: string, count?: number, size?: number): void
  shake(amount?: number): void
}

export interface Player {
  readonly girl: Girl
  /** Feet position (world space). */
  readonly position: Vector3
  readonly up: Vector3
  /** Direction she faces. */
  readonly forward: Vector3
  /** Where the camera looks along the ground. Change it (keep it a unit vector) to turn the view. */
  readonly look: Vector3
  /** Height above ground. */
  readonly height: number
  readonly onGround: boolean
  /** Turn off to take over her movement. */
  enabled: boolean
  /** Walk speed, default 7. */
  speed: number
  /** Jump strength, default 9. */
  jump: number
  pose: GirlPose
  teleport(lat: number, lon: number, heading?: number): void
  /** Fling her upwards (trampolines, geysers, burps!). 9 = normal jump, 18 = huge. */
  launch(power: number): void
  /** Push her along the ground, units/s; fades out. */
  shove(dir: Vector3, power: number): void
  /** Put an object in her hands above her head, or drop it (pass undefined; returns what she held). */
  carry(o?: Object3D): Object3D | undefined
}

export interface Npc {
  readonly object: Object3D
  readonly face?: Face
  setMood(m: Mood): void
  lines: Line[] | (() => Line[] | Promise<void>)
}
export interface Gem {
  readonly object: Object3D
  readonly found: boolean
  /** Makes a hidden gem appear with a sparkle. */
  reveal(): void
}
export interface Interactable {
  enabled: boolean
  label: L
  remove(): void
}

/** The planet she is standing on. */
export interface Surface extends Tools {
  readonly shape: WorldShape
  readonly radius: number
  readonly player: Player
  readonly camera: PerspectiveCamera
  /** Add free-floating objects here (removed automatically on leaving). */
  readonly root: Object3D
  readonly planetFace: Face
  isDone(activityId: string): boolean
  isRestored(): boolean
  point(lat: number, lon: number, h?: number): Vector3
  /** Stands an object on the ground: +Y up, +Z towards `heading` (0 = north, 90 = east). Adds it to the world. */
  place<T extends Object3D>(o: T, lat: number, lon: number, opts?: { h?: number; heading?: number; scale?: number; solid?: number }): T
  /** Same, but at any world position (snapped to height h). `face` = point to look at. */
  stand<T extends Object3D>(o: T, at: Vector3, opts?: { h?: number; face?: Vector3 }): T
  /** Scatter many cheap copies, avoiding the landing spot, activities and `avoid` zones [lat, lon, radiusDegrees]. */
  scatter(count: number, make: (i: number) => Object3D, opts?: { avoid?: [number, number, number][]; solid?: number; minScale?: number; maxScale?: number; latRange?: [number, number] }): Object3D[]
  /** Round thing she cannot walk through. Returns a remove function. */
  solid(at: Vector3, radius: number, height?: number): () => void
  /** Shows a prompt when she is near; calls `use` on E. */
  interact(at: Vector3 | Object3D, radius: number, label: L, use: () => void): Interactable
  /** Calls fn when she steps within radius (once per entry). */
  trigger(at: Vector3 | Object3D, radius: number, fn: () => void): () => void
  npc(o: { object: Object3D; face?: Face; at: [number, number]; heading?: number; speaker: Speaker; lines: Npc['lines']; solid?: number; label?: L; turn?: boolean }): Npc
  /** One of the 3 hidden gems. `hidden` gems only show after gem.reveal(). */
  gem(index: 0 | 1 | 2, lat: number, lon: number, opts?: { h?: number; hidden?: boolean; hint?: L }): Gem
  /** Extra collectibles. Ordinary hearts and treats are scattered automatically. */
  heart(lat: number, lon: number, h?: number): void
  treat(lat: number, lon: number, h?: number): void
}

/** A running mini-game. */
export interface Activity extends Tools {
  /** The planet underneath. In 'stage' games it is hidden. */
  readonly surface: Surface
  readonly player: Player
  /** Put everything here; it is removed when the game ends. For 'stage' games this is the whole scene. */
  readonly root: Object3D
  /** 'stage': yours to move. Starts at (0, 4, 12) looking at (0, 1, 0). 'surface': follows her as usual. */
  readonly camera: PerspectiveCamera
  /** Seconds since the start. */
  readonly time: number
  /** Stage only: backdrop colours. */
  sky(paper: string, scribble: string, amount?: number): void
  /** A fresh girl or car for stage games (already added to root and animated). */
  girl(): Girl
  car(): BrickCar
  score(text: string | number): void
  /** Countdown in seconds; calls `end` at zero. Pass undefined to hide. */
  countdown(seconds: number | undefined, end?: () => void): void
  hint(text?: L): void
  /** Stage only: first object under the pointer, or undefined. Matches children too and returns the listed object. */
  pick<T extends Object3D>(objects: T[]): T | undefined
  /** Stage only: pointer position on the plane z = `z` (or y = `y` if given). */
  pointerAt(plane?: { z?: number; y?: number }): Vector3
  /** Ends the game. 1 star is always given just for taking part, so there is no losing. */
  finish(stars: 1 | 2 | 3): void
  readonly finished: boolean
}
