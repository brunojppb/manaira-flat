import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { group, box, sphere, cyl, mat, mesh, shape, wood, cloth, batch } from './materials.js'

const chalk = '#fff9ee',
  iron = '#302d2c',
  gold = '#bf873d',
  screen = '#1f1e23',
  oak = '#dfac72'
const sides = [-1, 1]
const half = Math.PI / 2
function rod(p, a, b, r, m) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b)
  const center = start.clone().lerp(end, 0.5)
  const shaft = cyl(p, center.x, center.y, center.z, r, start.distanceTo(end), m)
  shaft.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize())
  return shaft
}
function bend(p, points, r, m, closed = false) {
  const geo = shape(
    'tube' + JSON.stringify([points, r, closed]),
    () =>
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          points.map((v) => new T.Vector3(...v)),
          closed,
        ),
        36,
        r,
        8,
        closed,
      ),
  )
  return mesh(p, geo, m, 0, 0, 0)
}
function roundFace(p, x, y, z, w, h, r, m) {
  const geo = shape('round' + [w, h, r], () => {
    const path = new T.Shape(),
      a = w / 2,
      b = h / 2
    path.moveTo(-a + r, -b)
    path.lineTo(a - r, -b)
    path.quadraticCurveTo(a, -b, a, -b + r)
    path.lineTo(a, b - r)
    path.quadraticCurveTo(a, b, a - r, b)
    path.lineTo(-a + r, b)
    path.quadraticCurveTo(-a, b, -a, b - r)
    path.lineTo(-a, -b + r)
    path.quadraticCurveTo(-a, -b, -a + r, -b)
    return new T.ShapeGeometry(path)
  })
  return mesh(p, geo, m, x, y, z)
}
function foliage(p, x, y, z, trail = false) {
  const g = group(p, x, y, z)
  cyl(g, 0, 0.061, 0, 0.074, 0.122, trail ? '#cfad76' : chalk, 0.86)
  cyl(g, 0, 0.122, 0, 0.067, 0.005, '#50442d')
  for (let i = 0; i < 17; i++) {
    const leaf = group(g, 0, 0.13, 0)
    leaf.rotation.y = i * 2.4
    sphere(
      leaf,
      0,
      0.084 - i * 0.003,
      0.059,
      0.054,
      0.19,
      0.018,
      ['#41612d', '#789338', '#98a64a'][i % 3],
    ).rotation.x = 0.48 + i * 0.059
  }
  if (!trail) return
  for (let j = 0; j < 3; j++) {
    const stem = group(g, (j - 1) * 0.052, 0.15, 0)
    const length = [0.51, 0.78, 0.38][j]
    bend(
      stem,
      [
        [0, 0, 0],
        [0, 0.02, 0.13],
        [0, -0.1, 0.2],
        [0.017, -length * 0.74, 0.21],
        [-0.013, -length, 0.22],
      ],
      0.003,
      '#53612e',
    )
    for (let i = 0; i < length * 19; i++) {
      const s = i % 2 ? 1 : -1
      const leaf = sphere(
        stem,
        s * 0.023,
        -i * 0.052,
        0.207,
        0.057,
        0.087,
        0.021,
        ['#538036', '#8fa339', '#738837'][i % 3],
      )
      leaf.rotation.set(-0.2, i * 0.56, s * -0.76)
    }
  }
}

