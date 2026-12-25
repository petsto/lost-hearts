import { makeRng } from './math'

export interface ToneOpts {
  type?: OscillatorType
  /** Start and end frequency in Hz. */
  f: number
  to?: number
  dur?: number
  gain?: number
  delay?: number
  attack?: number
  /** Wobble depth in Hz and speed. */
  vib?: [number, number]
}
export interface NoiseOpts {
  dur?: number
  gain?: number
  delay?: number
  /** Filter frequency start and end. */
  f?: number
  to?: number
  q?: number
  kind?: BiquadFilterType
}
export type Sfx =
  | 'pop' | 'collect' | 'fruit' | 'gem' | 'jump' | 'land' | 'bonk' | 'win' | 'oops' | 'click' | 'whoosh' | 'sparkle' | 'boing' | 'burp' | 'splash'
  | 'quack' | 'tick' | 'honk' | 'sneeze' | 'squeak' | 'magic' | 'star' | 'squish' | 'zap' | 'drum' | 'snore' | 'giggle' | 'thud' | 'slide' | 'fanfare'

export interface Tune {
  bpm: number
  /** MIDI root note, 48-67 works well. */
  root: number
  scale: 'major' | 'minor' | 'penta' | 'lydian' | 'dorian' | 'whole'
  /** Scale degrees (0 = root, 7 = octave up), one per eighth note; '.' = rest, '-' = hold. e.g. "0 . 2 4 - . 4 2". Any length. */
  melody: string
  /** One scale degree per bar (8 eighths), e.g. "0 3 4 0". */
  bass: string
  lead?: 'toybox' | 'flute' | 'pluck' | 'buzzy' | 'bell' | 'wobble'
  drums?: 'none' | 'soft' | 'bouncy' | 'march'
}
const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], penta: [0, 2, 4, 7, 9], lydian: [0, 2, 4, 6, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], whole: [0, 2, 4, 6, 8, 10] }
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

const VOLUME = 1.6

export class Audio {
  private ac?: AudioContext
  private master?: GainNode
  private musicBus?: GainNode
  private noiseBuf?: AudioBuffer
  private tune?: Tune
  private step = 0
  private nextAt = 0
  muted = false

