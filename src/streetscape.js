import * as T from 'three'
import { group, box, sphere, cyl, mat, shade } from './materials.js'
import { bays, coreX, lot, midZ } from './site.js'

const ivory = '#fff2da',
  slate = '#465364',
  asphalt = '#676976',
  clay = '#a75647',
  chrome = '#c8c7bb'
const leaves = ['#568553', '#7d9f53', '#a3b95e', '#3e7457']
const paint = ['#e9dbc7', '#537785', '#f5eee0', '#b86b56', '#394456', '#91aaa7']

// Static parts share instance buffers by primitive. Preserve individual material
// maps (tiles, shadows and lamps) and keep each selectable layer independent.
export function batch(root) {
  root.updateMatrixWorld(true)
  const inverse = root.matrixWorld.clone().invert()
  const sets = new Map()
  root.traverse((m) => {
    if (!m.isMesh) return
    const solid =
      m.material.isMeshLambertMaterial &&
      !m.material.map &&
      !m.material.transparent &&
      !m.material.emissive.getHex()
    const key = m.geometry.uuid + (solid ? '' : m.material.uuid)
    if (!sets.has(key))
      sets.set(key, { material: solid ? mat('#ffffff') : m.material, solid, items: [] })
    sets.get(key).items.push(m)
  })
  root.clear()
  const matrix = new T.Matrix4()
  for (const { material, solid, items } of sets.values()) {
    const mesh = new T.InstancedMesh(items[0].geometry, material, items.length)
    mesh.castShadow = !material.transparent && !material.isMeshBasicMaterial
    mesh.receiveShadow = mesh.castShadow
    items.forEach((m, i) => {
      mesh.setMatrixAt(i, matrix.multiplyMatrices(inverse, m.matrixWorld))
      if (solid) mesh.setColorAt(i, m.material.color)
    })
    root.add(mesh)
  }
  return root
}

function wheel(g, x, z) {
  cyl(g, x, 0.34, z, 0.31, 0.19, '#29282d').rotation.z = Math.PI / 2
  cyl(g, x, 0.34, z, 0.18, 0.21, chrome).rotation.z = Math.PI / 2
}
function car(p, x, z, a, index) {
  const g = group(p, x, 0, z),
    color = paint[index % paint.length]
  g.rotation.y = a
  shade(g, 0, 0, 2.1, 4.4)
  // Shared shapes keep the street and parking court inexpensive to draw.
  box(g, 0, 0.66, 0, 1.79, 0.76, 4.08, color, 0.21)
  box(g, 0, 1.1, -0.19, 1.59, 0.81, 2.42, '#354653', 0.36)
  box(g, 0, 1.48, -0.24, 1.39, 0.12, 1.83, color, 0.059)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) wheel(g, 0.85 * s, t * 1.3)
    box(g, s * 0.797, 1.2, -0.2, 0.04, 0.46, 0.087, color)
    box(g, s * 0.889, 1, 0.78, 0.21, 0.12, 0.18, color, 0.05)
    box(g, s * 0.57, 0.73, 2.025, 0.42, 0.16, 0.045, '#ffedb9')
    box(g, s * 0.58, 0.78, -2.025, 0.41, 0.15, 0.05, '#ba4842')
  }
  box(g, 0, 0.53, 2.04, 0.91, 0.19, 0.04, slate)
}

const crown = new T.IcosahedronGeometry(1, 1)
function bush(p, x, y, z, size, i) {
  const m = new T.Mesh(crown, mat(leaves[i % 4]))
  m.position.set(x, y, z)
  m.rotation.set(i, 2 * i, 3 * i)
  m.scale.set(size, size * 0.84, size)
  p.add(m)
}
function tree(p, x, z, h) {
  shade(p, x, z, h * 0.71, h * 0.71)
  cyl(p, x, h * 0.36, z, 0.105, h * 0.72, '#825e43', 1.6)
  for (let i = 0; i < 9; i++) {
    const angle = i * 2.4
    bush(
      p,
      x + Math.sin(angle) * h * 0.19,
      h * (0.65 + i * 0.037),
      z + Math.cos(angle) * h * 0.19,
      h * (0.24 + 0.035 * Math.sin(i)),
      i,
    )
  }
}
function palm(p, x, z, h) {
  const g = group(p, x, 0, z)
  shade(g, 0, 0, 2, 2)
  cyl(g, 0, h / 2, 0, 0.11, h, '#a48057', 1.65)
  for (let i = 0; i < 13; i++) {
    const f = group(g, 0, h - 0.045 * i, 0)
    f.rotation.y = i * 2.4
    f.rotation.x = -0.86 + i * 0.067
    for (let j = 0; j < 6; j++) {
      const angle = j * 0.29
      const leaf = sphere(
        f,
        0,
        1.35 * (Math.cos(angle) - 1),
        1.35 * Math.sin(angle),
        0.16 + 0.53 * Math.sin((Math.PI * j) / 5),
        0.075,
        0.59,
        leaves[i % 4],
      )
      leaf.rotation.x = angle
    }
  }
}

