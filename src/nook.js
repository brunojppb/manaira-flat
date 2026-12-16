import * as T from 'three'
import {
  box,
  cyl,
  group,
  sphere,
  wood,
  mesh,
  mat,
  shape,
  batch,
  bend,
  rod,
  foliage,
} from './materials.js'

const porcelain = '#fff7e9',
  brass = '#b98036',
  espresso = '#38291f',
  olive = '#737842',
  oak = '#dfa364'
const half = Math.PI / 2
const stone = () => mat('#fff3df', 'stone')

function ring(g, x, y, z, r, t, c) {
  return mesh(
    g,
    shape('ring' + [r, t], () => new T.TorusGeometry(r, t, 8, 32)),
    c,
    x,
    y,
    z,
  )
}
function cup(g, x, y, z, s = 1) {
  const p = group(g, x, y, z)
  p.scale.setScalar(s)
  cyl(p, 0, 0.006, 0, 0.071, 0.011, porcelain, 0.8)
  cyl(p, 0, 0.045, 0, 0.047, 0.067, porcelain, 0.64)
  cyl(p, 0, 0.079, 0, 0.042, 0.002, '#654126')
  ring(p, 0.049, 0.05, 0, 0.019, 0.005, porcelain)
}
function jar(g, x, y, z, c, h = 0.165, lid = brass) {
  cyl(g, x, y + h / 2, z, 0.064, h, c)
  cyl(g, x, y + h, z, 0.067, 0.022, lid)
  for (const t of [0.012, h - 0.022]) cyl(g, x, y + t, z, 0.065, 0.005, brass)
  for (let i = 0; i < 9; i++) {
    const leaf = group(g, x, y + h * 0.5, z)
    leaf.rotation.y = (i * 2 * Math.PI) / 9
    sphere(leaf, 0, 0.007, 0.064, 0.021, 0.042, 0.005, '#ecd293').rotation.z = 0.65
  }
}
function brewer(g) {
  const p = group(g, -0.405, 0.908, 0.025)
  box(p, 0, 0.14, -0.065, 0.244, 0.275, 0.164, espresso, 0.026)
  box(p, 0, 0.021, 0, 0.246, 0.041, 0.321, espresso, 0.012)
  box(p, 0, 0.249, 0.01, 0.264, 0.134, 0.317, '#ecd6b4', 0.032)
  for (const x of [-0.075, 0.075]) {
    cyl(p, x, 0.256, 0.173, 0.033, 0.024, brass).rotation.x = half
    cyl(p, x, 0.256, 0.191, 0.027, 0.027, espresso).rotation.x = half
    box(p, x, 0.269, 0.205, 0.003, 0.018, 0.003, porcelain)
  }
  cyl(p, 0, 0.254, 0.17, 0.023, 0.01, porcelain).rotation.x = half
  cyl(p, -0.032, 0.168, 0.104, 0.045, 0.042, brass)
  cyl(p, -0.032, 0.143, 0.104, 0.012, 0.029, espresso)
  rod(p, [0.055, 0.19, 0.099], [0.108, 0.083, 0.145], 0.006, brass)
  cup(p, -0.032, 0.042, 0.093, 0.91)
  const k = group(g, -0.075, 0.908, 0.04)
  cyl(k, 0, 0.018, 0, 0.101, 0.036, espresso)
  cyl(k, 0, 0.137, 0, 0.069, 0.221, olive, 1.45)
  cyl(k, 0, 0.248, 0, 0.072, 0.014, brass)
  sphere(k, 0, 0.266, 0, 0.049, 0.03, 0.049, espresso)
  bend(
    k,
    [
      [-0.076, 0.065, 0],
      [-0.115, 0.085, 0],
      [-0.153, 0.19, 0],
      [-0.176, 0.203, 0],
    ],
    0.012,
    olive,
  )
  bend(
    k,
    [
      [0.064, 0.219, 0],
      [0.12, 0.209, 0],
      [0.129, 0.081, 0],
      [0.092, 0.07, 0],
    ],
    0.013,
    brass,
  )
  cyl(g, 0.316, 0.921, 0.047, 0.195, 0.028, mat(porcelain, 'weave'))
  jar(g, 0.246, 0.935, -0.01, '#745035', 0.153, wood(oak))
  cup(g, 0.39, 0.935, 0.088, 1.09)
  rod(g, [0.39, 1, 0.088], [0.42, 1.09, 0.088], 0.004, brass)
  sphere(g, 0.42, 1.09, 0.088, 0.025, 0.042, 0.008, brass)
}

