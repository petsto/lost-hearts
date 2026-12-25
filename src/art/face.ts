import { BufferAttribute, type CanvasTexture, type ColorRepresentation, Mesh, PlaneGeometry, type ShaderMaterial } from 'three'
import { makeRng } from '../core/math'
import { canvasTexture, decal, INK } from './crayon'

export type Mood = 'happy' | 'joy' | 'grumpy' | 'sad' | 'sleepy' | 'wow' | 'wink' | 'silly' | 'dizzy' | 'sneeze'
export interface FaceStyle {
  lashes?: boolean
  /** Round cheeks colour, or leave out for none. */
  cheeks?: string
  /** 'big' = scribbled ovals like the planets in the drawing, 'dot' = small dots like the banana. */
  eyes?: 'big' | 'dot'
  ink?: string
  /** Extra on top: drawn after the face, in a 512x384 canvas. */
  extra?: (g: CanvasRenderingContext2D, mood: Mood) => void
}

type G2 = CanvasRenderingContext2D
function scribbleOval(g: G2, x: number, y: number, rx: number, ry: number, ink: string, seed: number) {
  const r = makeRng(seed)
  g.save()
  g.strokeStyle = g.fillStyle = ink
  g.lineCap = 'round'
  g.globalAlpha = 0.82
  g.beginPath()
  g.ellipse(x, y, rx, ry, 0, 0, 7)
  g.fill()
  g.globalAlpha = 0.95
  g.lineWidth = 4
  for (let i = 0; i < 26; i++) {
    const a = -1 + (2 * i) / 25
    const h = Math.sqrt(Math.max(0, 1 - a * a)) * ry * (1 + r() * 0.12)
    g.beginPath()
    g.moveTo(x + a * rx + (r() - 0.5) * 5, y - h)
    g.lineTo(x + a * rx + (r() - 0.5) * 9, y + h)
    g.stroke()
  }
  g.restore()
}
function arc(g: G2, pts: number[], width: number, ink: string) {
  g.strokeStyle = ink
  g.lineWidth = width
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  g.moveTo(pts[0], pts[1])
  if (pts.length === 6) g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5])
  else for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1])
  g.stroke()
}

/** Paints a face in the drawing's style on a 512x384 canvas. */
export function drawFace(g: G2, mood: Mood, s: FaceStyle = {}, talk = false) {
  const ink = s.ink ?? INK
  const dot = s.eyes === 'dot'
  const ex = dot ? 88 : 118, ey = 165, rx = dot ? 17 : 44, ry = dot ? 26 : 66
  if (s.cheeks) {
    g.fillStyle = s.cheeks
    g.globalAlpha = 0.55
    for (const sx of [-1, 1]) {
      g.beginPath()
      g.ellipse(256 + sx * (ex + 72), 262, 38, 25, 0, 0, 7)
      g.fill()
    }
    g.globalAlpha = 1
  }
  for (const sx of [-1, 1]) {
    const x = 256 + sx * ex
    if (mood === 'joy' || (mood === 'wink' && sx === 1)) arc(g, [x - rx, ey + 22, x, ey - ry * 0.9, x + rx, ey + 22], 12, ink)
    else if (mood === 'sleepy') arc(g, [x - rx, ey, x, ey + ry * 0.8, x + rx, ey], 12, ink)
    else if (mood === 'sneeze') arc(g, [x - rx * 1.05, ey + 4, x, ey + 10, x + rx * 1.05, ey + 4], 13, ink) // eyes simply shut
    else if (mood === 'dizzy') {
      arc(g, [x - 30, ey - 30, x + 30, ey + 30], 11, ink)
      arc(g, [x + 30, ey - 30, x - 30, ey + 30], 11, ink)
    } else {
      const k = mood === 'wow' ? 1.18 : 1
      scribbleOval(g, x, ey, rx * k, ry * k * (mood === 'grumpy' ? 0.82 : 1), ink, 3 + sx)
      g.fillStyle = '#fffdf6'
      g.beginPath()
      g.ellipse(x - rx * 0.25 + (mood === 'silly' ? sx * 14 : 0), ey - ry * 0.4, rx * 0.24, ry * 0.2, 0, 0, 7)
      g.fill()
    }
    if (mood === 'grumpy') arc(g, [x - sx * rx * 1.25, ey - ry * 0.6, x + sx * rx * 1.2, ey - ry * 1.45], 14, ink)
    if (mood === 'sad') arc(g, [x - sx * rx * 1.1, ey - ry * 1.55, x + sx * rx * 1.2, ey - ry * 1.15], 11, ink)
    if (s.lashes && mood !== 'grumpy') {
      const lx = x + sx * rx * 0.85
      arc(g, [lx, ey - ry * 0.6, lx + sx * 38, ey - ry * 1.12], 7, ink)
      arc(g, [lx + sx * 5, ey - ry * 0.25, lx + sx * 46, ey - ry * 0.5], 7, ink)
      arc(g, [lx + sx * 5, ey + ry * 0.1, lx + sx * 42, ey + ry * 0.12], 6, ink)
    }
  }
  const my = dot ? 205 : 216
  if (talk || mood === 'wow' || mood === 'sneeze') {
    g.fillStyle = ink
    g.beginPath()
    g.ellipse(256, my + 22, 24, talk ? 20 : 30, 0, 0, 7)
    g.fill()
    g.fillStyle = '#e9577f'
    g.beginPath()
    g.ellipse(256, my + 32, 13, 9, 0, 0, 7)
    g.fill()
  } else if (mood === 'grumpy' || mood === 'sad') arc(g, [222, my + 36, 256, my - 2, 290, my + 36], 9, ink)
  else if (mood === 'joy') {
    g.fillStyle = ink
    g.beginPath()
    g.moveTo(208, my + 2)
    g.quadraticCurveTo(256, my + 88, 304, my + 2)
    g.closePath()
    g.fill()
    g.fillStyle = '#e9577f'
    g.beginPath()
    g.ellipse(256, my + 30, 20, 11, 0, 0, 7)
    g.fill()
  } else if (mood === 'silly') {
    arc(g, [216, my + 4, 256, my + 48, 300, my], 10, ink)
    g.fillStyle = '#f0668d'
    g.strokeStyle = ink
    g.lineWidth = 6
    g.beginPath()
    g.ellipse(276, my + 38, 15, 23, -0.2, 0, 7)
    g.fill()
    g.stroke()
  } else if (mood === 'sleepy') arc(g, [240, my + 20, 256, my + 34, 272, my + 20], 9, ink)
  else arc(g, [228, my, 254, my + 62, 286, my - 6], 9, ink)
  s.extra?.(g, mood)
}

