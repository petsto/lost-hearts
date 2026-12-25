import { ColorManagement, LinearSRGBColorSpace, PerspectiveCamera, type Scene, Scene as S3, Vector3, WebGLRenderer } from 'three'
import { clearReveals, G, initCrayon } from '../art/crayon'
import { type Focus, InkPass } from '../art/post'
import { Audio } from '../core/audio'
import { onLangChange, setLang, setPlayerName, t } from '../core/i18n'
import { type Button, Input } from '../core/input'
import { Pad, type PadButton } from '../core/pad'
import { loadSave, resetSave, save, worldSave, writeSave } from '../core/save'
import { META, WORLD_IDS, type WorldId } from '../worlds/meta'
import { loadWorlds, worlds } from '../worlds/registry'
import { Runner } from './activity'
import { Space, SPACE_TUNE } from './space'
import { World } from './surface'
import { Scope } from './tools'
import { UI, WHATSIT } from './ui'

ColorManagement.enabled = false
const q = new URLSearchParams(location.search)
const TXT = {
  walk: { en: 'Arrows walk · Space jump (hold to hover) · E do things · H hint', bg: 'Стрелки: ходене · Интервал: скок (задръж за летене) · E: действие · H: подсказка' },
  walkPad: { en: '{L} walk · {A} jump (hold to hover) · {X} do things · {Y} hint · {M} menu', bg: '{L} ходене · {A} скок (задръж за летене) · {X} действие · {Y} подсказка · {M} меню' },
  padOn: { en: 'Controller ready!', bg: 'Контролерът е готов!' },
  padOff: { en: 'The controller fell asleep. Press its big button!', bg: 'Контролерът заспа. Натисни големия му бутон!' },
  padOdd: { en: 'This controller speaks a language I don’t know. Try an Xbox one!', bg: 'Този контролер говори непознат език. Опитай с Xbox!' },
  wake: { en: 'Click the mouse once to turn on the sound!', bg: 'Щракни веднъж с мишката, за да пуснеш звука!' },
  half: { en: 'Half a heart!', bg: 'Половин сърце!' },
}
/** What the controller's buttons do while playing. In menus, `ui.pad` decides. */
const PLAY: Partial<Record<PadButton, Button[]>> = {
  a: ['jump'], x: ['use'], b: ['sink'], y: ['map', 'hint'], up: ['up'], down: ['down'], left: ['left'], right: ['right'],
}

export class Game {
  readonly renderer = new WebGLRenderer({ canvas: document.getElementById('view') as HTMLCanvasElement, antialias: false, powerPreference: 'high-performance' })
  readonly camera = new PerspectiveCamera(52, 1, 0.2, 900)
  readonly input = new Input(this.renderer.domElement)
  readonly pad = new Pad()
  readonly audio = new Audio()
  readonly ui = new UI(this.input, this.audio)
  private ink!: InkPass
  space!: Space
  world?: World
  private worldScene?: Scene
  runner?: Runner
  private busy = false
  private last = 0
  private time = 0
  private ratio = 1
  private slow = 0
  /** Set by tests to run faster or freeze. */
  timeScale = 1

  async boot() {
    initCrayon()
    this.renderer.outputColorSpace = LinearSRGBColorSpace
    this.renderer.autoClear = false
    this.ink = new InkPass(this.renderer)
    const only = q.get('world') as WorldId | null
    loadSave(q.has('fresh') || !!only)
    const lang = q.get('lang')
    if (lang === 'en' || lang === 'bg') save.lang = lang
    setLang(save.lang)
    document.title = t({ en: 'The Lost Hearts', bg: 'Изгубените сърца' })
    onLangChange(() => (document.title = t({ en: 'The Lost Hearts', bg: 'Изгубените сърца' })))
    this.audio.setMuted(save.muted)
    this.input.onFirstGesture = () => this.audio.start()
    await Promise.all([loadWorlds(only ?? undefined), document.fonts.load('600 20px "Shantell Sans Variable"', 'Aя')])
    for (const id of (q.get('restored') ?? '').split(',')) if (id === 'all') WORLD_IDS.forEach((w) => this.fake(w)); else if (id) this.fake(id as WorldId)
    this.resize()
    addEventListener('resize', () => this.resize())
    this.space = new Space(this.camera, this.input, this.audio, this.ui)
    this.space.onLand = (id) => void this.land(id)
    // Bumps can be felt too.
    Scope.buzz = (amount) => this.buzz(amount, 120 + amount * 200)
    this.space.onHeart = () => {
      this.ui.refresh()
      this.ui.bump()
    }
    this.ui.onLeave = () => void this.leave()
    this.ui.onMap = () => void this.openMap()
    this.ui.onBook = () => !this.busy && !this.ui.modal && void this.ui.book((id) => ({ name: worlds[id].gem.name, acts: worlds[id].activities.map((a) => ({ id: a.id, title: a.title })) }))
    ;(window as unknown as { game: Game }).game = this
    this.renderer.setAnimationLoop((now) => this.frame(now))
    if (only) {
      save.name = q.get('name') ?? 'Explorer'
      setPlayerName(save.name)
      this.ui.showHud(true)
      await this.land(only, q.has('skip'))
      const act = q.get('act')
      if (act) void this.play(act, q.has('skip'))
      return
    }
    await this.start()
  }
  private fake(id: WorldId) {
    const s = worldSave(id)
    s.restored = s.visited = true
    worlds[id].activities.forEach((a) => (s.stars[a.id] = 3))
  }

