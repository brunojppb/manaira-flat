import { coffeeStation, dressNook } from './nook.js'
import { studioPiece, studioModels } from './studio.js'
import { catalog, mounted, floorCoverings } from './plan.js'
import { box, group, sphere, cyl, mat, wood, cloth, shade } from './materials.js'

const cream = '#fff1d8',
  brass = '#bd8541',
  black = '#302d29',
  ivory = '#fffaf1'
const sides = [-1, 1]
export function plant(parent, x, y, z, s = 1, pot = '#d69565') {
  const g = group(parent, x, y, z)
  g.scale.setScalar(s)
  cyl(g, 0, 0.17, 0, 0.195, 0.34, pot, 0.74)
  cyl(g, 0, 0.334, 0, 0.201, 0.044, pot)
  cyl(g, 0, 0.36, 0, 0.18, 0.01, '#482f21')
  for (let i = 0; i < 23; i++) {
    const leaf = group(g, 0, 0.34, 0)
    leaf.rotation.y = i * 2.4
    const h = 1.13 - i * 0.031
    cyl(leaf, 0, h * 0.28, 0.107, 0.008, h * 0.6, '#516333').rotation.x = 0.37
    const b = sphere(
      leaf,
      0,
      h * 0.72,
      0.24,
      0.15,
      h * 0.66,
      0.049,
      ['#334d27', '#748539', '#526b31', '#879947'][i % 4],
    )
    b.rotation.x = 0.35 + i * 0.072
    b.rotation.y = Math.sin(i)
  }
}
function books(p, x, y, z, n = 6) {
  for (let i = 0; i < n; i++) {
    const h = 0.18 + 0.045 * (i % 3)
    box(
      p,
      x + i * 0.052,
      y + h / 2,
      z,
      0.047,
      h,
      0.17,
      ['#8f442d', '#38595a', cream, '#a4995e', '#ddad72', '#51362c'][i % 6],
    )
    box(p, x + i * 0.052, y + 0.05, z + 0.086, 0.044, 0.012, 0.004, cream)
  }
}
function faucet(g, y, z) {
  cyl(g, 0, y + 0.15, z, 0.018, 0.3, brass)
  box(g, 0, y + 0.3, z + 0.084, 0.037, 0.036, 0.2, brass, 0.015)
  cyl(g, 0, y + 0.274, z + 0.17, 0.018, 0.07, brass)
}
export function furniture(o, preview = false) {
  const { kind: k, color: c } = o,
    [, w, d] = catalog[k],
    g = group()
  const B = (...args) => box(g, ...args),
    C = (...args) => cyl(g, ...args),
    S = (...args) => sphere(g, ...args)
  function legs(h, pad = 0.075, r = 0.027, m = wood('#97623e')) {
    for (const a of sides)
      for (const b of sides) C(a * (w / 2 - pad), h / 2, b * (d / 2 - pad), r, h, m, 0.72)
  }
  if (!preview && !mounted.has(k) && !floorCoverings.has(k) && k !== 'shower') shade(g, 0, 0, w, d)
  if (Object.hasOwn(studioModels, k)) return studioPiece(g, k, c, preview)
  switch (k) {
    case 'coffeeStation':
      coffeeStation(g, c)
      break
    case 'sofa':
    case 'armchair': {
      legs(0.18, 0.11, 0.045)
      B(0, 0.224, 0, w, 0.24, d, cloth(c), 0.082)
      B(0, 0.52, -d / 2 + 0.11, w - 0.05, 0.62, 0.22, cloth(c), 0.095)
      const n = k === 'sofa' ? 3 : 1,
        sw = (w - 0.31) / n
      for (let j = 0; j < n; j++) {
        const x = (j - (n - 1) / 2) * sw
        B(x, 0.413, 0.075, sw - 0.006, 0.18, d - 0.16, cloth(c), 0.075)
        B(x, 0.672, -d / 2 + 0.21, sw - 0.007, 0.46, 0.22, cloth(c), 0.096).rotation.x = -0.19
      }
      for (const a of sides) {
        B(a * (w / 2 - 0.075), 0.46, 0, 0.156, 0.47, d, cloth(c), 0.07)
        if (n > 1)
          B(
            a * 0.68,
            0.67,
            0.025,
            0.41,
            0.4,
            0.18,
            cloth(a === 1 ? '#be5937' : cream),
            0.089,
          ).rotation.set(-0.26, a * 0.41, a * 0.18)
      }
      break
    }
    case 'bench':
      B(0, 0.22, 0, w, 0.43, d, wood(), 0.02)
      for (const a of sides) {
        B(0.75 * a, 0.224, 0.26, 0.44, 0.317, 0.045, '#604428')
        B(0.75 * a, 0.202, 0.28, 0.4, 0.25, 0.046, mat(cream, 'weave'))
        B(0.75 * a, 0.255, 0.31, 0.1, 0.032, 0.016, '#634228')
        B(0.51 * a, 0.724, -0.21, 1.005, 0.587, 0.16, cloth(c), 0.068)
        B(0.735 * a, 0.666, -0.08, 0.353, 0.34, 0.145, cloth('#98a06d'), 0.069).rotation.z = 0.21 * a
      }
      B(0, 0.448, 0, w, 0.125, d, cloth(c), 0.048)
      break
    case 'chair':
      legs(0.43, 0.039)
      B(0, 0.423, 0, w, 0.063, d, wood(c), 0.03)
      B(0, 0.469, 0, w - 0.028, 0.06, d - 0.053, cloth(cream), 0.029)
      for (const a of sides) C(0.193 * a, 0.641, 0.208, 0.022, 0.466, wood(c))
      B(0, 0.75, 0.217, w, 0.312, 0.064, wood(c), 0.031)
      B(0, 0.75, 0.217, w - 0.072, 0.24, 0.069, mat(cream, 'weave'), 0.019)
      break
    case 'table':
    case 'round':
      if (k === 'table') {
        for (const a of sides) B(a * 0.441, 0.368, 0, 0.103, 0.736, 0.5, wood(c), 0.04)
        B(0, 0.745, 0, w, 0.067, d, wood(c), 0.033)
      } else {
        C(0, 0.38, 0, 0.135, 0.73, wood(c), 1.65)
        C(0, 0.745, 0, 0.52, 0.067, wood(c))
      }
      for (const a of sides)
        for (const b of sides) {
          const x = a * (k === 'table' ? 0.394 : 0.235),
            z = b * 0.22
          C(x, 0.783, z, 0.154, 0.008, '#ac7743')
          C(x, 0.794, z, 0.123, 0.015, ivory)
          C(x, 0.811, z, 0.076, 0.035, cream, 0.78)
        }
      S(0, 0.874, 0, 0.155, 0.182, 0.155, ivory)
      C(0, 0.957, 0, 0.044, 0.063, cream)
      for (let j = 0; j < 11; j++) {
        const sprig = group(g, 0, 0.959, 0)
        sprig.rotation.set(Math.sin(j * 7) * 0.49, j * 2.4, Math.cos(j * 3) * 0.63)
        const len = 0.136 + j * 0.012
        cyl(sprig, 0, len / 2, 0, 0.003, len, '#83903d')
        sphere(sprig, 0, len, 0, 0.049, 0.043, 0.05, j % 2 ? '#efb54d' : '#ffe597')
      }
      break
    case 'coffee':
    case 'side': {
      const h = k === 'side' ? 0.53 : 0.35
      C(0, h / 2, 0, 0.13, h, wood(c), 1.23)
      C(0, h, 0, d / 2, 0.052, wood(c)).scale.x = w / 2
      if (k === 'side') {
        C(0, h + 0.1, 0, 0.05, 0.16, brass)
        C(0, h + 0.233, 0, 0.092, 0.182, cream, 1.38)
      } else {
        B(-0.18, 0.398, 0, 0.29, 0.036, 0.194, cream).rotation.y = 0.1
        B(-0.16, 0.427, 0, 0.25, 0.022, 0.174, '#42615d').rotation.y = -0.15
        plant(g, 0.212, 0.38, 0, 0.213)
      }
      break
    }
    case 'rug':
      B(0, 0.015, 0, w, 0.023, d, cloth(c), 0.01)
      for (const a of sides) {
        for (const t of [0.055, 0.094]) {
          B(0, 0.027, (d / 2) * a - a * t, w - 0.08, 0.002, 0.011, cream)
          B((w / 2) * a - a * t, 0.027, 0, 0.011, 0.002, d - 0.08, cream)
        }
        for (let i = 0; i < 9; i++) {
          const x = (i - 4) * 0.212
          B(x, 0.028, a * 0.596, 0.087, 0.002, 0.087, cloth('#f4dcb9')).rotation.y = 0.785
        }
      }
      break
    case 'bed':
      B(0, 0.205, 0, w, 0.35, d, wood(), 0.05)
      B(0, 0.664, -0.97, w, 0.81, 0.1, wood('#b58052'), 0.04)
      B(0, 0.481, 0, w, 0.233, d - 0.06, ivory, 0.1)
      B(0, 0.56, 0.23, w + 0.027, 0.227, 1.59, cloth(c), 0.079)
      B(0, 0.67, -0.433, w + 0.044, 0.09, 0.283, cloth('#eee4d6'), 0.043)
      B(0, 0.69, 0.692, w + 0.055, 0.06, 0.395, cloth('#f4e2c6'), 0.029)
      for (const a of sides) {
        B(0.355 * a, 0.72, -0.73, 0.665, 0.21, 0.37, cloth(ivory), 0.099).rotation.x = 0.18
        B(0.292 * a, 0.788, -0.49, 0.416, 0.26, 0.168, cloth(c), 0.083).rotation.x = -0.33
      }
      break
    case 'print':
      B(0, 1.55, 0, w, 0.89, 0.048, wood('#8b5734'))
      B(0, 1.55, 0.024, 0.875, 0.838, 0.012, ivory)
      B(0, 1.55, 0.033, 0.755, 0.717, 0.006, '#ecd1a3')
      C(0.124, 1.675, 0.04, 0.157, 0.008, c).rotation.x = Math.PI / 2
      for (let i = 0; i < 3; i++)
        S(
          ((i % 2) - 0.5) * 0.12,
          1.412 - i * 0.065,
          0.05 + i * 0.02,
          0.62,
          0.215,
          0.018,
          ['#9a994f', '#3d6962', '#1b4144'][i],
        ).rotation.z = ((i % 2) - 0.5) * 0.42
      break
    case 'plant':
      plant(g, 0, 0, 0, 1, c)
      break
    case 'lamp':
      C(0, 0.04, 0, 0.182, 0.067, brass)
      C(0, 0.81, 0, 0.017, 1.59, brass)
      C(0, 1.518, 0, 0.166, 0.356, c, 1.27)
      S(0, 1.37, 0, 0.182, 0.15, 0.18, mat('#ffe49a', 'glow'))
      break
    case 'pantry':
      B(0, 1.135, 0, w, 2.27, d, wood(c), 0.014)
      for (const a of sides) {
        for (const [y, h] of [
          [0.42, 0.76],
          [1.7, 1.05],
        ]) {
          B(a * 0.134, y, 0.23, 0.261, h, 0.036, wood(c), 0.015)
          B(a * 0.134, y, 0.25, 0.185, h - 0.09, 0.009, mat('#f4d6aa', 'weave'))
          B(a * 0.024, y, 0.27, 0.012, 0.145, 0.02, brass)
        }
      }
      B(0, 0.99, 0.232, 0.509, 0.345, 0.029, '#87512c')
      plant(g, 0.032, 0.816, 0.252, 0.245, ivory)
      break
    case 'shelf':
      for (const a of sides) B(a * 0.392, 1, 0, 0.042, 2, d, wood(c))
      for (let i = 0; i <= 5; i++) {
        B(0, i * 0.39 + 0.03, 0, w, 0.048, d, wood(c))
        if (i < 5) {
          books(g, -0.32, 0.057 + i * 0.39, 0, i % 2 ? 11 : 6)
          if (!(i % 2)) plant(g, 0.215, 0.057 + i * 0.39, 0, 0.22, cream)
        }
      }
      break
    case 'desk':
      legs(0.745, 0.069, 0.04)
      B(0, 0.736, 0, w, 0.057, d, wood(c), 0.024)
      B(0, 0.928, -0.141, 0.052, 0.32, 0.05, black)
      B(0, 1.084, -0.122, 0.598, 0.354, 0.038, black, 0.017)
      B(0, 1.084, -0.1, 0.565, 0.316, 0.005, '#364854')
      B(0, 0.776, 0.11, 0.354, 0.024, 0.122, ivory)
      books(g, -0.533, 0.773, -0.08, 3)
      break
    case 'tv':
    case 'dresser':
    case 'wardrobe':
    case 'vanity':
    case 'counter': {
      const h = { tv: 0.48, dresser: 0.846, wardrobe: 2.24, vanity: 0.84, counter: 0.89 }[k],
        n = k === 'vanity' ? 2 : 4
      legs(0.14, 0.081, 0.043)
      if (o.nook && k === 'counter') {
        B(0, 0.416, 0, w, 0.65, d - 0.03, wood('#99643c'))
        for (const s of sides) B(s * (w / 2 - 0.013), 0.802, 0, 0.026, 0.135, d - 0.03, wood(c))
      } else B(0, h / 2 + 0.044, 0, w, h - 0.088, d - 0.03, wood('#99643c'), 0.012)
      for (let i = 0; i < n; i++) {
        const x = ((i - (n - 1) / 2) * w) / n
        B(x, h / 2 + 0.037, d / 2, w / n - 0.009, h - 0.122, 0.034, wood(c), 0.009)
        B(
          x + (i % 2 ? -0.1 : 0.1),
          k === 'wardrobe' ? 1.04 : h - 0.132,
          d / 2 + 0.03,
          0.016,
          k === 'wardrobe' ? 0.27 : 0.055,
          0.028,
          brass,
        )
      }
      const wet = ['counter', 'vanity'].includes(k)
      if (o.nook && k === 'counter') break
      B(0, h, 0, w + 0.022, 0.045, d + 0.037, wet ? '#433d36' : wood(), 0.01)
      if (wet) {
        if (k === 'counter') {
          for (const a of sides) C(0.83 + a * 0.09, 1, 0, 0.066, 0.16, a === 1 ? cream : '#998e61')
        }
        B(0, h + 0.026, 0.044, 0.489, 0.018, 0.295, '#aeaba1', 0.009)
        B(0, h + 0.037, 0.044, 0.456, 0.009, 0.269, '#787978')
        faucet(g, h, -d * 0.361)
        if (k === 'vanity') B(0, 1.56, -0.21, 0.657, 0.82, 0.033, '#b4c5c6', 0.016)
        else {
          plant(g, -0.681, 0.92, -0.02, 0.34, ivory)
          C(0.584, 1.024, 0, 0.1, 0.218, wood())
          for (const a of sides) {
            B(0.58 + a * 0.04, 1.183, 0, 0.017, 0.196, 0.017, wood()).rotation.z = -a * 0.226
            S(0.58 + a * 0.056, 1.27, 0, 0.06, 0.08, 0.03, wood())
          }
        }
      } else if (k === 'tv') {
        B(0, 1.112, -0.115, 1.395, 0.818, 0.063, black, 0.024)
        B(0, 1.112, -0.079, 1.356, 0.773, 0.012, '#20272b')
        for (const a of sides) B(0.438 * a, 0.61, -0.072, 0.026, 0.217, 0.052, black)
        plant(g, 0.743, 0.51, 0.05, 0.27, ivory)
      } else if (k === 'dresser') {
        plant(g, 0.405, h + 0.03, 0, 0.41)
        books(g, -0.56, h + 0.03, 0)
      }
      break
    }
    case 'fridge':
      B(0, 0.905, 0, w, 1.81, d - 0.05, o.nook ? '#8a7d70' : black, 0.047)
      for (const [y, h] of [
        [0.665, 1.29],
        [1.575, 0.504],
      ]) {
        B(0, y, 0.036, w + 0.005, h, d - 0.02, c, 0.043)
        B(-0.288, y, 0.396, 0.037, h * 0.69, 0.051, o.nook ? '#b5a18c' : ivory, 0.018)
      }
      break
    case 'range':
    case 'washer':
      B(0, 0.442, 0, w, 0.88, d, c, 0.029)
      if (k === 'washer') {
        C(0, 0.427, 0.302, 0.22, 0.042, black).rotation.x = Math.PI / 2
        C(0, 0.427, 0.331, 0.175, 0.028, '#68777b').rotation.x = Math.PI / 2
      } else {
        B(0, 0.91, 0, w, 0.063, d, black)
        B(0, 0.436, 0.302, w - 0.09, 0.431, 0.026, black)
        for (const a of sides)
          for (const b of sides) C(a * 0.14, 0.949, b * 0.142, 0.1, 0.022, '#716d64')
      }
      break
    case 'toilet':
      B(0, 0.5, -0.223, 0.409, 0.707, 0.19, c, 0.04)
      C(0, 0.213, 0, 0.163, 0.416, c, 0.72)
      S(0, 0.394, 0.07, 0.423, 0.2, 0.543, c)
      S(0, 0.466, 0.07, 0.306, 0.063, 0.376, '#b3bdba')
      break
    case 'shower':
      B(0, 0.039, 0, w, 0.075, d, c)
      for (const a of sides) {
        B((w / 2) * a, 1, 0, 0.026, 2, d, mat(c, 'glass'))
        B((w / 2) * a, 1, 0, 0.029, 2, 0.03, black)
        B((w / 2) * a, 2, 0, 0.03, 0.03, d, black)
      }
      C(0, 1.98, 0, 0.124, 0.052, brass)
      C(0, 2.225, 0, 0.015, 0.49, brass)
      break
  }
  return o.nook ? dressNook(g, k) : g
}