/** The tiny smiling heart with a string that everyone in the drawing wears. 256x320 canvas. */
export function drawHeartling(g: G2, fill: string | null, opts: { broken?: boolean } = {}) {
  g.lineCap = g.lineJoin = 'round'
  const outline = () => {
    g.beginPath()
    g.moveTo(126, 90)
    g.bezierCurveTo(110, 20, 30, 14, 22, 92)
    g.bezierCurveTo(16, 150, 96, 190, 122, 246)
    g.bezierCurveTo(140, 190, 236, 150, 234, 84)
    g.bezierCurveTo(226, 12, 146, 18, 126, 90)
    g.closePath()
  }
  outline()
  if (fill) {
    g.save()
    g.clip()
    g.fillStyle = fill
    g.globalAlpha = 0.75
    g.fillRect(0, 0, 256, 320)
    g.globalAlpha = 0.9
    g.strokeStyle = fill
    g.lineWidth = 9
    for (let i = -10; i < 24; i++) arc(g, [i * 15, 0, i * 15 + 70, 280], 8, fill)
    g.restore()
  }
  g.strokeStyle = INK
  g.lineWidth = 9
  if (opts.broken) g.setLineDash([18, 20])
  outline() // the scribbles above replaced the path
  g.stroke()
  g.setLineDash([])
  if (opts.broken) return
  arc(g, [122, 246, 132, 280, 124, 312], 9, INK)
  arc(g, [88, 92, 89, 118], 9, INK)
  arc(g, [168, 90, 169, 116], 9, INK)
  arc(g, [112, 122, 128, 146, 146, 120], 7, INK)
}

const cache = new Map<string, CanvasTexture>()
const styleIds = new WeakMap<object, number>()
let styleN = 0
function faceTexture(mood: Mood, style: FaceStyle, talk: boolean) {
  const plain = !style.extra
  let sid: string
  if (plain) sid = JSON.stringify(style)
  else {
    if (!styleIds.has(style)) styleIds.set(style, ++styleN)
    sid = `#${styleIds.get(style)}`
  }
  const key = `${mood}|${talk}|${sid}`
  let tex = cache.get(key)
  if (!tex) {
    tex = canvasTexture(512, 384, (g) => drawFace(g, mood, style, talk))
    tex.userData.shared = true
    cache.set(key, tex)
  }
  return tex
}
const heartCache = new Map<string, CanvasTexture>()
export function heartlingTexture(fill: string | null, broken = false) {
  const key = `${fill}|${broken}`
  let tex = heartCache.get(key)
  if (!tex) {
    tex = canvasTexture(256, 320, (g) => drawHeartling(g, fill, { broken }))
    tex.userData.shared = true
    heartCache.set(key, tex)
  }
  return tex
}

/** Flat sticker geometry, optionally wrapped around a ball of radius `bend` centred on the origin, facing +Z. */
export function stickerGeometry(w: number, h: number, bend = 0) {
  const geo = new PlaneGeometry(w, h, bend ? 16 : 1, bend ? 12 : 1)
  if (bend) {
    const p = geo.attributes.position as BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) / bend, b = p.getY(i) / bend
      p.setXYZ(i, Math.sin(a) * Math.cos(b) * bend, Math.sin(b) * bend, Math.cos(a) * Math.cos(b) * bend)
    }
    geo.computeBoundingSphere()
  }
  return geo
}

/** A face sticker that can change mood, blink and talk. Add it to an object facing +Z. */
export class Face extends Mesh {
  mood: Mood
  talking = false
  private clock = Math.random() * 4
  constructor(width: number, mood: Mood = 'happy', public style: FaceStyle = {}, bend = 0) {
    super(stickerGeometry(width, width * 0.75, bend), decal(faceTexture(mood, style, false)))
    this.mood = mood
    this.renderOrder = 2
  }
  setMood(mood: Mood) {
    this.mood = mood
    this.refresh(false)
  }
  private refresh(open: boolean) {
    ;(this.material as ShaderMaterial).uniforms.map.value = faceTexture(this.mood, this.style, open)
  }
  /** Call every frame for mouth flaps. */
  update(dt: number) {
    this.clock += dt
    this.refresh(this.talking && Math.floor(this.clock * 7) % 2 === 0)
  }
}

export function makeHeartling(size: number, color: ColorRepresentation | null = '#f7a3b5', bend = 0, broken = false) {
  const m = new Mesh(stickerGeometry(size, size * 1.25, bend), decal(heartlingTexture(color as string | null, broken)))
  m.renderOrder = 3
  return m
}