  private async start() {
    const sp = this.space
    if (!q.has('skip')) {
      let a = 0.4
      sp.allColour = 1
      sp.dance = 0.4
      sp.refresh()
      const stop = sp.onUpdate((dt) => {
        a += dt * 0.045
        this.camera.up.set(0, 1, 0)
        this.camera.position.set(Math.sin(a) * 245, 74, Math.cos(a) * 245)
        this.camera.lookAt(0, 6, 0)
      })
      this.audio.music(SPACE_TUNE)
      const mode = await this.ui.title()
      stop()
      sp.allColour = sp.dance = 0
      const name = save.name
      if (mode === 'new') resetSave()
      save.name = name
      setPlayerName(name)
      writeSave()
      sp.refresh()
      if (mode === 'new') {
        await sp.intro()
        save.started = true
        writeSave()
      }
    } else setPlayerName(save.name)
    this.audio.music(SPACE_TUNE)
    sp.startAt('earth')
    sp.mode = 'fly'
    this.ui.setQuest()
    this.ui.showHud(true)
    this.ui.controlsLine(sp.controls, sp.padControls)
    this.ui.touchMode('space')
    await this.party()
  }
  /** The big finale, once every heart is home. It counts as seen only after the end. */
  private async party() {
    if (save.finale || !WORLD_IDS.every((x) => save.worlds[x]?.restored)) return
    this.ui.showHud(false)
    this.ui.controlsLine()
    this.ui.touchMode('none')
    this.ui.setArrows([])
    await this.space.finale()
    save.finale = true
    writeSave()
    this.ui.showHud(true)
    this.ui.controlsLine(this.space.controls, this.space.padControls)
    this.ui.touchMode('space')
  }

  // --- transitions ---------------------------------------------------------------
  private async wipe(color: string, swap: () => void) {
    this.ink.setWipeColor(color)
    this.input.locks++
    this.audio.play('whoosh')
    await this.animate(0.75, (k) => (this.ink.wipe = k))
    swap()
    await this.animate(0.12, () => {})
    await this.animate(0.6, (k) => (this.ink.wipe = 1 - k))
    this.input.locks--
  }
  private anims = new Set<(dt: number) => void>()
  private animate(sec: number, fn: (k: number) => void) {
    return new Promise<void>((resolve) => {
      let k = 0
      const step = (dt: number) => {
        k = Math.min(1, k + dt / sec)
        fn(k)
        if (k >= 1) {
          this.anims.delete(step)
          resolve()
        }
      }
      this.anims.add(step)
    })
  }

  private async openMap() {
    if (this.world || this.busy || this.ui.modal || this.space.mode !== 'fly') return
    const id = await this.ui.map({ x: this.space.position.x, z: this.space.position.z, near: this.space.near })
    if (id) this.space.goTo(id)
  }

  private questCard() {
    const w = this.world
    if (!w) return this.ui.setQuest()
    this.ui.setQuest({ world: w.def.id, acts: w.def.activities.map((a) => ({ id: a.id, done: w.isDone(a.id) })), gems: worldSave(w.def.id).gems })
  }

  async land(id: WorldId, skip = false) {
    if (this.busy) return
    this.busy = true
    const def = worlds[id], first = !worldSave(id).visited
    await this.wipe(META[id].color, () => {
      this.camera.fov = 52
      this.camera.updateProjectionMatrix()
      clearReveals()
      const w = new World(def, this.camera, this.input, this.audio, this.ui)
      this.world = w
      this.worldScene = new S3()
      this.worldScene.add(w.root)
      w.gemName = () => t(def.gem.name)
      w.onLeave = () => void this.leave()
      w.onActivity = (a) => void this.play(a)
      w.onChange = () => this.questCard()
      this.audio.music(def.tune)
      this.questCard()
      this.ui.controlsLine(TXT.walk, TXT.walkPad)
      this.ui.touchMode('walk')
      this.ui.prompt()
    })
    this.busy = false
    worldSave(id).visited = true
    writeSave()
    if (first && !skip) await this.world?.say(...def.arrival)
  }