function bike(g, c) {
  for (const s of sides) {
    const x = s * 0.407
    cyl(g, x, 0.064, 0, 0.041, 0.475, iron).rotation.x = half
    for (const t of sides) cyl(g, x, 0.064, t * 0.226, 0.059, 0.073, '#201e20').rotation.x = half
    rod(g, [x, 0.066, 0], [0, 0.35, 0], 0.038, iron)
  }
  rod(g, [-0.405, 0.077, 0], [0.41, 0.077, 0], 0.032, iron)
  rod(g, [0.02, 0.31, 0], [-0.19, 0.92, 0], 0.032, iron)
  rod(g, [0, 0.32, 0], [-0.12, 0.705, 0], 0.058, c)
  rod(g, [0, 0.34, 0], [0.226, 0.94, 0], 0.047, iron)
  rod(g, [0.2, 0.82, 0], [0.29, 1.123, 0], 0.028, '#474346')
  for (const [r, length, z, m] of [
    [0.265, 0.134, 0, c],
    [0.232, 0.151, 0, '#383333'],
    [0.204, 0.157, 0, '#45403d'],
    [0.058, 0.184, 0, iron],
    [0.026, 0.245, 0, '#29272b'],
  ]) {
    cyl(g, 0, 0.36, z, r, length, m).rotation.x = half
  }
  for (const s of sides) {
    const a = [-0.128 * s, 0.36 - 0.081 * s, s * 0.125]
    rod(g, [0, 0.36, s * 0.12], a, 0.015, iron)
    box(g, a[0], a[1], s * 0.171, 0.106, 0.025, 0.097, iron, 0.009)
    const strap = group(g, a[0], a[1], s * 0.166)
    bend(
      strap,
      [
        [-0.039, 0.01, 0],
        [-0.03, 0.073, 0],
        [0.027, 0.073, 0],
        [0.043, 0.01, 0],
      ],
      0.008,
      '#18171c',
    )
    const handle = group(g, 0, 0, 0)
    handle.rotation.y = s * 0.018
    bend(
      handle,
      [
        [0.285, 1.087, 0],
        [0.175, 1.079, s * 0.15],
        [0.183, 1.043, s * 0.194],
        [0.354, 1.054, s * 0.207],
        [0.455, 1.18, s * 0.21],
      ],
      0.021,
      iron,
    )
    sphere(handle, 0.455, 1.18, s * 0.21, 0.043, 0.043, 0.043, iron)
  }
  box(g, -0.202, 0.92, 0, 0.147, 0.049, 0.1, iron, 0.018)
  sphere(g, -0.245, 0.978, 0, 0.247, 0.1, 0.211, '#292423')
  sphere(g, -0.142, 0.975, 0, 0.204, 0.073, 0.109, '#292423')
  cyl(g, 0.101, 0.675, 0, 0.019, 0.075, iron)
  cyl(g, 0.101, 0.721, 0, 0.032, 0.04, '#a82820')
  const dial = group(g, 0.313, 1.18, 0)
  dial.rotation.z = 0.64
  box(dial, 0, 0, 0, 0.044, 0.223, 0.18, iron, 0.019)
  box(dial, -0.023, 0, 0, 0.005, 0.19, 0.146, '#3c4244')
  box(dial, -0.028, 0.015, 0, 0.004, 0.009, 0.081, '#a2b9af')
}
function bell(p, x, y, z, c) {
  const g = group(p, x, y, z)
  sphere(g, 0, 0.091, 0, 0.185, 0.183, 0.185, c)
  cyl(g, 0, 0.014, 0, 0.057, 0.025, c)
  bend(
    g,
    [
      [-0.048, 0.146, 0],
      [-0.07, 0.219, 0],
      [-0.055, 0.244, 0],
      [0.055, 0.244, 0],
      [0.07, 0.219, 0],
      [0.048, 0.146, 0],
    ],
    0.015,
    c,
  )
}
const labels = new Map()
function weightLabel(kg) {
  if (!labels.has(kg)) {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 64
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#eee6d7'
    ctx.font = 'bold 42px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(kg + 'kg', 64, 46)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    labels.set(kg, new T.MeshLambertMaterial({ map, alphaTest: 0.25 }))
  }
  return labels.get(kg)
}
function dumbbell(p, x, y, z, c, size = 1, kg = 5) {
  const g = group(p, x, y, z)
  g.scale.setScalar(size)
  cyl(g, 0, 0.069, 0, 0.017, 0.207, '#797574').rotation.x = half
  const hex = shape('hex-weight', () => new T.CylinderGeometry(0.077, 0.077, 0.081, 6))
  for (const s of sides) {
    const head = mesh(g, hex, c, 0, 0.069, s * 0.102)
    head.rotation.x = half
    const plate = mesh(
      g,
      shape('weight-label', () => new T.PlaneGeometry(0.102, 0.051)),
      weightLabel(kg),
      0,
      0.069,
      s * 0.144,
    )
    if (s < 0) plate.rotation.y = Math.PI
  }
}
function weights(g, c) {
  for (const s of sides) box(g, s * 0.495, 0.438, 0, 0.03, 0.876, 0.33, wood(c))
  box(g, 0, 0.44, -0.15, 0.97, 0.86, 0.025, wood('#936337'))
  for (const y of [0.018, 0.33, 0.594, 0.856]) box(g, 0, y, 0, 1.02, 0.036, 0.33, wood(c), 0.005)
  const colors = ['#f5e4cf', '#9ea07b', '#ef9888', '#36312e']
  colors.forEach((finish, i) => bell(g, (i - 1.5) * 0.231, 0.036, 0.013, finish))
  for (let i = 0; i < 6; i++) {
    const pair = Math.floor(i / 2)
    dumbbell(g, (i - 2.5) * 0.156, 0.348, 0.014, '#383435', 0.95, 8 + pair)
    dumbbell(g, (i - 2.5) * 0.156, 0.612, 0.014, '#4b4544', 0.83, 5 + pair)
  }
  foliage(g, 0.33, 0.875, -0.01, true)
}
function bands(g, c) {
  box(g, 0, 0.997, -0.026, 0.41, 0.08, 0.032, wood(oak), 0.009)
  for (const i of [-1, 0, 1]) {
    const strap = group(g, i * 0.132, 0.99, 0)
    cyl(strap, 0, 0, 0.004, 0.014, 0.053, gold).rotation.x = half
    const length = 0.386 - i * 0.022
    bend(
      strap,
      [
        [-0.017, 0, 0],
        [0, 0.019, 0],
        [0.017, 0, 0],
        [0.038, -length, 0.016],
        [0, -length - 0.032, 0.018],
        [-0.038, -length, 0.016],
      ],
      0.01,
      i === -1 ? '#838454' : c,
      true,
    )
  }
}
function pilates(g, c) {
  box(g, 0, 0.997, -0.026, 0.39, 0.08, 0.032, wood(oak), 0.009)
  for (const i of [-1, 0, 1]) cyl(g, 0.14 * i, 0.993, 0, 0.014, 0.053, gold).rotation.x = half
  mesh(
    g,
    shape('pilates', () => new T.TorusGeometry(0.16, 0.011, 10, 48)),
    c,
    0,
    0.823,
    0.006,
  )
  for (const s of sides) box(g, s * 0.164, 0.823, 0.004, 0.045, 0.142, 0.055, c, 0.019)
}
function wristShelf(g, c) {
  box(g, 0, 0.372, 0, 0.88, 0.044, 0.19, wood(oak), 0.019)
  for (const j of [0, 1]) {
    const x = -0.282 + j * 0.184
    cyl(g, x, 0.446, 0, 0.067, 0.101, iron)
    for (let i = 0; i < 9; i++) {
      const p = group(g, x, 0.446, 0)
      p.rotation.y = (i * 2 * Math.PI) / 9
      box(p, 0, 0, 0.065, 0.039, 0.113, 0.023, c, 0.009)
    }
    const w = group(g, 0.157 + 0.14 * j, 0.419, 0)
    w.rotation.y = -0.5
    cyl(w, 0, 0, 0, 0.018, 0.149, c).rotation.x = half
    for (const s of sides) sphere(w, 0, 0, s * 0.063, 0.053, 0.053, 0.06, c)
  }
}
function desk(g, c) {
  const surface = wood(c)
  box(g, 0, 0.743, 0, 1.28, 0.056, 0.6, surface, 0.006)
  for (const s of sides) box(g, s * 0.616, 0.36, 0, 0.048, 0.72, 0.6, surface, 0.005)
  box(g, 0, 0.653, -0.235, 1.2, 0.145, 0.046, surface)
  box(g, 0.012, 0.788, -0.122, 0.258, 0.024, 0.155, '#82746a', 0.009)
  box(g, 0.012, 0.919, -0.139, 0.069, 0.258, 0.047, '#99897c')
  box(g, 0.012, 1.116, -0.134, 0.604, 0.356, 0.041, iron, 0.012)
  box(g, 0.012, 1.116, -0.111, 0.58, 0.33, 0.007, screen)
  box(g, 0.086, 0.785, 0.13, 0.315, 0.018, 0.213, '#817975', 0.007)
  for (let i = 0; i < 5; i++) box(g, 0.086, 0.796, 0.07 + 0.017 * i, 0.287, 0.003, 0.014, iron)
  box(g, 0.086, 0.796, 0.197, 0.109, 0.002, 0.051, '#9c9690')
  const lid = group(g, 0.086, 0.794, 0.023)
  lid.rotation.x = -0.24
  box(lid, 0, 0.103, 0, 0.316, 0.206, 0.013, '#615650', 0.006)
  box(lid, 0, 0.106, 0.008, 0.3, 0.185, 0.004, '#343133')
  foliage(g, 0.487, 0.771, -0.034)
  cyl(g, -0.46, 0.79, -0.1, 0.078, 0.032, gold)
  cyl(g, -0.46, 0.949, -0.1, 0.009, 0.324, gold)
  mesh(
    g,
    shape('lamp-dome', () => new T.SphereGeometry(0.099, 24, 12, 0, Math.PI * 2, 0, half)),
    gold,
    -0.46,
    1.069,
    -0.1,
  )
  cyl(g, -0.46, 1.069, -0.1, 0.099, 0.009, mat('#ffe9a2', 'glow'))
  sphere(g, -0.46, 1.05, -0.1, 0.059, 0.054, 0.059, mat('#fff1c4', 'glow'))
  // The lamp follows the desk. Its short range keeps the warm pool local.
  const light = new T.PointLight('#ffc56c', 0.33, 1.04, 1.7)
  light.position.set(-0.46, 1.005, -0.085)
  g.add(light)
}
function chair(g, c) {
  cyl(g, 0, 0.232, 0, 0.029, 0.354, '#877f73')
  cyl(g, 0, 0.177, 0, 0.048, 0.125, c)
  for (let i = 0; i < 5; i++) {
    const leg = group(g)
    leg.rotation.y = (i * 2 * Math.PI) / 5
    rod(leg, [0, 0.169, 0], [0, 0.093, 0.261], 0.021, c)
    cyl(leg, 0, 0.07, 0.261, 0.016, 0.069, c)
    cyl(leg, 0, 0.036, 0.261, 0.034, 0.047, iron).rotation.z = half
  }
  box(g, 0, 0.404, 0, 0.344, 0.064, 0.364, iron, 0.027)
  box(g, 0, 0.457, 0, 0.46, 0.088, 0.455, cloth('#c9b9a2'), 0.042)
  const back = group(g, 0, 0.475, 0.186)
  back.rotation.x = 0.142
  box(back, 0, 0.194, 0.017, 0.421, 0.419, 0.043, c, 0.021)
  for (const s of sides) {
    box(back, 0, 0.199, 0.017 + s * 0.023, 0.362, 0.356, 0.009, cloth('#b9b09e'), 0.004)
    box(back, s * 0.186, 0.197, 0.017, 0.022, 0.38, 0.058, c, 0.01)
  }
  box(back, 0, 0.056, 0.032, 0.285, 0.05, 0.071, c, 0.021)
}
function builtIn(g, c) {
  box(g, 0, 1.221, -0.032, 1.5, 2.442, 0.451, wood('#cb955c'))
  box(g, 0, 0.039, 0.205, 1.478, 0.078, 0.03, c)
  box(g, 0, 1.243, 0.197, 1.454, 2.338, 0.009, '#736852')
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.363
    for (const [y, h] of [
      [0.93, 1.715],
      [2.101, 0.615],
    ])
      box(g, x, y, 0.21, 0.355, h, 0.034, c, 0.004)
    if (i === 0 || i === 2)
      for (const s of sides)
        box(g, x + 0.181 + s * 0.027, 1.025, 0.246, 0.013, 0.158, 0.025, gold, 0.006)
  }
}
function mirror(g, c, preview) {
  roundFace(g, 0, 1.047, 0.008, 0.65, 1.87, 0.16, c)
  roundFace(g, 0, 1.047, 0.007, 0.65, 1.87, 0.16, c).rotation.y = Math.PI
  const glass = roundFace(g, 0, 1.047, 0.01, 0.616, 1.836, 0.146, '#b1c8c7')
  if (preview) return
  // Layer 1 is visible only to eye-level cameras. Reflected cameras use
  // layer 0 so even a pair of facing mirrors cannot recurse.
  const face = new Reflector(glass.geometry, {
    textureWidth: 768,
    textureHeight: 512,
    multisample: 0,
    clipBias: 0.002,
    color: 0x85817e,
  })
  face.position.set(0, 1.047, 0.013)
  face.layers.set(1)
  g.add(face)
}
export const studioModels = {
  spinBike: bike,
  weights,
  bands,
  pilates,
  wristShelf,
  workstation: desk,
  swivel: chair,
  builtIn,
  studioMirror: mirror,
  vineShelf(g, c) {
    box(g, 0, 1.76, 0, 0.83, 0.046, 0.21, wood(c), 0.007)
    foliage(g, -0.284, 1.783, -0.018, true)
    cyl(g, 0.248, 1.821, 0, 0.089, 0.076, '#7a855d')
    cyl(g, 0.248, 1.898, 0, 0.068, 0.076, '#959970')
  },
  wallTV(g, c) {
    box(g, 0, 1.479, 0, 1.14, 0.652, 0.067, c, 0.019)
    box(g, 0, 1.479, 0.033, 1.106, 0.621, 0.008, screen, 0.004)
    sphere(g, 0.495, 1.164, 0.039, 0.006, 0.006, 0.006, '#cb402d')
  },
  trainingMat(g, c) {
    const surface = roundFace(g, 0, 0.016, 0, 0.74, 1.84, 0.082, cloth(c))
    surface.rotation.x = -half
    box(g, 0, 0.008, 0, 0.714, 0.013, 1.805, c, 0.006)
  },
  dumbbells(g, c) {
    for (const s of sides) dumbbell(g, s * 0.084, 0, 0, c)
  },
  kettlebell(g, c) {
    bell(g, 0, 0, 0, c)
  },
}
export function studioPiece(g, k, c, preview) {
  studioModels[k](g, c, preview)
  if (['weights', 'spinBike', 'vineShelf', 'swivel', 'wristShelf'].includes(k)) batch(g)
  return g
}