function coffeeStation(g, c) {
  const timber = wood(c)
  // This back panel carries the shelves where the surveyed hall is open.
  box(g, 0, 1.17, -0.208, 1.18, 2.34, 0.054, '#f7ecd9', 0.008)
  box(g, 0, 0.436, -0.003, 1.174, 0.862, 0.356, timber)
  box(g, 0, 0.031, 0, 1.125, 0.062, 0.39, wood('#b88152'))
  box(g, 0, 0.45, 0.179, 1.16, 0.836, 0.016, '#85522e')
  for (const s of [-1, 1]) {
    box(g, s * 0.29, 0.345, 0.197, 0.574, 0.602, 0.031, timber, 0.006)
    sphere(g, s * 0.042, 0.591, 0.226, 0.037, 0.037, 0.033, brass)
  }
  box(g, 0, 0.758, 0.197, 1.156, 0.208, 0.031, timber, 0.006)
  sphere(g, 0, 0.76, 0.226, 0.037, 0.037, 0.033, brass)
  box(g, 0, 0.885, 0.02, 1.18, 0.046, 0.42, timber, 0.008)
  brewer(g)
  for (const y of [1.428, 1.858]) {
    box(g, 0, y, -0.066, 1.168, 0.036, 0.239, timber, 0.007)
    box(g, 0, y - 0.021, 0.029, 1.1, 0.006, 0.014, mat('#ffe7ac', 'glow'))
  }
  const tins = ['#344d66', '#c68b26', '#455e43', '#755537', '#f8eace']
  tins.forEach((t, i) =>
    jar(g, (i - 2) * 0.214, 1.446, -0.054, t, 0.164 + (i % 3) * 0.014, i === 3 ? wood(oak) : brass),
  )
  // Framed botanical print behind the tea service.
  box(g, -0.105, 2.073, -0.154, 0.352, 0.415, 0.025, wood('#ab7641'))
  box(g, -0.105, 2.073, -0.14, 0.324, 0.389, 0.006, porcelain)
  rod(g, [-0.16, 1.956, -0.134], [-0.062, 2.205, -0.134], 0.003, olive)
  for (let i = 0; i < 9; i++) {
    const s = i % 2 ? 1 : -1
    sphere(
      g,
      -0.151 + 0.01 * i + s * 0.031,
      2.006 + i * 0.025,
      -0.13,
      0.033,
      0.084,
      0.004,
      olive,
    ).rotation.z = -s * 0.94
  }
  const vine = group(g, -0.463, 1.876, -0.06)
  vine.scale.setScalar(0.64)
  foliage(vine, 0, 0, 0, true)
  sphere(g, -0.213, 1.95, -0.03, 0.18, 0.144, 0.144, porcelain)
  cyl(g, -0.213, 2.021, -0.03, 0.057, 0.015, brass)
  bend(
    g,
    [
      [-0.287, 1.957, -0.03],
      [-0.32, 2.09, -0.03],
      [-0.119, 2.09, -0.03],
      [-0.14, 1.957, -0.03],
    ],
    0.009,
    brass,
  )
  rod(g, [-0.274, 1.93, -0.03], [-0.356, 2.01, -0.03], 0.02, porcelain)
  cup(g, -0.018, 1.876, -0.032)
  jar(g, 0.201, 1.876, -0.057, '#324d3b')
  jar(g, 0.429, 1.876, -0.057, '#9d4833', 0.203)
  batch(g)
  const light = new T.PointLight('#ffd28a', 0.205, 0.88, 1.65)
  light.position.set(0, 1.337, 0.1)
  g.add(light)
}