  async leave() {
    const w = this.world
    if (!w || this.busy || this.runner || this.input.locked) return
    this.busy = true
    await this.wipe(w.def.sky.scribble, () => {
      w.dispose()
      this.world = this.worldScene = undefined
      this.space.restock()
      this.space.leaveFrom(w.def.id)
      this.space.refresh()
      this.audio.music(SPACE_TUNE)
      this.questCard()
      this.ui.prompt()
      this.ui.controlsLine(this.space.controls, this.space.padControls)
      this.ui.touchMode('space')
    })
    this.busy = false
    await this.party()
  }

  async play(id: string, skip = false) {
    const w = this.world, def = w?.def.activities.find((a) => a.id === id)
    if (!w || !def || this.runner || this.busy) return
    this.busy = true
    const best = worldSave(w.def.id).stars[id]
    if (!skip && !(await this.ui.introCard({ title: def.title, how: def.how, controls: def.controls, pad: def.pad, best }))) {
      this.busy = false
      return
    }
    for (;;) {
      const stars = await this.round(w, id)
      if (!stars) break
      const sv = worldSave(w.def.id), first = !sv.stars[id]
      this.buzz(0.5, 350)
      const choice = await this.ui.resultCard({ title: def.title, stars, text: def.praise[stars - 1], first })
      sv.stars[id] = Math.max(sv.stars[id] ?? 0, stars)
      writeSave()
      this.questCard()
      if (first) {
        this.ui.toast(TXT.half, 'heart')
        this.audio.play('star')
      }
      if (choice === 'done') break
    }
    const stage = def.kind === 'stage'
    const back = () => {
      this.endRunner()
      w.busy = false
      w.refreshBeacons()
      this.ui.showHud(true)
      this.ui.controlsLine(TXT.walk, TXT.walkPad)
      this.ui.touchMode('walk')
      this.audio.music(w.def.tune)
    }
    if (stage) await this.wipe(META[w.def.id].color, back)
    else back()
    w.grow()
    if (w.doneCount() === 2 && !w.isRestored()) {
      await w.wait(0.6)
      this.ui.clearToasts()
      this.ui.showHud(false)
      this.ui.prompt()
      await w.restore()
      this.ui.showHud(true)
      this.questCard()
    }
    this.busy = false
  }
  private endRunner() {
    this.runner?.dispose()
    this.runner = undefined
    this.ui.gameBar(false)
  }
  private quit?: () => void
  /** One go at a mini-game. Resolves to the stars, or 0 when stopped. */
  private round(w: World, id: string) {
    const def = w.def.activities.find((a) => a.id === id)!, stage = def.kind === 'stage'
    return new Promise<number>((resolve) => {
      const begin = () => {
        this.endRunner()
        w.busy = true
        w.refreshBeacons()
        this.ui.showHud(false)
        this.ui.prompt()
        this.ui.setArrows([])
        this.ui.controlsLine()
        this.ui.touchMode(def.controls.includes('pointer') ? 'pointer' : 'walk')
        this.quit = () => {
          if (this.runner && !this.runner.finished && !this.input.locked) resolve(0)
        }
        this.ui.gameBar(true, this.quit)
        this.runner = new Runner(w, def, resolve)
        this.resize()
      }
      if (stage) void this.wipe(META[w.def.id].color, begin)
      else begin()
    })
  }

