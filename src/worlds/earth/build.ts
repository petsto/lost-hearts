import { IcosahedronGeometry, InstancedMesh, Matrix4, Object3D, Quaternion, Vector3 } from 'three'
import { kit } from '../../art/kit'
import type { Surface } from '../../game/api'
import { isLand, PEN } from './ground'
import { buildResidents, FENCE } from './herd'
import { away, C, chicken, snail, sock, weld } from './models'
import { CLUCK, GOSHO, T } from './text'

const m = new Matrix4(), q = new Quaternion(), p = new Vector3(), s = new Vector3()
/** Puts copy `o` at `spot`, first moved by `local`. */
function copy(o: Object3D, spot: Object3D, local?: Object3D) {
  spot.updateMatrix()
  m.copy(spot.matrix)
  if (local) {
    local.updateMatrix()
    m.multiply(local.matrix)
  }
  m.decompose(p, q, s)
  o.position.copy(p)
  o.quaternion.copy(q)
  o.scale.copy(s)
}

function forest(w: Surface) {
  const avoid: [number, number, number][] = [[...PEN, 32], [-21, 0, 20], [40, 52, 17], [-26, -40, 12], [-25, -95, 12], [48, 138, 12], [50, 2, 9], [-40, -120, 11], [50, 68, 8], [-84, 0, 8]]
  /** Up to `n` free places on green ground. */
  const spots = (n: number, minScale: number, maxScale: number, latRange: [number, number], solid = 0, keep = avoid) => w
    .scatter(n * 5, () => new Object3D(), { minScale, maxScale, latRange, avoid: [...keep, [-21, 0, 11]] })
    .filter((o) => {
      if (isLand(...w.shape.latLon(o.position)) && n-- > 0) return true
      o.removeFromParent()
      return false
    })
    .map((o) => {
      if (solid) w.solid(o.position, solid)
      return o
    })
  const apples = spots(14, 2.9, 4, [-66, 62], 0.6)
  const crown = weld(kit.at(kit.ball(0.29, C.green, { lumpy: 0.16, seed: 3 }), 0, 0.74, 0), kit.at(kit.ball(0.19, C.green, { lumpy: 0.2 }), 0.22, 0.6, 0), kit.at(kit.ball(0.18, C.green, { lumpy: 0.2 }), -0.21, 0.63, -0.03))
  const fruit = weld(kit.at(kit.ball(0.055, C.apple), 0.27, 0.68, 0.17), kit.at(kit.ball(0.055, C.apple), -0.25, 0.7, 0.14), kit.at(kit.ball(0.055, C.apple), 0.05, 0.98, 0.17), kit.at(kit.ball(0.055, C.apple), 0.02, 0.72, -0.3), kit.at(kit.ball(0.055, C.apple), 0.25, 0.7, -0.17))
  const face = kit.face(0.44, 'happy', { eyes: 'dot', cheeks: C.cheek }, 0.312)
  const faces = new InstancedMesh(face.geometry, face.material, apples.length), at = kit.at(new Object3D(), 0, 0.75, 0), d = new Object3D()
  apples.forEach((t, i) => {
    copy(d, t, at)
    d.updateMatrix()
    faces.setMatrixAt(i, d.matrix)
  })
  faces.frustumCulled = false
  faces.renderOrder = 2
  const each = (list: Object3D[]) => (i: number, o: Object3D) => copy(o, list[i])
  w.root.add(
    kit.many(kit.cyl(0.05, 0.075, 0.6, C.wood).geometry, apples.length, C.wood, each(apples)),
    kit.many(crown, apples.length, '#6fae3a', each(apples)),
    kit.many(fruit, apples.length, C.apple, each(apples)),
    faces,
  )
  const pines = spots(9, 2.8, 4.2, [-70, 64], 0.6)
  w.root.add(kit.many(kit.cyl(0.05, 0.07, 0.35, C.wood).geometry, pines.length, C.wood, each(pines)))
  for (let i = 0; i < 3; i++) w.root.add(kit.many(kit.at(kit.cone(0.28 - i * 0.06, 0.36, C.green), 0, 0, 0).geometry.translate(0, 0.25 + i * 0.22, 0), pines.length, ['#5d9a34', '#6aa83a', '#7fb93e'][i], each(pines)))

  // Flowers: stems, petals and middles are one draw call each.
  const beds = spots(44, 0.6, 1, [-74, 64], 0, [[...PEN, 14]])
  const petals = weld(...[0, 1, 2, 3, 4].map((i) => {
    const b = kit.at(kit.mesh(new IcosahedronGeometry(0.17, 2), C.white), Math.cos(i * 1.257) * 0.2, Math.sin(i * 1.257) * 0.2, 0)
    b.scale.z = 0.5
    return b
  })).rotateX(-0.75).translate(0, 1, 0)
  const cols = [C.magenta, C.sun, '#ffffff', '#f0668d', '#f3a043']
  w.root.add(
    kit.many(kit.cyl(0.035, 0.035, 1, C.green).geometry, beds.length, '#5d9a34', each(beds)),
    kit.many(petals, beds.length, '#ffffff', (i, o) => {
      copy(o, beds[i])
      return cols[i % cols.length]
    }),
    kit.many(kit.ball(0.13, C.sun).geometry.translate(0, 0, 0.06).rotateX(-0.75).translate(0, 1, 0), beds.length, '#ffffff', (i, o) => {
      copy(o, beds[i])
      return i % cols.length === 1 ? '#d98148' : C.sun
    }),
  )
}