function sink(g) {
  // Four stone sections leave a real opening for the inset basin.
  for (const s of [-1, 1]) {
    box(g, s * 0.654, 0.894, 0, 0.806, 0.051, 0.638, stone())
    box(g, s * 0.25, 0.84, 0.04, 0.01, 0.173, 0.316, '#afa599')
    box(g, 0, 0.84, 0.04 + s * 0.158, 0.51, 0.173, 0.01, '#d6cbba')
    box(g, s * 0.25, 0.925, 0.04, 0.017, 0.009, 0.337, '#e4dbcf', 0.004)
    box(g, 0, 0.925, 0.04 + s * 0.16, 0.51, 0.009, 0.017, '#e4dbcf', 0.004)
  }
  box(g, 0, 0.894, -0.219, 0.502, 0.051, 0.2, stone())
  box(g, 0, 0.894, 0.259, 0.502, 0.051, 0.12, stone())
  box(g, 0, 0.757, 0.04, 0.51, 0.014, 0.33, '#c3b9ab')
  cyl(g, 0, 0.765, 0.02, 0.037, 0.005, '#776c60')
  ring(g, 0, 0.769, 0.02, 0.026, 0.004, '#ddd3c6').rotation.x = half
  bend(
    g,
    [
      [0, 0.917, -0.2],
      [0, 1.205, -0.2],
      [0, 1.26, -0.164],
      [0, 1.26, -0.056],
      [0, 1.198, -0.026],
    ],
    0.014,
    brass,
  )
  cyl(g, 0, 0.965, -0.2, 0.024, 0.095, brass)
  rod(g, [0, 0.975, -0.2], [0.074, 0.975, -0.2], 0.011, brass)
  cyl(g, 0.073, 1, -0.2, 0.01, 0.071, brass)
  cyl(g, -0.276, 0.994, -0.14, 0.037, 0.146, '#673b1e')
  cyl(g, -0.276, 1.081, -0.14, 0.019, 0.035, espresso)
  box(g, -0.292, 1.1, -0.14, 0.055, 0.012, 0.012, espresso)
  cyl(g, -0.7, 1.001, -0.08, 0.072, 0.164, wood('#e0b477'))
  for (let i = -2; i <= 2; i++) {
    const u = group(g, -0.7, 1, -0.08 + i * 0.017)
    u.rotation.z = 0.225 * i
    cyl(u, 0, 0.115, 0, 0.01, 0.224, wood('#be803f'))
    sphere(u, 0, 0.228, 0, 0.055, 0.089, 0.022, wood('#c28643'))
  }
  for (const x of [0.51, 0.93]) box(g, x, 1.003, 0, 0.013, 0.163, 0.24, espresso)
  for (const z of [-0.12, 0.12]) box(g, 0.72, 1.003, z, 0.446, 0.019, 0.019, espresso)
  for (let i = 0; i < 4; i++) {
    cyl(g, 0.72, 1.064, -0.108 + i * 0.061, 0.147 - i * 0.017, 0.021, porcelain).rotation.x = half
    ring(g, 0.72, 1.064, -0.095 + i * 0.061, 0.126 - i * 0.017, 0.004, '#e4ceb0')
  }
}
function casserole(g) {
  cyl(g, 0, 1.038, 0, 0.137, 0.16, '#684334', 0.88)
  for (const s of [-1, 1]) box(g, 0.148 * s, 1.091, 0, 0.081, 0.023, 0.04, espresso, 0.009)
  cyl(g, 0, 1.123, 0, 0.14, 0.011, espresso)
  sphere(g, 0, 1.127, 0, 0.264, 0.052, 0.264, '#825b46')
  cyl(g, 0, 1.159, 0, 0.026, 0.031, espresso)
}
function settings(g) {
  for (const s of [-1, 1]) {
    cup(g, s * 0.51, 0.788, -0.084, 0.9)
    cup(g, s * 0.245, 0.788, 0.128, 0.9)
    for (const t of [-1, 1]) {
      ring(g, s * 0.394, 0.811, t * 0.22, 0.115, 0.005, porcelain).rotation.x = half
      ring(g, s * 0.394, 0.831, t * 0.22, 0.075, 0.004, '#ffe8c8').rotation.x = half
    }
  }
}
export function dressNook(g, kind) {
  if (kind === 'counter') sink(g)
  if (kind === 'range') casserole(g)
  if (kind === 'table') settings(g)
  return batch(g)
}
export { coffeeStation }

