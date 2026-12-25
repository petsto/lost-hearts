import {
  BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, type ColorRepresentation, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group,
  IcosahedronGeometry, InstancedMesh, LatheGeometry, Mesh, Object3D, OctahedronGeometry, PlaneGeometry, Shape, type ShaderMaterial, SphereGeometry, TorusGeometry,
  TubeGeometry, Vector2, Vector3, Color, type Texture,
} from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { makeRng, noise3 } from '../core/math'
import { canvasTexture, crayon, type CrayonOpts, decal, freshId } from './crayon'
import { Face, type FaceStyle, makeHeartling, type Mood } from './face'

export interface ShapeOpts extends CrayonOpts {
  /** Hand-made lumpiness, 0..1. Default 0. Great for rocks, clouds, dough. */
  lumpy?: number
  seed?: number
}
type V3 = [number, number, number]

function lump(geo: BufferGeometry, amount: number, size: number, seed: number): BufferGeometry {
  const g = mergeVertices(geo.deleteAttribute('uv').deleteAttribute('normal'))
  const p = g.attributes.position, v = new Vector3()
  const f = 1.6 / size
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const n = noise3(v.x * f + 20, v.y * f + 20, v.z * f + 20, seed) - 0.5
    v.multiplyScalar(1 + n * amount)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

function heartShape(s = 1) {
  const h = new Shape()
  h.moveTo(0, 0.42 * s)
  h.bezierCurveTo(-0.12 * s, 0.98 * s, -0.98 * s, 1.0 * s, -0.98 * s, 0.28 * s)
  h.bezierCurveTo(-0.98 * s, -0.3 * s, -0.25 * s, -0.55 * s, 0, -1.05 * s)
  h.bezierCurveTo(0.25 * s, -0.55 * s, 0.98 * s, -0.3 * s, 0.98 * s, 0.28 * s)
  h.bezierCurveTo(0.98 * s, 1.0 * s, 0.12 * s, 0.98 * s, 0, 0.42 * s)
  return h
}

let haloTex: Texture | null = null
function haloTexture() {
  return (haloTex ??= canvasTexture(256, 256, (g) => {
    const r = makeRng(8)
    g.translate(128, 128)
    g.lineCap = 'round'
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 + r() * 0.1, a0 = 54 + r() * 16, a1 = 92 + r() * 32
      g.strokeStyle = `rgba(255,255,255,${0.6 + r() * 0.4})`
      g.lineWidth = 4 + r() * 4
      g.beginPath()
      g.moveTo(Math.cos(a) * a0, Math.sin(a) * a0)
      g.lineTo(Math.cos(a + 0.05) * a1, Math.sin(a + 0.05) * a1)
      g.stroke()
    }
  }))
}
let shadowTex: Texture | null = null
function shadowTexture() {
  return (shadowTex ??= canvasTexture(128, 128, (g) => {
    const r = makeRng(3)
    g.beginPath()
    g.arc(64, 64, 52, 0, 7)
    g.clip()
    g.strokeStyle = 'rgba(40,30,60,.55)'
    g.lineWidth = 5
    for (let i = -14; i < 30; i++) {
      g.beginPath()
      g.moveTo(i * 8 + r() * 4, 0)
      g.lineTo(i * 8 - 60 + r() * 6, 128)
      g.stroke()
    }
  }))
}