  constructor() {
    // Browsers keep a page silent until the player does something, so any click, tap or key wakes the sound.
    for (const e of ['pointerdown', 'pointerup', 'click', 'keydown'] as const) addEventListener(e, () => this.start(), true)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.ac?.suspend()
      else void this.ac?.resume()
    })
  }

  /** Must be called from a click or key press. */
  get awake() {
    return this.ac?.state === 'running'
  }
  start() {
    if (this.ac) {
      if (this.ac.state !== 'running') void this.ac.resume()
      return
    }
    const ac = (this.ac = new AudioContext())
    const comp = ac.createDynamicsCompressor()
    comp.connect(ac.destination)
    this.master = ac.createGain()
    this.master.gain.value = this.muted ? 0 : VOLUME
    this.master.connect(comp)
    this.musicBus = ac.createGain()
    this.musicBus.gain.value = 0.7
    this.musicBus.connect(this.master)
    this.noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate)
    const d = this.noiseBuf.getChannelData(0), r = makeRng(1)
    for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1
    this.nextAt = ac.currentTime + 0.1
    setInterval(() => this.schedule(), 60)
  }
  setMuted(m: boolean) {
    this.muted = m
    if (this.master) this.master.gain.value = m ? 0 : VOLUME
  }
  /** One synth note. */
  tone(o: ToneOpts, at?: number, bus?: GainNode) {
    const ac = this.ac
    if (!ac || !this.master || ac.state !== 'running') return
    const t0 = (at ?? ac.currentTime) + (o.delay ?? 0), dur = o.dur ?? 0.15, atk = o.attack ?? 0.006
    const osc = ac.createOscillator(), g = ac.createGain()
    osc.type = o.type ?? 'triangle'
    osc.frequency.setValueAtTime(Math.max(20, o.f), t0)
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur)
    if (o.vib) {
      const l = ac.createOscillator(), lg = ac.createGain()
      l.frequency.value = o.vib[1]
      lg.gain.value = o.vib[0]
      l.connect(lg).connect(osc.frequency)
      l.start(t0)
      l.stop(t0 + dur + 0.05)
    }
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.linearRampToValueAtTime(o.gain ?? 0.2, t0 + atk)
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + Math.max(dur, atk + 0.01))
    osc.connect(g).connect(bus ?? this.master)
    osc.start(t0)
    osc.stop(t0 + dur + 0.05)
  }
  /** One burst of filtered noise. */
  noise(o: NoiseOpts = {}, at?: number, bus?: GainNode) {
    const ac = this.ac
    if (!ac || !this.master || !this.noiseBuf || ac.state !== 'running') return
    const t0 = (at ?? ac.currentTime) + (o.delay ?? 0), dur = o.dur ?? 0.2
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain()
    s.buffer = this.noiseBuf
    s.loop = true
    fl.type = o.kind ?? 'bandpass'
    fl.Q.value = o.q ?? 1
    fl.frequency.setValueAtTime(o.f ?? 1000, t0)
    if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t0 + dur)
    g.gain.setValueAtTime(o.gain ?? 0.2, t0)
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur)
    s.connect(fl).connect(g).connect(bus ?? this.master)
    s.start(t0, Math.random() * 0.5)
    s.stop(t0 + dur + 0.05)
  }
  /** Ready-made cartoon sound. `pitch` 1 = normal, 2 = octave up. */
  play(name: Sfx, pitch = 1) {
    const T = (f: number, o: Partial<ToneOpts> = {}) => this.tone({ ...o, f: f * pitch, to: o.to && o.to * pitch })
    const N = (o: NoiseOpts) => this.noise(o)
    switch (name) {
      case 'pop': T(420, { to: 900, dur: 0.09, type: 'sine', gain: 0.3 }); break
      case 'click': T(700, { to: 500, dur: 0.05, gain: 0.15 }); break
      case 'tick': T(1100, { dur: 0.035, gain: 0.1, type: 'square' }); break
      case 'collect': T(880, { dur: 0.1, gain: 0.16 }); T(1318, { dur: 0.22, delay: 0.07, gain: 0.16 }); break
      case 'fruit': T(520, { to: 1050, dur: 0.12, type: 'sine', gain: 0.24 }); T(1568, { dur: 0.15, delay: 0.09, gain: 0.1 }); break
      case 'gem': [0, 4, 7, 12, 16].forEach((n, i) => T(hz(76 + n), { dur: 0.4, delay: i * 0.075, gain: 0.15, type: 'sine' })); break
      case 'star': [0, 7, 12].forEach((n, i) => T(hz(79 + n), { dur: 0.3, delay: i * 0.09, gain: 0.16 })); break
      case 'sparkle': for (let i = 0; i < 6; i++) T(1400 + Math.random() * 2200, { dur: 0.13, delay: i * 0.045, gain: 0.06, type: 'sine' }); break
      case 'jump': T(260, { to: 620, dur: 0.17, type: 'square', gain: 0.07 }); break
      case 'boing': T(170, { to: 420, dur: 0.4, vib: [55, 17], type: 'sine', gain: 0.3 }); break
      case 'land': N({ f: 300, dur: 0.09, gain: 0.16 }); break
      case 'thud': T(120, { to: 45, dur: 0.22, type: 'sine', gain: 0.45 }); N({ f: 240, dur: 0.1, gain: 0.2 }); break
      case 'bonk': T(330, { to: 150, dur: 0.13, type: 'square', gain: 0.12 }); T(660, { to: 300, dur: 0.1, gain: 0.14 }); break
      case 'whoosh': N({ f: 350, to: 2400, dur: 0.45, gain: 0.2, q: 1.4 }); break
      case 'slide': T(900, { to: 260, dur: 0.45, type: 'sine', gain: 0.16 }); break
      case 'win': [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => T(hz(67 + n), { dur: 0.24, delay: i * 0.1, gain: 0.17 })); break
      case 'fanfare': [[0, 0], [0, 0.14], [0, 0.28], [5, 0.42], [9, 0.7], [7, 0.86], [12, 1.0]].forEach(([n, d]) => { T(hz(65 + n), { delay: d, dur: 0.4, gain: 0.13, type: 'square' }); T(hz(69 + n), { delay: d, dur: 0.4, gain: 0.13 }) }); break
      case 'oops': T(320, { to: 250, dur: 0.2, gain: 0.17 }); T(240, { to: 150, dur: 0.36, delay: 0.2, gain: 0.17, vib: [9, 9] }); break
      case 'burp': T(105, { to: 62, dur: 0.75, type: 'sawtooth', gain: 0.24, vib: [26, 27] }); N({ f: 260, to: 130, dur: 0.6, gain: 0.12, q: 3 }); break
      case 'splash': N({ f: 1700, to: 380, dur: 0.42, gain: 0.26, q: 0.7 }); T(600, { to: 1200, dur: 0.1, delay: 0.12, type: 'sine', gain: 0.08 }); break
      case 'quack': T(410, { to: 280, dur: 0.17, type: 'sawtooth', gain: 0.13, vib: [40, 60] }); break
      case 'honk': T(294, { dur: 0.24, type: 'sawtooth', gain: 0.13 }); T(370, { dur: 0.24, type: 'sawtooth', gain: 0.1 }); break
      case 'sneeze': T(280, { to: 760, dur: 0.42, type: 'sine', gain: 0.2 }); N({ f: 2600, to: 700, dur: 0.5, delay: 0.42, gain: 0.42, q: 0.6 }); T(500, { to: 120, dur: 0.3, delay: 0.42, type: 'sawtooth', gain: 0.12 }); break
      case 'squeak': T(1250, { to: 1900, dur: 0.1, type: 'sine', gain: 0.15 }); T(1700, { to: 1150, dur: 0.1, delay: 0.1, type: 'sine', gain: 0.12 }); break
      case 'squish': N({ f: 700, to: 180, dur: 0.18, gain: 0.3, q: 2.5 }); T(210, { to: 90, dur: 0.16, type: 'sine', gain: 0.2 }); break
      case 'magic': for (let i = 0; i < 12; i++) T(hz(60 + [0, 4, 7, 11][i % 4] + 12 * Math.floor(i / 4)), { dur: 0.5, delay: i * 0.055, gain: 0.08, type: 'sine' }); break
      case 'zap': T(1500, { to: 180, dur: 0.2, type: 'sawtooth', gain: 0.1 }); break
      case 'drum': T(180, { to: 60, dur: 0.18, type: 'sine', gain: 0.42 }); break
      case 'snore': T(80, { to: 125, dur: 0.6, type: 'sawtooth', gain: 0.1, vib: [15, 25] }); T(620, { to: 900, dur: 0.4, delay: 0.75, type: 'sine', gain: 0.05 }); break
      case 'giggle': for (let i = 0; i < 5; i++) T(720 + (i % 2) * 170 - i * 18, { to: 900, dur: 0.08, delay: i * 0.095, gain: 0.12 }); break
    }
  }
  /** Nonsense speech blip. `voice` is the base pitch in Hz: 180 = big planet, 500 = small creature. */
  babble(voice: number, i: number) {
    const f = voice * (1 + ((i * 37) % 11) / 22)
    this.tone({ f, to: f * 1.12, dur: 0.07, type: voice < 260 ? 'sawtooth' : 'triangle', gain: voice < 260 ? 0.05 : 0.09 })
  }
  music(tune?: Tune) {
    if (tune === this.tune) return
    this.tune = tune
    this.step = 0
    if (this.ac) this.nextAt = this.ac.currentTime + 0.5
  }
  private schedule() {
    const ac = this.ac, tn = this.tune, bus = this.musicBus
    if (!ac || !tn || !bus || ac.state !== 'running') return
    if (this.nextAt < ac.currentTime - 0.3) this.nextAt = ac.currentTime + 0.05
    const eighth = 30 / tn.bpm, sc = SCALES[tn.scale]
    const note = (deg: number) => tn.root + sc[((deg % sc.length) + sc.length) % sc.length] + 12 * Math.floor(deg / sc.length)
    const mel = tn.melody.trim().split(/\s+/), bass = tn.bass.trim().split(/\s+/)
    while (this.nextAt < ac.currentTime + 0.2) {
      const s = this.step, at = this.nextAt, m = mel[s % mel.length]
      if (m !== '.' && m !== '-') {
        let hold = 1
        while (mel[(s + hold) % mel.length] === '-' && hold < 8) hold++
        const f = hz(note(Number(m)) + 12), d = eighth * hold
        switch (tn.lead ?? 'toybox') {
          case 'toybox': this.tone({ f, dur: d + 0.35, type: 'sine', gain: 0.24 }, at, bus); this.tone({ f: f * 4, dur: 0.12, type: 'sine', gain: 0.05 }, at, bus); break
          case 'flute': this.tone({ f, dur: d + 0.1, type: 'sine', gain: 0.26, attack: 0.05, vib: [f * 0.012, 5.5] }, at, bus); break
          case 'pluck': this.tone({ f, dur: 0.28, type: 'triangle', gain: 0.32 }, at, bus); break
          case 'buzzy': this.tone({ f, dur: d, type: 'square', gain: 0.08 }, at, bus); break
          case 'bell': this.tone({ f, dur: d + 0.9, type: 'sine', gain: 0.18 }, at, bus); this.tone({ f: f * 2.76, dur: 0.5, type: 'sine', gain: 0.05 }, at, bus); break
          case 'wobble': this.tone({ f, dur: d + 0.1, type: 'triangle', gain: 0.26, vib: [f * 0.04, 8] }, at, bus); break
        }
      }
      const root = Number(bass[Math.floor(s / 8) % bass.length]), beat = s % 8
      if (beat === 0 || beat === 4) this.tone({ f: hz(note(root) - 12), dur: eighth * 2.2, type: 'triangle', gain: 0.32 }, at, bus)
      if (beat % 2 === 1) for (const k of [0, 2, 4]) this.tone({ f: hz(note(root + k)), dur: 0.14, type: 'triangle', gain: 0.06 }, at, bus)
      const dr = tn.drums ?? 'soft'
      if (dr !== 'none') {
        if (beat === 0 || (dr === 'bouncy' && beat === 5) || (dr === 'march' && beat === 4)) this.tone({ f: 130, to: 48, dur: 0.14, type: 'sine', gain: 0.4 }, at, bus)
        if (dr !== 'soft' ? beat === 2 || beat === 6 : beat === 4) this.noise({ f: 1900, dur: 0.09, gain: 0.14 }, at, bus)
        if (beat % 2 === 1) this.noise({ f: 7000, dur: 0.03, gain: 0.06, kind: 'highpass' }, at, bus)
      }
      this.step++
      this.nextAt += s % 2 ? eighth * 0.92 : eighth * 1.08
    }
  }
}