function lobby(g, open) {
  const p = group(g, coreX, 0, midZ)
  box(p, 0, 0.05, 0, 3.82, 0.1, 9.32, '#e6cba8')
  box(p, 0, 1.38, 2.94, 3.6, 2.76, 2.86, '#e2d4c0')
  box(p, 0, 1.22, 1.45, 1.98, 2.44, 0.18, slate)
  for (const sign of [-1, 1]) {
    box(p, 0.425 * sign, 1.18, 1.33, 0.82, 2.19, 0.1, '#a2a3a1')
    box(p, sign * 1.78, 1.39, -2.7, 0.14, 2.78, 3.6, '#e3dacf')
    box(p, sign * 1.09, 1.35, -4.47, 1.23, 2.7, 0.08, '#699497')
    box(p, 1.78, 1.39, sign * 1.12, 0.15, 2.78, 0.56, clay)
    box(p, 1.81, 1.18, sign * 0.49, 0.06, 2.27, 0.94, mat('#789fa2', 'glass'))
    box(p, 1.86, 1.15, sign * 0.11, 0.04, 0.68, 0.04, slate)
  }
  for (const sign of [-1, 1]) {
    box(p, 0.59 * sign, 1.14, 1.268, 0.026, 1.97, 0.025, '#e0dfda')
    box(p, 0.25 * sign, 2.1, 1.263, 0.19, 0.024, 0.031, '#ffedbf')
    box(p, -0.62, 1.26, -2.1 + sign * 0.37, 0.1, 2.44, 0.28, '#bf8965')
  }
  box(p, 1.17, 1.25, 1.39, 0.13, 0.25, 0.09, slate)
  box(p, 0, 2.38, 1.33, 0.4, 0.09, 0.05, mat('#ffe2a1', 'glow'))
  box(p, -1.54, 0.54, -0.28, 0.52, 1.08, 2.02, '#956041')
  box(p, -1.54, 1.1, -0.28, 0.58, 0.08, 2.12, ivory)
  bush(p, -1.34, 0.77, -2.15, 0.45, 1)
  if (!open) box(p, 0, 2.86, 0, 3.98, 0.24, 9.56, ivory)
}

export function parking(open) {
  const g = group()
  lobby(g, open)
  for (const offset of [-9.5, -7, -4.5, -2, 2, 4.5, 7, 9.5]) {
    for (const sign of [-1, 1]) {
      const x = coreX + offset,
        z = midZ + sign * 4.62
      box(g, x, 1.48, z, 0.31, 2.96, 0.36, ivory)
      box(g, x, 0.41, z, 0.33, 0.82, 0.38, slate)
      box(g, x, 0.9, z, 0.332, 0.12, 0.39, '#efb553')
    }
  }
  return batch(g)
}