/** Building blocks. Everything returned is already crayon-coloured and ink-outlined. */
export const kit = {
  mesh(geo: BufferGeometry, color: ColorRepresentation, o: ShapeOpts = {}) {
    return new Mesh(geo, crayon(color, o))
  },
  ball(r: number, color: ColorRepresentation, o: ShapeOpts = {}) {
    const geo = o.lumpy ? lump(new IcosahedronGeometry(r, 5), o.lumpy, r, o.seed ?? 1) : new SphereGeometry(r, 28, 20)
    return this.mesh(geo, color, o)
  },
  box(w: number, h: number, d: number, color: ColorRepresentation, o: ShapeOpts = {}) {
    const geo = o.lumpy ? lump(new BoxGeometry(w, h, d, 6, 6, 6), o.lumpy, Math.max(w, h, d), o.seed ?? 1) : new BoxGeometry(w, h, d)
    return this.mesh(geo, color, o)
  },
  /** Cylinder standing on its base (y from 0 to h). */
  cyl(rTop: number, rBottom: number, h: number, color: ColorRepresentation, o: ShapeOpts & { sides?: number } = {}) {
    return this.mesh(new CylinderGeometry(rTop, rBottom, h, o.sides ?? 22).translate(0, h / 2, 0), color, o)
  },
  /** Cone standing on its base (y from 0 to h). */
  cone(r: number, h: number, color: ColorRepresentation, o: ShapeOpts & { sides?: number } = {}) {
    return this.mesh(new ConeGeometry(r, h, o.sides ?? 22).translate(0, h / 2, 0), color, o)
  },
  capsule(r: number, len: number, color: ColorRepresentation, o: ShapeOpts = {}) {
    return this.mesh(new CapsuleGeometry(r, len, 6, 16), color, o)
  },
  ring(r: number, tube: number, color: ColorRepresentation, o: ShapeOpts = {}) {
    return this.mesh(new TorusGeometry(r, tube, 12, 40), color, o)
  },
  rock(r: number, color: ColorRepresentation, o: ShapeOpts = {}) {
    return this.mesh(lump(new IcosahedronGeometry(r, 1), o.lumpy ?? 0.7, r, o.seed ?? 1).toNonIndexed(), color, o)
  },
  gem(r: number, color: ColorRepresentation, o: ShapeOpts = {}) {
    const m = this.mesh(new OctahedronGeometry(r).scale(0.78, 1.15, 0.78), color, o)
    m.geometry.computeVertexNormals()
    return m
  },
  /** Bendy tube through points. `taper` shrinks it towards the end. */
  tube(points: V3[], r: number, color: ColorRepresentation, o: ShapeOpts & { closed?: boolean; taper?: number } = {}) {
    const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), o.closed)
    const seg = Math.max(12, points.length * 7), geo = new TubeGeometry(curve, seg, r, 10, o.closed)
    if (o.taper) {
      const p = geo.attributes.position, v = new Vector3(), c = new Vector3()
      for (let i = 0; i <= seg; i++) {
        curve.getPointAt(i / seg, c)
        for (let j = 0; j <= 10; j++) {
          const k = i * 11 + j
          v.fromBufferAttribute(p, k).sub(c).multiplyScalar(1 - (o.taper * i) / seg).add(c)
          p.setXYZ(k, v.x, v.y, v.z)
        }
      }
    }
    return this.mesh(geo, color, o)
  },
  /** Spin a [radius, y] outline around the Y axis: vases, mushrooms, cups. */
  lathe(outline: [number, number][], color: ColorRepresentation, o: ShapeOpts = {}) {
    return this.mesh(new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), 26), color, { doubleSide: true, ...o })
  },
  /** Flat cut-out with thickness, standing in the XY plane, centred in Z. */
  cutout(outline: [number, number][] | Shape, depth: number, color: ColorRepresentation, o: ShapeOpts & { bevel?: number } = {}) {
    const s = outline instanceof Shape ? outline : new Shape(outline.map(([x, y]) => new Vector2(x, y)))
    const b = o.bevel ?? depth * 0.25
    const geo = new ExtrudeGeometry(s, { depth, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 14 })
    return this.mesh(geo.translate(0, 0, -depth / 2), color, o)
  },
  star(r: number, color: ColorRepresentation, o: ShapeOpts & { points?: number; inner?: number; depth?: number } = {}) {
    const n = o.points ?? 5, pts: [number, number][] = []
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r * (o.inner ?? 0.48) : r
      pts.push([Math.cos(a) * q, Math.sin(a) * q])
    }
    return this.cutout(pts, o.depth ?? r * 0.28, color, o)
  },
  heartShape,
  /** Solid heart, about 2*size wide, optionally with the smiling face and string from the drawing. */
  heart(size: number, color: ColorRepresentation, o: ShapeOpts & { face?: boolean; string?: boolean; depth?: number } = {}) {
    const g = new Group()
    const body = this.cutout(heartShape(size), (o.depth ?? 0.42) * size, color, { bevel: 0.2 * size, ...o })
    g.add(body)
    if (o.face !== false && size > 0.2) {
      for (const s of [1, -1]) {
        const f = new Face(size * 1.25, 'happy', { eyes: 'dot' })
        f.position.set(0, 0.12 * size, s * ((o.depth ?? 0.42) * size * 0.5 + 0.215 * size))
        if (s < 0) f.rotation.y = Math.PI
        g.add(f)
      }
    }
    if (o.string !== false) {
      g.add(this.tube([[0, -1.1 * size, 0], [0.1 * size, -1.35 * size, 0], [-0.06 * size, -1.65 * size, 0], [0.04 * size, -1.95 * size, 0]], 0.035 * size + 0.008, '#3a2f3a', { always: o.always }))
    }
    return g
  },
  /** Face sticker. `bend` = radius of the ball it is stuck on (then leave it at the ball's centre, turned to face +Z). */
  face(width: number, mood: Mood = 'happy', style: FaceStyle = {}, bend = 0) {
    return new Face(width, mood, style, bend)
  },
  heartling: makeHeartling,
  /** Scribbled rays that always face the camera. Marks things you can pick up. */
  halo(size: number, color: ColorRepresentation = '#ffd21f') {
    const m = new Mesh(new PlaneGeometry(size, size), decal(haloTexture(), { color, opacity: 0.95 }))
    m.renderOrder = 1
    m.onBeforeRender = (_r, _s, cam) => {
      const par = m.parent
      if (!par) return
      m.quaternion.copy(cam.quaternion)
      par.getWorldQuaternion(tmpQ.quaternion).invert()
      m.quaternion.premultiply(tmpQ.quaternion)
    }
    return m
  },
  /** Scribbled blob shadow lying on the ground. */
  shadow(size: number) {
    const m = new Mesh(new PlaneGeometry(size, size).rotateX(-Math.PI / 2).translate(0, 0.04, 0), decal(shadowTexture(), { opacity: 0.8 }))
    m.renderOrder = 1
    return m
  },
  /** Your own drawing on a flat sticker. Canvas is w*128 by h*128 pixels unless `px` says otherwise. */
  sticker(w: number, h: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void, px = 128) {
    const W = Math.ceil(w * px), H = Math.ceil(h * px)
    const m = new Mesh(new PlaneGeometry(w, h), decal(canvasTexture(W, H, (g) => draw(g, W, H)), { doubleSide: true }))
    m.renderOrder = 2
    return m
  },
  /** Many copies of one shape in a single draw call. `place(i, dummy)` positions copy i and may return its colour. */
  many(geo: BufferGeometry, count: number, color: ColorRepresentation, place: (i: number, o: Object3D) => ColorRepresentation | void, o: ShapeOpts = {}) {
    const m = new InstancedMesh(geo, crayon(color, o), count), d = new Object3D(), c = new Color()
    for (let i = 0; i < count; i++) {
      d.position.set(0, 0, 0)
      d.quaternion.identity()
      d.scale.setScalar(1)
      const col = place(i, d)
      d.updateMatrix()
      m.setMatrixAt(i, d.matrix)
      if (col !== undefined) m.setColorAt(i, c.set(col as ColorRepresentation))
    }
    m.frustumCulled = false
    return m
  },
  group(...children: Object3D[]) {
    const g = new Group()
    if (children.length) g.add(...children)
    return g
  },
  at<T extends Object3D>(o: T, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): T {
    o.position.set(x, y, z)
    o.rotation.set(rx, ry, rz)
    return o
  },

  // --- ready-made scenery ---------------------------------------------------
  tree(o: { h?: number; leaf?: ColorRepresentation; trunk?: ColorRepresentation; seed?: number; style?: 'round' | 'pine' | 'palm' } = {}) {
    const g = new Group(), h = o.h ?? 3, leaf = o.leaf ?? '#6fae3a', trunk = o.trunk ?? '#a4622f', r = makeRng(o.seed ?? 1)
    if (o.style === 'pine') {
      g.add(this.cyl(h * 0.05, h * 0.07, h * 0.35, trunk))
      for (let i = 0; i < 3; i++) g.add(this.at(this.cone(h * (0.28 - i * 0.06), h * 0.36, leaf, { sway: 0.01 }), 0, h * (0.25 + i * 0.22), 0, 0, r() * 3))
    } else if (o.style === 'palm') {
      g.add(this.tube([[0, 0, 0], [h * 0.05, h * 0.5, 0], [h * 0.16, h * 0.95, 0]], h * 0.05, trunk, { taper: 0.4 }))
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = h * 0.45
        g.add(this.tube([[h * 0.16, h * 0.95, 0], [h * 0.16 + c * q * 0.6, h * 1.05, s * q * 0.6], [h * 0.16 + c * q, h * 0.82, s * q]], h * 0.05, leaf, { taper: 0.9 }))
      }
    } else {
      g.add(this.cyl(h * 0.045, h * 0.07, h * 0.6, trunk))
      const id = freshId()
      g.add(this.at(this.ball(h * 0.27, leaf, { lumpy: 0.3, id, seed: 1 + Math.floor(r() * 99) }), 0, h * 0.74, 0))
      g.add(this.at(this.ball(h * 0.18, leaf, { lumpy: 0.3, id }), h * 0.2, h * 0.6, h * 0.05))
      g.add(this.at(this.ball(h * 0.17, leaf, { lumpy: 0.3, id }), -h * 0.19, h * 0.64, -h * 0.04))
    }
    return g
  },
  flower(color: ColorRepresentation = '#e94fb0', h = 0.8, middle: ColorRepresentation = '#ffd21f') {
    const g = new Group()
    g.add(this.tube([[0, 0, 0], [0.04, h * 0.5, 0], [0, h, 0]], 0.03, '#5d9a34', { sway: 0.05 }))
    const head = new Group()
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      const p = this.ball(h * 0.17, color)
      p.scale.z = 0.5
      p.position.set(Math.cos(a) * h * 0.2, Math.sin(a) * h * 0.2, 0)
      head.add(p)
    }
    head.add(this.at(this.ball(h * 0.13, middle), 0, 0, h * 0.06))
    head.position.y = h
    head.rotation.x = -0.6
    g.add(head)
    return g
  },
  cloud(size = 1, color: ColorRepresentation = '#ffffff', o: ShapeOpts = {}) {
    const g = new Group(), id = freshId()
    const puffs: number[][] = [[0, 0, 0, 0.55], [0.55, -0.06, 0.05, 0.4], [-0.55, -0.05, 0, 0.42], [0.22, 0.26, -0.05, 0.38], [-0.26, 0.22, 0.05, 0.34]]
    for (const [x, y, z, r] of puffs) g.add(this.at(this.ball(r * size, color, { id, ...o }), x * size, y * size, z * size))
    return g
  },
}
const tmpQ = new Object3D()
export type Kit = typeof kit

/** Free GPU memory of a whole subtree. Shared textures are kept. */
export function disposeTree(root: Object3D) {
  root.traverse((o) => {
    const m = o as Mesh
    if (!m.isMesh) return
    m.geometry.dispose()
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      const map = (mat as ShaderMaterial).uniforms?.map?.value as Texture | undefined
      if (map && !map.userData.shared) map.dispose()
      mat.dispose()
    }
  })
  root.removeFromParent()
}
