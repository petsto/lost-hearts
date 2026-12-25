import type { Object3D } from 'three'
import { lerp } from '../../core/math'

/** One wind for the whole planet: windmills, windsock and the kite game all listen to it. */
export class Wind {
  /** 0 = calm, 1 = storm of poems. */
  level = 0
  goal = 0
  /** Off while the kite game conducts the wind itself. */
  auto = true
  angle = 0
  /** The post with the stuck kite: out of the way while she flies it. */
  post?: Object3D
  private t = 5
  onGust?: () => void
  update(dt: number) {
    if (this.auto && (this.t -= dt) < 0) {
      this.goal = this.goal ? 0 : 0.75
      this.t = this.goal ? 2.6 : 9
      if (this.goal) this.onGust?.()
    }
    this.level = lerp(this.level, this.goal, 1 - Math.exp(-dt * 2.5))
    this.angle += dt * (1.1 + this.level * 13)
  }
}