export function courtyard() {
  const g = group()
  const { front, rear, left, right } = lot
  box(g, -10, -0.08, midZ, 34, 0.16, right - left, '#bdb8ae')
  for (const z of [left, right]) box(g, -10, 1, z, 34, 2, 0.19, '#ede3d6')
  box(g, rear, 1, midZ, 0.21, 2, right - left, ivory)
  // A central footpath links the pedestrian gate with the lift.
  for (let i = 0; i < 22; i++) box(g, front - 0.35 - i * 0.58, 0.011, midZ, 0.54, 0.02, 1.32, '#e4cfb2')
  bays.forEach(({ x, z, angle, featured }, i) => {
    const p = group(g, x, 0, z)
    p.rotation.y = angle
    for (const s of [-1, 1]) box(p, 1.25 * s, 0.014, 0, 0.07, 0.024, 4.9, ivory)
    box(p, 0, 0.015, 2.44, 2.48, 0.026, 0.08, ivory)
    box(p, 0, 0.075, -1.82, 1.6, 0.15, 0.21, slate)
    if (featured) {
      box(p, 0, 0.027, 0, 2.36, 0.018, 4.79, '#b4235a')
      for (const s of [-1, 1]) box(p, s * 0.98, 0.043, 0, 0.07, 0.02, 4.43, '#ffe0ec')
      box(p, -0.34, 0.046, 0, 0.17, 0.021, 1.22, ivory)
      for (const z of [0, -0.52]) box(p, 0, 0.046, z, 0.8, 0.021, 0.16, ivory)
      box(p, 0.34, 0.046, -0.27, 0.18, 0.021, 0.56, ivory)
    } else if ([0, 2, 4, 6, 7, 10, 12, 14, 15, 17].includes(i)) car(p, 0, -0.05, 0, i)
  })
  // Tiled entrance portal, stone infill and two independent vehicle gates.
  const face = group(g, front, 0, midZ)
  for (const s of [-1, 1]) {
    for (const z of [1.06, 4.3, 8.5, 12.42]) box(face, 0, 1.24, z * s, 0.34, 2.48, 0.35, clay)
    for (const [z, w] of [
      [2.68, 2.95],
      [6.4, 3.9],
    ]) {
      box(face, 0, 0.86, z * s, 0.24, 1.72, w, '#dcc6a6')
      for (let j = 0; j < 5; j++) box(face, 0, 1.76 + j * 0.16, z * s, 0.12, 0.046, w, ivory)
    }
    for (let i = 0; i < 26; i++) box(face, 0, 1.13, (8.73 + i * 0.14) * s, 0.12, 2.26, 0.127, '#dfdbcd')
    box(face, 0, 2.36, 10.46 * s, 0.18, 0.16, 3.68, ivory)
    box(face, -0.49, 1.44, 7.77 * s, 0.61, 2.88, 0.55, clay)
    box(face, 0.36, 0.23, 2.5 * s, 0.69, 0.46, 2.47, '#e1d1bb')
    for (let i = 0; i < 7; i++) bush(face, 0.37, 0.64, (1.46 + i * 0.34) * s, 0.4, i)
    palm(g, 4.93, midZ + 6.24 * s, s > 0 ? 6.4 : 5)
  }
  box(face, -0.48, 2.83, 0, 0.65, 0.77, 16, clay)
  box(face, -0.48, 3.24, 0, 0.72, 0.08, 16.1, '#be8270')
  for (let j = -9; j <= 9; j++) box(face, 0, 1.16, j * 0.093, 0.09, 2.32, 0.073, ivory)
  for (const z of [-8.3, 10.1]) tree(g, -23.6, z, 4.6)
  for (const sign of [-1, 1]) {
    // Planters leave both drive aisles clear.
    for (let i = 0; i < 11; i++) bush(g, -14 + i * 1.64, 0.48, midZ + sign * 12, 0.71, i)
  }
  return batch(g)
}