// The backsplash stops below the sill. The original opening stays intact.
export function backsplash(wall) {
  const p = group(wall, -3.855, 0.909, 0.134)
  box(p, 0, 0.168, 0, 2.62, 0.336, 0.012, '#efdfc5')
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 12; i++) {
      box(
        p,
        (i - 5.5) * 0.218,
        0.042 + j * 0.084,
        0.009,
        0.215,
        0.081,
        0.011,
        ['#acb28a', '#b2bb92', '#a3ae82', '#b6bb95', '#b8bf9f'][(i * 7 + j * 3 + i * j) % 5],
        0.004,
      )
    }
  }
  batch(p)
}

export function passThrough(parent, hanging) {
  const p = group(parent, -4.14, 1.082, -0.789)
  box(p, 0, -0.03, 0, 2.15, 0.061, 0.32, stone(), 0.015)
  cyl(p, 0.683, 0.058, 0, 0.159, 0.109, wood('#c38746'), 0.49)
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4
    sphere(
      p,
      0.683 + 0.088 * Math.sin(a),
      0.112 + 0.008 * i,
      0.069 * Math.cos(a),
      0.078,
      0.076,
      0.076,
      i % 3 ? '#9da823' : '#bcb640',
    )
  }
  cyl(p, -0.76, 0.015, 0, 0.17, 0.025, wood(oak))
  cup(p, -0.64, 0.029, 0.033, 0.8)
  sphere(p, -0.86, 0.134, -0.015, 0.189, 0.216, 0.182, porcelain)
  cyl(p, -0.86, 0.224, -0.015, 0.045, 0.084, porcelain)
  for (let i = 0; i < 7; i++) {
    const branch = group(p, -0.86, 0.223, -0.015)
    branch.rotation.set(0.16 * Math.sin(i), i * 0.24, (i - 3) * 0.34)
    const h = 0.342 - 0.043 * Math.abs(i - 3)
    cyl(branch, 0, h / 2, 0, 0.003, h, olive)
    for (let j = 0; j < 6; j++) {
      const s = j % 2 ? 1 : -1
      sphere(
        branch,
        s * 0.024,
        h * (0.37 + j * 0.118),
        0,
        0.035,
        0.078,
        0.016,
        j % 3 ? '#4d712e' : '#738e42',
      ).rotation.z = -s * 0.81
    }
  }
  batch(p)
  const shelf = group(hanging, -4.15, 2.025, -0.59)
  box(shelf, 0, 0, 0, 1.83, 0.054, 0.26, wood(oak), 0.01)
  box(shelf, 0, -0.034, 0.088, 1.768, 0.015, 0.045, mat('#fff2b9', 'glow'))
  for (const x of [-0.772, -0.326, 0.681]) {
    cyl(shelf, x, 0.24, -0.072, 0.009, 0.445, brass)
    cyl(shelf, x, 0.44, -0.072, 0.039, 0.025, brass)
  }
  for (const x of [-0.66, 0.76]) {
    const plant = group(shelf, x, 0.027, 0.006)
    plant.scale.setScalar(0.61)
    foliage(plant, 0, 0, 0, true)
  }
  sphere(shelf, -0.132, 0.085, 0, 0.162, 0.134, 0.165, porcelain)
  cyl(shelf, -0.132, 0.141, 0, 0.052, 0.023, wood(oak))
  batch(shelf)
  const light = new T.PointLight('#ffc474', 0.4, 1.4, 1.3)
  light.position.set(-4.15, 1.91, -0.492)
  hanging.add(light)
}