// The paint, blind, split unit and door leaf follow the existing wall cuts.
// Each face uses local +Z toward the room.
export function studioFinish(id, wall) {
  if (id === 488) {
    const p = group(wall, 0, 0, 0.063)
    roundFace(p, 1.62, 0.976, 0, 1.382, 1.756, 0.65, '#f5c15d')
    box(p, 1.62, 0.569, -0.001, 1.382, 0.94, 0.001, '#f5c15d')
    box(p, 2.1, 0.543, 0.001, 1.19, 0.889, 0.001, '#f5c15d')
    // The leaf rests against the partition next to the shared bedroom.
    const door = group(p, 0.166, 0, 0.008)
    door.rotation.y = -half
    box(door, 0.32, 1.026, 0, 0.64, 2.042, 0.034, wood('#9b5f39'))
    for (const s of sides) {
      box(door, 0.32, 1.026, 0.017 * s, 0.626, 2.028, 0.006, chalk)
      sphere(door, 0.561, 1.006, 0.062 * s, 0.063, 0.063, 0.066, gold)
      cyl(door, 0.561, 1.006, 0.037 * s, 0.015, 0.045, gold).rotation.x = half
    }
    box(p, 1.403, 2.331, 0.049, 2.614, 0.29, 0.101, '#f7eddd')
  }
  if (id === 137) {
    const p = group(wall, 0, 0, 0.129)
    for (const [x, w, h, c, z] of [
      [4.138, 0.89, 1.45, '#f2ba54', 0],
      [3.46, 0.846, 2.108, '#e98d80', 0.003],
    ]) {
      roundFace(p, x, 0.1 + h / 2, z, w, h, w / 2, c)
      box(p, x, 0.56, z - 0.001, w, 0.92, 0.001, c)
    }
    box(p, 2.742, 0.65, 0.002, 0.689, 1.1, 0.002, '#e98d80')
    const linen = mat('#fff1da', 'blind')
    box(p, 2.503, 1.726, 0.021, 1.08, 0.956, 0.012, linen).castShadow = false
    for (const [h, r] of [
      [2.213, 0.039],
      [1.241, 0.011],
    ])
      cyl(p, 2.503, h, 0.031, r, 1.128, '#ebd9bd').rotation.z = half
    for (const s of sides) box(p, 2.503 + 0.558 * s, 2.216, 0.027, 0.033, 0.096, 0.084, chalk, 0.014)
  }
  if (id === 368) {
    const p = group(wall, 0.534, 0, -0.225)
    box(p, 0, 2.314, 0, 0.84, 0.243, 0.184, chalk, 0.04)
    box(p, 0, 2.226, -0.089, 0.76, 0.036, 0.011, '#7a726b', 0.004)
    box(p, 0, 2.224, -0.098, 0.75, 0.019, 0.022, '#e7dac9', 0.007)
    box(p, 0, 2.324, -0.094, 0.053, 0.009, 0.003, '#cab9a6')
    box(p, 0, 1.162, 0.078, 0.824, 0.039, 0.039, iron)
    for (const s of sides) box(p, 0.378 * s, 1.638, 0.078, 0.045, 0.979, 0.039, iron)
    box(p, 0, 1.636, 0.08, 0.027, 0.933, 0.027, iron)
  }
}