function cafe(g) {
  const p = group(g, -1, 0, 16.61)
  box(p, 0, 1.69, 0, 10, 3.38, 5.95, '#38434b')
  box(p, 5, 1.27, 0, 0.1, 2.54, 5.53, '#658083')
  for (let i = -2; i <= 2; i++) box(p, 5.08, 1.27, 1.28 * i, 0.14, 2.54, 0.096, slate)
  box(p, 0, 3.4, 0, 10.22, 0.13, 6.2, '#595352')
  box(p, 5.84, 2.68, 0, 1.97, 0.14, 6, '#ba4238').rotation.z = -0.1
  box(p, 6.77, 2.48, 0, 0.12, 0.29, 6, '#cb5141')
  // Small, unbranded burger emblem on the canopy.
  for (const [y, h, color] of [
    [2.94, 0.11, '#ffbc52'],
    [3.06, 0.065, '#fdedc6'],
    [3.21, 0.18, '#ffbc52'],
  ]) {
    box(p, 5.09, y, 0, 0.09, h, 0.71, color, 0.042)
  }
  for (const z of [-1.9, 0, 1.9]) {
    cyl(p, 6, 0.42, z, 0.05, 0.84, slate)
    cyl(p, 6, 0.86, z, 0.46, 0.08, '#e6ab6d')
    for (const s of [-1, 1]) cyl(p, 6, 0.25, z + s * 0.63, 0.21, 0.5, '#c7674c')
  }
}
function house(g, x, z) {
  box(g, x, 1.6, z, 9.5, 3.2, 5.38, '#efddbf')
  for (const s of [-1, 1]) {
    box(g, x, 3.64, z + s * 1.49, 10.1, 0.21, 3.22, '#bc704d').rotation.x = s * 0.31
    for (let i = -2; i <= 2; i++) box(g, x + i * 1.81, 1.56, z + s * 2.69, 1.12, 1.4, 0.09, '#6b858b')
  }
}
export function block() {
  const g = group()
  box(g, -2.45, -0.57, midZ, 49.7, 0.82, 38.4, '#cebca6')
  box(g, -10, -0.14, midZ, 34.4, 0.26, 38.4, '#99ae76')
  box(g, 8.66, -0.106, midZ, 3.32, 0.21, 38.4, '#eadfce')
  for (let i = -15; i <= 15; i++) box(g, 8.66, 0.002, midZ + i * 1.24, 3.28, 0.005, 0.019, '#c6bdaa')
  box(g, 10.29, -0.069, midZ, 0.16, 0.19, 38.4, ivory)
  box(g, 16.38, -0.166, midZ, 12, 0.09, 38.4, asphalt)
  for (const x of [10.91, 21.72]) box(g, x, -0.115, midZ, 0.08, 0.01, 38.4, ivory)
  for (let i = -4; i <= 4; i++) box(g, 16.3, -0.112, midZ + i * 4.3, 0.13, 0.012, 2.05, '#ffe5a1')
  for (let i = 0; i < 8; i++) box(g, 11.45 + i * 1.39, -0.11, -15.2, 0.71, 0.014, 2.68, ivory)
  const lane = group(g, 0, -0.12, 0)
  car(lane, 11.99, 2.35, Math.PI, 2)
  car(lane, 14.28, -6.37, Math.PI, 1)
  car(lane, 19.22, -10.6, 0, 3)
  for (const z of [-7.4, 13.15]) {
    cyl(g, 9.86, 3.17, z, 0.067, 6.34, slate, 1.5)
    box(g, 10.76, 6.53, z, 2, 0.093, 0.095, slate).rotation.z = 0.24
    box(g, 11.75, 6.72, z, 0.84, 0.11, 0.32, slate)
    box(g, 11.75, 6.65, z, 0.81, 0.049, 0.3, mat('#fff4bf', 'glow'))
  }
  // Light utility wires following the frontage, suspended between the poles.
  for (const z of [-10.6, 10.4]) {
    cyl(g, 9.52, 4.25, z, 0.105, 8.5, '#7e7467', 1.22)
    for (const h of [7.5, 8.14]) box(g, 9.52, h, z, 1.47, 0.083, 0.13, '#6e6054')
  }
  for (const [x, y] of [
    [9.1, 8.22],
    [10, 7.58],
    [9.35, 7.58],
  ]) {
    for (let i = 0; i < 12; i++) {
      const wire = box(
        g,
        x,
        y - 0.48 * Math.sin(((i + 0.5) * Math.PI) / 12),
        -10.6 + (i + 0.5) * 1.75,
        0.026,
        0.026,
        1.76,
        '#5a5151',
      )
      wire.rotation.x = 0.072 * Math.cos(((i + 0.5) * Math.PI) / 12)
    }
  }
  cafe(g)
  house(g, -12, 16.85)
  house(g, -16, -15.36)
  box(g, -1, 1.65, -14.81, 10.3, 3.3, 5.62, '#f1e4cf')
  box(g, -1, 3.33, -14.81, 10.65, 0.22, 5.85, ivory)
  box(g, 4.21, 1.25, -14.8, 0.18, 2.5, 4.22, '#b69c76')
  for (const [x, z, h] of [
    [5, -13, 4.9],
    [8.8, -4.53, 4.7],
    [-24, -15, 6.3],
    [-7, -13.85, 4],
    [-20, 16.1, 5],
    [-25, 17, 4.1],
  ])
    tree(g, x, z, h)
  palm(g, 8.9, 15.67, 5.3)
  palm(g, -6.7, 16.15, 6.3)
  return batch(g)
}

