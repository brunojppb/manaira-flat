import { passThrough, backsplash } from './nook.js'
import * as T from 'three'
import { survey, wallsFor, segments } from './plan.js'
import { group, mesh, mat, box, cyl, wood, shade, sphere } from './materials.js'
import { studioFinish } from './studio.js'
import { plant } from './furniture.js'

const H = survey.height,
  frame = '#504538',
  plaster = '#f8eddb'
function slab(parent, y, h, color) {
  const path = new T.Shape(survey.floor.map(([x, z]) => new T.Vector2(x, -z)))
  const geo = new T.ExtrudeGeometry(path, { depth: h, bevelEnabled: false })
  geo.rotateX(-Math.PI / 2)
  return mesh(parent, geo, color, 0, y, 0)
}
function windowFrame(p, x, y, width, h, door = false) {
  const glass = mat('#c4dfe3', 'glass')
  box(p, x, y, 0, width, h, 0.017, glass)
  for (const sign of [-1, 1]) {
    box(p, x + sign * (width / 2 - 0.025), y, 0, 0.05, h, 0.089, frame)
    box(p, x, y + sign * (h / 2 - 0.025), 0, width, 0.05, 0.09, frame)
  }
  if (width > 0.65) box(p, x, y, 0, 0.037, h, 0.05, frame)
  if (!door) box(p, x, y - h / 2, 0, width + 0.06, 0.052, 0.306, '#e2ccb0')
}
function wall(parent, w, cut, nook) {
  const g = group(parent, w.vertical ? w.k : 0, 0, w.vertical ? 0 : w.k)
  if (w.vertical) g.rotation.y = -Math.PI / 2
  const h = cut ? (w.edge ? 0.18 : 0.53) : H
  // Split grout at the openings so the original window stays clear.
  function tileFace(a, b, bottom, top) {
    const z = w.t / 2 + 0.002,
      step = 0.27
    for (let u = Math.ceil(a / step) * step; u < b; u += step)
      box(g, u, (bottom + top) / 2, z, 0.005, top - bottom, 0.003, '#cdbfb0').castShadow = false
    for (let v = Math.ceil(bottom / step) * step; v < top; v += step)
      box(g, (a + b) / 2, v, z, b - a, 0.005, 0.003, '#cdbfb0').castShadow = false
  }
  function section(a, b, bottom, top) {
    const x = (a + b) / 2,
      l = b - a
    if (top <= bottom || l < 0.001) return
    const tiled = w.id === 767 || (w.id === 575 && !nook)
    box(g, x, (top + bottom) / 2, 0, l, top - bottom, w.t, tiled ? '#eeebdf' : plaster)
    if (!cut && tiled) tileFace(a, b, bottom, top)
    if (bottom === 0) {
      box(g, x, 0.048, 0, l, 0.096, w.t + 0.024, '#ddc4a5')
      shade(g, x, 0, l * 0.72, 0.22)
    }
    if (cut) box(g, x, top + 0.007, 0, l, 0.014, w.t + 0.002, w.edge ? '#b29678' : '#bca589')
  }
  for (const [a, b, o] of segments(w)) {
    if (!o) {
      section(a, b, 0, h)
      continue
    }
    const { center: x, width, sill, height, kind } = o
    section(a, b, 0, Math.min(h, sill))
    section(a, b, sill + height, h)
    if (cut) continue
    if (kind === 'window' || (kind === 'door' && [368, 671].includes(w.id))) {
      windowFrame(g, x, sill + height / 2, width, height, kind === 'door')
    } else if (kind === 'door') {
      for (const sign of [-1, 1])
        box(
          g,
          x + sign * (width / 2 - 0.017),
          height / 2,
          0,
          0.041,
          height,
          w.t + 0.037,
          wood('#89522c'),
        )
      box(g, x, height, 0, width, 0.059, w.t + 0.045, wood('#89522c'))
      if (w.id === 260 && nook) {
        box(g, x, height / 2, 0, width - 0.04, height, 0.055, '#fff4e5')
        for (const y of [0.56, 1.47]) {
          box(g, x, y, -0.031, width - 0.174, 0.746, 0.014, '#e2caae', 0.006)
          box(g, x, y, -0.04, width - 0.209, 0.711, 0.012, '#fff6ea', 0.005)
        }
        box(g, x + 0.25, 1, -0.054, 0.04, 0.157, 0.054, '#b48a58', 0.009)
        box(g, x + 0.194, 1, -0.089, 0.151, 0.025, 0.025, '#86603d', 0.01)
      } else if (w.id === 260) {
        box(g, x, height / 2, 0, width - 0.04, height, 0.055, wood())
        box(g, x + 0.25, 1, 0.049, 0.13, 0.029, 0.074, frame)
      }
    }
  }
  return g
}
export function building(open, studio = false, nook = false) {
  const g = group()
  const floor = slab(g, -0.185, 0.181, wood('#986844'))
  const finish = slab(g, -0.005, 0.006, mat('#fff', open ? 'oak' : 'tile'))
  const ceiling = slab(g, H, 0.045, '#fff4de')
  ceiling.castShadow = false
  const floorPatches = []
  function flooring(x, z, w, d, finish = 'tile') {
    const t = box(g, x, 0.002, z, w, 0.006, d, mat('#fff', finish))
    const geom = t.geometry.clone(),
      uv = geom.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * d)
    t.geometry = geom
    floorPatches.push(geom)
  }
  flooring(-3.65, -1.76, 4.56, 1.92)
  flooring(-6.04, -2.4, 1.68, 1.55)
  flooring(-0.7, -2.13, 1.26, 2.67)
  flooring(1.82, 0.77, 1.86, 1.8)
  box(g, -4.52, -0.096, 4.66, 2.99, 0.18, 1.19, wood('#ab7952'))
  flooring(-4.52, 4.66, 2.99, 1.19)
  if (studio && !open) flooring(1.4, 3.26, 2.64, 2.99, 'oak')
  const railing = group(g)
  for (let i = 0; i <= 16; i++) box(railing, -5.99 + i * 0.184, 0.504, 5.2, 0.024, 1, 0.024, frame)
  box(railing, -4.52, 1, 5.2, 2.99, 0.048, 0.048, frame)
  for (const x of [-5.99, -3.05]) {
    box(railing, x, 1, 4.65, 0.048, 0.048, 1.15, frame)
    box(railing, x, 0.5, 4.65, 0.018, 1, 1.15, mat('#9eb7be', 'glass'))
  }
  // Join the split exterior segments at their shared centre lines.
  const axes = wallsFor(open)
  axes.find((w) => w.id === 82).b = 1.735
  axes.find((w) => w.id === 137).a = 1.735
  const parts = axes.map((w) => ({ w, full: wall(g, w, false, nook), low: wall(g, w, true, nook) }))
  if (studio) for (const { w, full } of parts) studioFinish(w.id, full)
  if (nook) backsplash(parts.find(({ w }) => w.id === 575).full)
  const hanging = group(g)
  if (open) {
    box(g, -4.14, 0.52, -0.789, 2.08, 1.04, 0.17, '#f6dfc3')
    if (nook) passThrough(g, hanging)
    else {
      box(g, -4.14, 1.052, -0.789, 2.15, 0.061, 0.32, wood('#e8c696'), 0.02)
      for (const x of [-4.94, -4.16, -3.37]) cyl(hanging, x, 2.206, -0.59, 0.012, 0.54, '#bb8943')
      box(hanging, -4.15, 1.936, -0.59, 1.88, 0.06, 0.243, wood(), 0.017)
      box(hanging, -4.15, 1.9, -0.59, 1.77, 0.02, 0.17, mat('#fff1ae', 'glow'))
      for (const x of [-4.76, -3.59]) {
        plant(hanging, x, 1.96, -0.59, 0.285, '#f5dcad')
        for (let j = 0; j < 3; j++) {
          for (let i = 0; i < 7 - j; i++) {
            const u = x + (j - 1) * 0.083 + Math.sin(i * 2 + j) * 0.037
            sphere(
              hanging,
              u,
              2.045 - i * 0.05,
              -0.445,
              0.067,
              0.089,
              0.041,
              i % 2 ? '#60802e' : '#889932',
            ).rotation.z = Math.sin(i * 3 + j)
          }
        }
      }
    }
  }
  const lights = group(g)
  for (const [x, z] of [
    [-4.5, 2.31],
    [-3, -1.72],
    [1.33, -1.72],
    [1.44, 3.45],
    [-1.48, 3.54],
    [-1.83, 0.33],
    [-0.69, -2.13],
    [1.82, 0.77],
  ]) {
    if (studio && x === 1.44) {
      box(lights, x, H - 0.03, z, 0.32, 0.054, 0.32, '#fbf6eb', 0.014)
      box(lights, x, H - 0.059, z, 0.29, 0.008, 0.29, mat('#fff6db', 'glow'))
      continue
    }
    cyl(lights, x, H - 0.039, z, 0.165, 0.072, mat('#fff5ce', 'glow'))
  }
  return {
    g,
    update(mode, angle, focus) {
      const inside = mode > 1
      ceiling.visible = lights.visible = inside
      hanging.visible = inside || (mode === 0 && (!focus || focus.i === 1))
      railing.visible = mode !== 1
      for (const { w, low, full } of parts) {
        const towards = w.vertical ? Math.sin(angle) : Math.cos(angle)
        const back = (w.k - (w.vertical ? -1.8 : 0.85)) * towards < 0
        let high = back && w.edge
        if (w.id === 1055 || w.id === 1034) high = Math.cos(angle) > 0
        if (w.id === 1076 || w.id === 650) high = Math.cos(angle) < 0
        if (focus) {
          const [a, b, c, d] = focus.bounds
          const near = w.vertical
            ? w.k >= a - 0.16 && w.k <= c + 0.16
            : w.k >= b - 0.16 && w.k <= d + 0.16
          high = near && (w.k - (w.vertical ? (a + c) / 2 : (b + d) / 2)) * towards < 0
        }
        full.visible = inside || (mode === 0 && high)
        low.visible = !full.visible
      }
    },
    supports(o) {
      const near = parts.filter(({ w }) => {
        const [x, z] = w.vertical ? [o.z, o.x] : [o.x, o.z]
        return Math.abs(z - w.k) < 0.22 && x > w.a && x < w.b
      })
      return near.some(({ full }) => full.visible) || (!near.length && o.kind !== 'print')
    },
    dispose() {
      for (const s of [floor, finish, ceiling]) s.geometry.dispose()
      g.traverse((m) => {
        if (m.isInstancedMesh) m.dispose()
      })
      for (const geom of floorPatches) geom.dispose()
    },
  }
}