  // --- frame ------------------------------------------------------------------------
  private resize() {
    const w = innerWidth, h = innerHeight
    this.renderer.setPixelRatio(1)
    this.ratio = Math.min(devicePixelRatio, 2) * [1, 0.8, 0.6, 0.45][this.slow]
    this.renderer.setPixelRatio(this.ratio)
    this.renderer.setSize(w, h, false)
    this.ink.resize(w, h, this.ratio)
    for (const c of [this.camera, this.runner?.camera]) if (c) {
      c.aspect = w / h
      c.updateProjectionMatrix()
    }
  }
  /** Average frame time over the last window, and what it was before the last quality step. */
  private pace = { sum: 0, n: 0, before: 0, done: false }
  private adapt(raw: number) {
    const p = this.pace
    if (p.done || raw <= 0 || raw > 0.2) return
    p.sum += raw
    if (++p.n < 80) return
    const avg = p.sum / p.n
    p.sum = p.n = 0
    if (p.before && avg > p.before * 0.9) {
      // Fewer pixels did not help, so something else sets the pace: put the quality back.
      this.slow--
      p.done = true
      this.resize()
    } else if (avg > 0.024 && this.slow < 3) {
      p.before = avg
      this.slow++
      this.resize()
    } else p.before = 0
  }
  private frame(now: number) {
    const raw = (now - this.last) / 1000
    this.last = now
    const dt = Math.min(0.05, raw) * this.timeScale
    // Draw fewer pixels on slower machines instead of stuttering.
    this.adapt(raw)
    this.step(dt)
    this.draw()
  }
  private buzz(power: number, ms: number) {
    if (this.input.device === 'pad') this.pad.buzz(power, ms)
  }
  private silent = 0
  /** Passes the controller on, each press to the menu or to the game but never to both. */
  private controller(dt: number) {
    const { pad, input, ui } = this
    pad.poll()
    // In a menu the chosen button already shows that it works.
    if (pad.news === 'on' && !ui.modal) ui.toast(TXT.padOn)
    else if (pad.news === 'off' && input.device === 'pad') ui.toast(TXT.padOff)
    else if (pad.news === 'odd') ui.toast(TXT.padOdd)
    if (pad.busy) input.setDevice('pad')
    for (const b of pad.ups) for (const x of PLAY[b] ?? []) input.release(x)
    if (pad.ups.has('menu')) input.release('back')
    input.setPad(pad.left, pad.right)
    if (input.device !== 'pad') return
    if (pad.hits.size) {
      // Most browsers let a controller button wake the sound. If this one does not, ask for a click, once.
      this.audio.start()
      if (!this.silent) this.silent = this.time
    }
    if (this.silent > 0 && this.time > this.silent + 1.5) {
      this.silent = -1
      if (!this.audio.awake && !save.muted) ui.toast(TXT.wake, 'mute')
    }
    if (ui.pad(pad, dt)) return
    for (const b of pad.hits) for (const x of PLAY[b] ?? []) input.press(x)
    if (pad.hits.has('menu')) {
      if (this.runner) input.press('back')
      else if (!this.busy && !input.locked) ui.pickButton()
    }
  }
  private near: Focus = { blur: 0, a: new Vector3(), ra: 20, b: new Vector3(), rb: 20, fall: 45 }
  /** Advances the game without drawing; tests call this directly. */
  step(dt: number) {
    this.time += dt
    G.uTime.value = this.time
    this.controller(dt)
    this.input.begin()
    for (const a of [...this.anims]) a(dt)
    const r = this.runner, w = this.world
    if (r) {
      if (!r.scene) w?.update(dt)
      r.update(dt)
    } else if (w) w.update(dt)
    else this.space.update(dt)
    if (r && this.input.pressed('back')) this.quit?.()
    if (!this.ui.modal && !this.busy && !r) {
      if (this.input.pressed('map')) void this.openMap()
      if (this.input.pressed('hint') && w) void w.say(w.hintLine())
    }
    this.pointers()
    this.input.end()
  }
  private pointers() {
    const src = this.runner || this.input.locked ? [] : this.world ? this.world.targets().map((x) => ({ ...x, label: '' })) : this.space.mode === 'fly' ? this.space.targets() : []
    const cam = this.camera, v = new Vector3()
    this.ui.setArrows(src.map(({ p, color, label }) => {
      v.copy(p).applyMatrix4(cam.matrixWorldInverse)
      const aside = Math.abs(v.x) > -v.z * 1.2, turn = v.x < 0 ? -1 : 1, back = v.z / Math.hypot(v.x, v.z)
      v.copy(p).project(cam)
      let { x, y } = v
      if (aside) {
        // "turn this way": at the side of the screen, a little lower the further it is behind
        x = turn
        y = -0.25 * back
      }
      const mx = 0.88, my = 0.66, out = aside || Math.abs(x) > mx || Math.abs(y) > my, edge = aside || Math.abs(x) > mx || Math.abs(y) > 1
      if (out) {
        const k = 1 / Math.max(Math.abs(x) / mx, Math.abs(y) / my, 0.0001)
        x *= k
        y *= k
        // not behind the counters, nor under the touch buttons
        const h = innerHeight, top = x < -0.4 ? (innerWidth <= 560 ? 185 : 145) : 0, bottom = this.input.touch ? 240 : 0
        y = Math.max(Math.min(y, 1 - (2 * top) / h), (2 * bottom) / h - 1)
      }
      return { x, y, angle: Math.atan2(-y / cam.aspect, x), edge, color, label }
    }))
  }
  draw() {
    const r = this.runner, w = this.world, see = G.uSee.value
    // look through trees that stand between the camera and the girl
    see.w = 0
    if (w && !r?.scene && !w.freeCamera) {
      const { position: p, up } = w.player
      see.set(p.x + up.x * 0.9, p.y + up.y * 0.9, p.z + up.z * 0.9, 1.35)
    }
    if (r?.scene) this.ink.render(r.scene as Scene, r.camera, this.time)
    else if (w && this.worldScene) {
      // on a planet: only what is far away goes soft
      const f = this.near
      f.blur = w.freeCamera ? 0 : 0.7
      f.a.copy(w.player.position)
      f.b.copy(f.a)
      this.ink.render(this.worldScene, this.camera, this.time, f)
    } else this.ink.render(this.space.scene, this.camera, this.time, this.space.focus)
  }
}