// Surrounding blocks are visible from eye level. The architectural model
// omits them to keep the facade accessible when orbiting from any side.
export function district(lit) {
  const g = group()
  box(g, 0, -0.48, 0, 230, 0.44, 230, '#b5bea4')
  box(g, 16.38, -0.226, 0, 12, 0.13, 190, asphalt)
  box(g, 0, -0.226, -26, 175, 0.13, 10, asphalt)
  box(g, 24, -0.12, 0, 3.21, 0.23, 181, '#ddcfbb')
  // Low garden walls, a neighboring pool and the next cross street.
  for (const z of [20.5, 36, -33]) {
    box(g, -7, 0.55, z, 34, 1.1, 0.18, '#e5d4b9')
    for (let j = 0; j < 15; j++) bush(g, -23 + j * 2.19, 0.76, z + 0.58, 1.18, j)
  }
  for (const x of [-28, -14, -0.2, 10]) {
    box(g, x, 0.48, 28, 0.15, 1.12, 15.2, '#e2d0b2')
    tree(g, x - 1, 32, 5.4)
    tree(g, x + 1, 23, 4.84)
  }
  box(g, 4.8, -0.14, 24, 7.8, 0.22, 3.71, ivory)
  box(g, 4.8, -0.015, 24, 7.33, 0.06, 3.32, '#59bdbf')
  for (let i = -4; i < 5; i++) {
    const x = -9 + i * 10
    house(g, x, 44)
    tree(g, x + 4, 40, 6)
    if (i !== 2) house(g, x, -49)
  }
  for (let i = 0; i < 16; i++) {
    const z = i * 7 - 49
    if (Math.abs(z + 26) < 6) continue
    if (i % 3) tree(g, 24, z, 4.65 + Math.sin(i) * 1.34)
    else palm(g, 24, z, 6)
    if (i % 2) house(g, 32, z)
  }
  for (const [x, z] of [
    [-21, 28],
    [-7, 27],
    [5, 32],
    [-34, 6],
    [-34, -9],
    [-7, -39],
    [4, -40],
  ]) {
    house(g, x, z)
    tree(g, x + 5, z + 2.2, 6)
    palm(g, x - 2, z - 4, 7)
  }
  for (let i = 0; i < 36; i++) {
    const a = 2.4 * i,
      d = 46 + (i % 5) * 8
    const x = Math.cos(a) * d - 6,
      z = Math.sin(a) * d
    if (Math.abs(x - 16) < 12 || Math.abs(z + 26) < 9) continue
    const h = 6 + ((i * 7) % 13),
      p = group(g, x, 0, z)
    box(p, 0, h * 1.46, 0, 12, h * 2.92, 10, ['#c6bcb3', '#b6c3c7', '#eadac6'][i % 3])
    box(p, 0, h * 2.92, 0, 5, 3.5, 4, ivory)
    for (let j = 0; j < h; j++) {
      const y = 1.57 + j * 2.92
      box(p, 0, y, 0, 12.08, 1.29, 10.09, '#638092')
      box(p, 0, y - 0.87, 0, 12.56, 0.34, 10.55, ivory)
      if ((i + j * 7) % 5 < 2) box(p, 0, y, 0, 12.1, 1.23, 3, lit)
    }
    const edge = ['#ede7d9', '#a68b78', '#869099', '#f3dcaa'][i % 4]
    for (const s of [-1, 1]) {
      box(p, s * 5.51, h * 1.46, 0, 1.1, h * 2.92, 10.41, edge)
      box(p, 0, h * 1.46, s * 3.5, 12.32, h * 2.92, 0.54, edge)
    }
    box(p, 0, h * 1.46, 0, i % 2 === 0 ? 3.8 : 0.75, h * 2.92, 10.67, edge)
    box(p, 0, h * 1.46, 0, 12.43, h * 2.92, 1.27, edge)
  }
  return batch(g)
}