function pen(w: Surface) {
  // The gap looks at the way she comes from.
  const posts = Array.from({ length: 13 }, (_, i) => away(w.shape, ...PEN, 262 + i * 24, FENCE)), up = new Vector3()
  const geo = weld(kit.cyl(0.17, 0.17, 0.75, C.white), kit.at(kit.cone(0.17, 0.25, C.white), 0, 0.75, 0))
  const d = new Object3D(), centre = w.point(...PEN)
  w.root.add(kit.many(geo, posts.length, '#fffaf0', (i, o) => {
    w.stand(d, posts[i], { face: centre })
    copy(o, d)
  }))
  d.removeFromParent()
  for (const h of [0.32, 0.62]) w.root.add(kit.tube(posts.map((v) => { const u = w.shape.up(v, up); return [v.x + u.x * h, v.y + u.y * h, v.z + u.z * h] }), 0.055, '#fffaf0'))

  const board = kit.group(kit.cyl(0.08, 0.1, 1.5, C.wood), kit.at(kit.box(1.5, 0.95, 0.16, '#f0b45f', { lumpy: 0.08 }), 0, 1.6, 0), kit.at(kit.heart(0.33, '#f0668d', { string: false, depth: 0.3 }), 0, 1.6, 0.14), kit.at(kit.heart(0.33, '#f0668d', { string: false, depth: 0.3 }), 0, 1.6, -0.14))
  w.stand(board, away(w.shape, ...PEN, 214, FENCE + 0.9), { face: away(w.shape, ...PEN, 240, 14) })

  const hen = chicken('#fffaf0', 1.55)
  w.npc({
    object: hen.root, face: hen.face, at: [31, 96], heading: 200, speaker: CLUCK, solid: 0.7,
    lines: () => (w.isDone('herd') ? [{ who: CLUCK, mood: 'joy', text: T.cluckDone }] : [{ who: CLUCK, text: T.cluck1 }, { who: CLUCK, text: T.cluck2 }]),
  })

  // The little yellow house next door.
  const home = kit.group(
    kit.at(kit.box(2.6, 2, 2.2, C.sun, { lumpy: 0.06 }), 0, 0.95, 0),
    kit.at(kit.cone(2.25, 1.5, C.magenta, { sides: 4 }), 0, 1.9, 0, 0, Math.PI / 4),
    kit.at(kit.box(0.4, 0.9, 0.4, C.apple), 0.75, 2.8, -0.35),
    kit.at(kit.cyl(0.3, 0.3, 0.12, C.sea), 0, 2.35, 0.95, Math.PI / 2 - 0.6),
    kit.at(kit.box(0.62, 0.95, 0.12, C.brown), 0.8, 0.45, 1.1),
    kit.at(kit.face(1.6, 'happy', { lashes: true, cheeks: C.cheek }), -0.35, 1.15, 1.16),
  )
  w.stand(home, w.point(48, 138), { face: centre })
  w.solid(w.point(48, 138), 1.7, 3)
}

