import { Mesh, Object3D, PerspectiveCamera, Plane, Raycaster, Scene, SphereGeometry, Vector2, Vector3 } from 'three'
import { BrickCar, Girl } from '../art/actors'
import { G, skyMaterial } from '../art/crayon'
import { disposeTree } from '../art/kit'
import type { L } from '../core/i18n'
import type { Activity, ActivityDef } from './api'
import type { World } from './surface'
import { Scope } from './tools'

/** Runs one mini-game from start to finish. */
export class Runner extends Scope implements Activity {
  readonly surface: World
  readonly player
  readonly camera: PerspectiveCamera
  finished = false
  result = 0
  readonly scene?: Scene
  private left?: number
  private onZero?: () => void
  private skyMesh?: Mesh
  private actors: { update(dt: number): void }[] = []
  private ray = new Raycaster()
  private game: { update(dt: number): void; dispose?(): void }

  constructor(world: World, readonly def: ActivityDef, private onEnd: (stars: number) => void) {
    super(world.input, world.audio, world.ui, 1 + Math.floor(Math.random() * 1e6))
    this.surface = world
    this.player = world.player
    if (def.kind === 'stage') {
      this.scene = new Scene()
      this.scene.add(this.root)
      this.camera = new PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 600)
      this.camera.position.set(0, 4, 12)
      this.camera.lookAt(0, 1, 0)
      this.particles.gravity = (_p, out) => out.set(0, 1, 0)
      this.sky(world.def.sky.paper, world.def.sky.scribble, world.def.sky.amount)
      G.uRevealAll.value = 1
    } else {
      this.camera = world.camera
      this.particles.gravity = world.particles.gravity
      world.root.add(this.root)
    }
    this.game = def.start(this)
  }
  sky(paper: string, scribble: string, amount?: number) {
    if (!this.scene) return
    this.skyMesh?.removeFromParent()
    this.skyMesh = new Mesh(new SphereGeometry(50, 24, 16), skyMaterial(paper, scribble, amount))
    this.skyMesh.frustumCulled = false
    this.skyMesh.renderOrder = -10
    this.scene.add(this.skyMesh)
  }
  girl() {
    const g = new Girl()
    this.root.add(g)
    this.actors.push(g)
    return g
  }
  car() {
    const c = new BrickCar()
    this.root.add(c)
    this.actors.push(c)
    return c
  }
  score(text: string | number) {
    this.ui.setBar({ score: String(text) })
  }
  countdown(seconds: number | undefined, end?: () => void) {
    this.left = seconds
    this.onZero = end
    this.ui.setBar({ time: seconds })
  }
  hint(text?: L) {
    this.ui.setBar({ hint: text })
  }
  private aim() {
    this.camera.updateMatrixWorld()
    this.ray.setFromCamera(new Vector2(this.input.pointer.x, this.input.pointer.y), this.camera)
  }
  pick<T extends Object3D>(objects: T[]): T | undefined {
    this.aim()
    const set = new Set<Object3D>(objects)
    for (const hit of this.ray.intersectObjects(objects, true)) {
      let o: Object3D | null = hit.object
      while (o && !set.has(o)) o = o.parent
      if (o && o.visible) return o as T
    }
    return undefined
  }
  pointerAt(plane: { z?: number; y?: number } = {}) {
    this.aim()
    const pl = plane.y !== undefined ? new Plane(new Vector3(0, 1, 0), -plane.y) : new Plane(new Vector3(0, 0, 1), -(plane.z ?? 0))
    return this.ray.ray.intersectPlane(pl, new Vector3()) ?? new Vector3()
  }
  finish(stars: 1 | 2 | 3) {
    if (this.finished) return
    this.finished = true
    this.result = stars
    this.left = undefined
    this.audio.play('win')
    if (this.def.kind === 'surface') this.confetti(this.player.position.clone().addScaledVector(this.player.up, 2.5))
    const pose = this.player.pose
    this.player.pose = 'cheer'
    this.after(1.3, () => {
      this.player.pose = pose
      this.onEnd(stars)
    })
  }
  private jolt = new Vector3()
  update(dt: number) {
    this.camera.position.sub(this.jolt)
    this.jolt.set(0, 0, 0)
    this.tick(dt)
    if (this.dead) return
    if (!this.finished && this.left !== undefined) {
      this.left -= dt
      if (this.left <= 5 && Math.ceil(this.left) !== Math.ceil(this.left + dt) && this.left > 0) this.audio.play('tick')
      this.ui.setBar({ time: Math.max(0, this.left) })
      if (this.left <= 0) {
        this.left = undefined
        this.onZero?.()
      }
    }
    if (!this.finished) this.game.update(dt)
    for (const a of this.actors) a.update(dt)
    if (this.scene && this.shakeAmount > 0) this.camera.position.add(this.jolt.randomDirection().multiplyScalar(this.shakeAmount * 0.2))
  }
  dispose() {
    this.dead = true
    this.updaters.clear()
    this.game.dispose?.()
    G.uRevealAll.value = 0
    this.player.pose = 'auto'
    this.player.enabled = true
    this.player.speed = 7
    this.player.jump = 9
    this.player.carry()
    this.surface.freeCamera = false
    disposeTree(this.root)
    if (this.skyMesh) disposeTree(this.skyMesh)
  }
}
