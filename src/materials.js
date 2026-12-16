import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

let seed = 631
function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
function texture(size, paint, repeat = 1) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  paint(g, size)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(repeat, repeat)
  map.anisotropy = 4
  return map
}
function grain(g, x, y, w, h) {
  for (let i = 0; i < h * 2; i++) {
    const v = y + random() * h,
      u = x + random() * w
    g.strokeStyle = random() > 0.4 ? 'rgba(86,38,4,.09)' : 'rgba(255,245,214,.28)'
    g.lineWidth = 0.3 + random() * 1.25
    g.beginPath()
    g.moveTo(u, v)
    g.bezierCurveTo(u - 20, v + 1, u - 50, v - 3, Math.max(x, u - w * random() * 0.72), v)
    g.stroke()
  }
}
const maps = {
  oak: texture(
    1024,
    (g, s) => {
      for (let row = 0; row < 16; row++) {
        for (let i = -1; i < 2; i++) {
          const x = i * 512 + ((row * 219) % 512),
            y = row * 64
          g.fillStyle = '#a77348'
          g.fillRect(x, y, 512, 64)
          g.fillStyle = ['#deb181', '#e4bc90', '#daab79', '#e2b687', '#e7c097', '#d8a571'][
            Math.floor(random() * 6)
          ]
          g.fillRect(x + 1, y + 1, 511, 63)
          grain(g, x, y, 512, 64)
        }
      }
    },
    1 / 2.7,
  ),
  wood: texture(256, (g, s) => {
    g.fillStyle = '#fff8ee'
    g.fillRect(0, 0, s, s)
    grain(g, 0, 0, s, s)
  }),
  fabric: texture(
    128,
    (g, s) => {
      for (let x = 0; x < s; x++)
        for (let y = 0; y < s; y++) {
          const k = 201 + random() * 46 + (x % 2 === y % 2 ? 9 : 0)
          g.fillStyle = 'rgb(' + k + ',' + k + ',' + k + ')'
          g.fillRect(x, y, 1, 1)
        }
    },
    3,
  ),
  tile: texture(
    256,
    (g, s) => {
      g.fillStyle = '#bfb4a8'
      g.fillRect(0, 0, s, s)
      g.fillStyle = '#efe9df'
      g.fillRect(1, 1, s - 2, s - 2)
    },
    2.6,
  ),
  weave: texture(
    128,
    (g, s) => {
      g.fillStyle = '#9c6a43'
      g.fillRect(0, 0, s, s)
      for (let i = -s; i < 2 * s; i += 16) {
        g.lineWidth = 5
        g.strokeStyle = '#f3c988'
        g.beginPath()
        g.moveTo(i, 0)
        g.lineTo(i + s, s)
        g.moveTo(i, 0)
        g.lineTo(i - s, s)
        g.stroke()
        g.fillStyle = '#ffdb9b'
        g.fillRect(i, 0, 3, s)
        g.fillRect(0, i, s, 3)
      }
    },
    3,
  ),
  contact: texture(128, (g, s) => {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, '#341806aa')
    grad.addColorStop(0.6, '#361c114d')
    grad.addColorStop(1, '#35170600')
    g.fillStyle = grad
    g.fillRect(0, 0, s, s)
  }),
}
const materials = new Map(),
  geometries = new Map()
export function mat(color, type = '') {
  if (color?.isMaterial) return color
  const key = color + type
  if (!materials.has(key)) {
    const params = { color }
    if (maps[type]) params.map = maps[type]
    if (type === 'blind')
      Object.assign(params, { map: maps.fabric, transparent: true, opacity: 0.78, depthWrite: false })
    if (type === 'glass') Object.assign(params, { transparent: true, opacity: 0.37, depthWrite: false })
    const M = ['contact', 'glow'].includes(type) ? T.MeshBasicMaterial : T.MeshLambertMaterial
    if (type === 'contact') Object.assign(params, { transparent: true, depthWrite: false })
    materials.set(key, new M(params))
  }
  return materials.get(key)
}
export function shape(key, create) {
  if (!geometries.has(key)) geometries.set(key, create())
  return geometries.get(key)
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent?.add(g)
  g.position.set(x, y, z)
  return g
}
export function mesh(parent, geo, m, x, y, z) {
  const obj = new T.Mesh(geo, mat(m))
  obj.castShadow = !obj.material.transparent
  obj.receiveShadow = true
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}
export function box(p, x, y, z, w, h, d, m, r = 0) {
  const geo = shape(r ? [w, h, d, r].join(',') : 'cube', () =>
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(),
  )
  const obj = mesh(p, geo, m, x, y, z)
  if (!r) obj.scale.set(w, h, d)
  return obj
}
export function sphere(p, x, y, z, w, h, d, m) {
  const obj = mesh(
    p,
    shape('sphere', () => new T.SphereGeometry(0.5, 16, 12)),
    m,
    x,
    y,
    z,
  )
  obj.scale.set(w, h, d)
  return obj
}
export function cyl(p, x, y, z, r, h, m, bottom = 1) {
  const obj = mesh(
    p,
    shape('c' + bottom, () => new T.CylinderGeometry(1, bottom, 1, 32)),
    m,
    x,
    y,
    z,
  )
  obj.scale.set(r, h, r)
  return obj
}
export function shade(p, x, z, w, d) {
  const o = mesh(
    p,
    shape('plane', () => new T.PlaneGeometry()),
    mat('#ffffff', 'contact'),
    x,
    0.012,
    z,
  )
  o.rotation.x = -Math.PI / 2
  o.scale.set(w * 1.34 + 0.08, d * 1.34 + 0.08, 1)
}
export const wood = (c = '#c78c55') => mat(c, 'wood'),
  cloth = (c) => mat(c, 'fabric')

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