function props(w: Surface) {
  // "Somebody left them after colouring Earth."
  const crayon = (c: string, h: number) => kit.group(kit.cyl(0.5, 0.5, h, c), kit.at(kit.cone(0.44, 0.9, c), 0, h, 0), kit.at(kit.cyl(0.535, 0.535, h * 0.62, C.white), 0, h * 0.19, 0), kit.at(kit.cyl(0.555, 0.555, 0.2, c), 0, h * 0.68, 0), kit.at(kit.cyl(0.555, 0.555, 0.2, c), 0, h * 0.28, 0))
  const trio = kit.group(kit.at(crayon(C.sea, 3.8), -0.9, -0.3, 0, 0, 0, 0.16), kit.at(crayon(C.green, 4.6), 0.35, -0.3, -0.35, -0.08, 0, -0.06), kit.at(crayon(C.brown, 3.1), 1.5, -0.3, 0.25, 0.08, 0, -0.26))
  w.stand(trio, w.point(-26, -40), { face: w.point(-8, 6) })
  w.solid(w.point(-26, -40), 1.7, 4)

  // Washing day. None of the socks match.
  const line = kit.group(
    kit.at(kit.cyl(0.08, 0.1, 2.6, C.wood), -2.3, 0, 0), kit.at(kit.cyl(0.08, 0.1, 2.6, C.wood), 2.3, 0, 0),
    kit.tube([[-2.3, 2.5, 0], [-1.1, 2.24, 0], [0, 2.16, 0], [1.1, 2.24, 0], [2.3, 2.5, 0]], 0.03, C.ink),
    ...[C.green, C.sun, '#f0668d', C.pale].map((c, i) => kit.at(sock(c, 0.62), -1.5 + i * 0.95, 1.62 - (i % 3 ? 0.06 : 0), 0, 0, i % 2 ? 0.3 : -0.2)),
  )
  w.place(line, -25, -95, { heading: 60 })
  w.onUpdate((_dt, t) => {
    for (let i = 0; i < 4; i++) line.children[3 + i].rotation.x = Math.sin(t * 1.8 + i) * 0.16
  })

  // A loose jigsaw piece shows where the puzzle is.
  const jig: [number, number][] = [[-0.9, -0.9], [-0.25, -0.9], [-0.32, -0.62], [0, -0.45], [0.32, -0.62], [0.25, -0.9], [0.9, -0.9], [0.9, -0.25], [1.2, -0.32], [1.38, 0], [1.2, 0.32], [0.9, 0.25], [0.9, 0.9], [0.25, 0.9], [0.32, 1.2], [0, 1.38], [-0.32, 1.2], [-0.25, 0.9], [-0.9, 0.9]]
  const piece = kit.group(kit.at(kit.cutout(jig, 0.35, C.sea), 0, 1.15, 0, -0.15), kit.at(kit.face(1.25, 'silly', { eyes: 'dot', cheeks: C.cheek }), 0, 1.15, 0.3, -0.15))
  w.stand(piece, w.point(16, -76), { face: w.point(-2, -52) })
  w.solid(piece.position, 0.8)

  // The Sun from the corner of the page, always smiling over the horizon.
  const sun = kit.group(kit.ball(15, C.sun, { always: true, press: -0.12 }), kit.halo(66, '#ffdf4d'), kit.face(15, 'happy', {}, 15.3))
  w.root.add(sun)
  const dir = w.point(65, -108).normalize()
  sun.position.copy(dir).multiplyScalar(105)
  w.onUpdate(() => sun.quaternion.copy(w.camera.quaternion))

  const clouds = kit.many(weld(...kit.cloud(1.9).children as never[]), 7, '#ffffff', (i, o) => copy(o, w.place(new Object3D(), [28, 5, -30, 50, -12, 20, -48][i], i * 51 + 25, { h: 12 + (i % 3) * 1.5, scale: 0.8 + (i % 3) * 0.3 })), { always: true })
  w.root.add(clouds)
  w.onUpdate((_dt, t) => (clouds.rotation.y = t * 0.012))
}

export function build(w: Surface) {
  // Start right in front of Earth's face (the core looks south, where the face would be upside down).
  w.player.teleport(9.5, 4, 355)
  forest(w)
  pen(w)
  props(w)
  buildResidents(w)

  const pearl = w.gem(0, 50, 68, { hidden: true, hint: T.hint0 })
  const gosho = snail()
  w.npc({
    object: gosho.root, face: gosho.face, at: [40, 52], heading: 215, speaker: GOSHO, solid: 0.9,
    lines: () => {
      if (pearl.found || pearl.object.visible) return [{ who: GOSHO, text: T.goshoAgain }]
      pearl.reveal()
      return [{ who: GOSHO, mood: 'joy', text: T.goshoGem }]
    },
  })
  w.gem(1, -40, -120, { h: 3.5, hint: T.hint1 })
  w.gem(2, -84, 0, { hint: T.hint2 })
}
