import * as T from 'three'
import { group, box, cyl, sphere, mat, shade } from './materials.js'
import { survey, wallsFor, segments } from './plan.js'
import { batch, block, courtyard, parking, district } from './streetscape.js'
import { levels, layers, midZ, coreX, ground, home, storeys, rise, elevation } from './site.js'

const white = '#f9f2e5',
  tile = '#a35c51',
  sand = '#e2cca9',
  glass = '#384d61',
  frame = '#3e4147'
const V = T.Vector3
const tiles = new Map()
function mosaic(color, w, h) {
  const key = [color, w, h].join()
  if (!tiles.has(key)) {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 128, 128)
    ctx.fillStyle = '#ffffff3b'
    for (let i = 0; i < 128; i += 16) {
      ctx.fillRect(i, 0, 1.4, 128)
      ctx.fillRect(0, i, 128, 1.4)
    }
    const map = new T.CanvasTexture(c)
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.repeat.set(w, h)
    map.anisotropy = 4
    map.colorSpace = T.SRGBColorSpace
    tiles.set(key, new T.MeshLambertMaterial({ map }))
  }
  return tiles.get(key)
}

function pane(g, x, y, z, width, height, material) {
  box(g, x, y, z, width + 0.1, height + 0.1, 0.085, frame)
  box(g, x, y, z + 0.048, width, height, 0.03, material)
  if (width > 0.8) {
    box(g, x, y, z + 0.07, 0.05, height, 0.04, frame)
    box(g, x - width * 0.38, y, z + 0.067, width * 0.2, height, 0.009, '#859197')
  }
  box(g, x, y - height / 2 - 0.06, z + 0.048, width + 0.14, 0.058, 0.16, '#e7d6bd')
}

function wing(lit, variant) {
  const g = group()
  // Inset the long side by the depth of the balcony.
  box(g, -1.55, 1.27, 0.19, 9.02, 2.54, 7.65, white)
  box(g, -0.04, 1.27, 4.49, 6, 2.54, 0.98, white)
  box(g, -1.54, -0.14, 0.77, 9.1, 0.28, 8.84, sand)
  const face = group(g, 2.96, 0, 0)
  face.rotation.y = Math.PI / 2
  for (const [index, id] of [82, 137].entries()) {
    const opening = survey.walls.find((w) => w.id === id).openings[0]
    pane(face, -opening.center, 1.64, 0.015, 1.27, 1.02, index === variant ? lit : glass)
  }
  pane(face, -0.82, 1.83, 0.015, 0.43, 0.48, glass)
  box(face, -0.71, 0.35, 0.096, 7.13, 1.48, 0.21, mosaic(sand, 7.13, 1.48))
  for (const z of [-3.4, 4.85]) {
    box(g, 2.77, 1.12, z, 0.69, rise, 0.68, mosaic(tile, 0.69, rise))
    box(g, 2.45, 1.12, z, 0.48, rise, 0.66, tile)
  }
  // The balcony faces the low shop. Vary the shutters and planting by level.
  pane(g, -4.51, 1.13, 4.02, 2.54, 2.16, variant === 2 ? lit : glass)
  box(g, -4.53, 0.55, 5.12, 2.98, 0.89, 0.095, '#506575')
  for (let j = 0; j < 5; j++) box(g, -5.96 + j * 0.72, 0.57, 5.17, 0.04, 1.07, 0.05, frame)
  box(g, -4.53, 1.09, 5.14, 3, 0.064, 0.095, frame)
  if (variant !== 0) {
    for (let j = 0; j <= variant; j++) {
      const x = -5.68 + j * 0.46
      cyl(g, x, 0.73, 4.86, 0.195, 0.41, '#c57b52', 0.72)
      for (let k = -1; k <= 1; k++)
        sphere(g, x + 0.1 * k, 1.17, 4.89, 0.18, 0.69, 0.21, k ? '#719051' : '#536d43').rotation.z =
          k * -0.44
    }
  } else box(g, -4.51, 2.16, 5.1, 3, 0.66, 0.07, '#e2d7c4')
  box(g, -3.05, 1.28, 4.56, 0.24, 2.58, 1.28, white)
  box(g, -1.87, 1.1, 5.05, 2.34, rise, 0.32, mosaic(sand, 2.34, rise))
  for (const x of [-0.1, 1.34]) pane(g, x, 1.63, 4.99, 1.22, 1.04, variant === 1 ? lit : glass)
  box(g, -0.36, 0.32, 5.1, 5.48, 1.46, 0.23, mosaic(sand, 5.48, 1.46))
  const service = group(g, 0, 0, -3.64)
  service.rotation.y = Math.PI
  for (const [x, w] of [
    [3.825, 1.53],
    [0.86, 0.47],
    [-1.47, 1.03],
  ])
    pane(service, x, 1.89, 0.02, w, 0.49, glass)
  box(service, 0, 0.39, 0.035, 5.42, 1.44, 0.14, mosaic(sand, 5.42, 1.44))
  box(service, -1.4, 1.12, 0.26, 0.86, 0.6, 0.51, '#ece6da')
  for (let i = 0; i < 4; i++) box(service, -1.4, 0.96 + i * 0.11, 0.518, 0.68, 0.053, 0.02, '#887970')
  return batch(g)
}
function core() {
  const g = group()
  box(g, coreX, 1.1, 0.9, 3.69, rise, 9.65, '#f4f0e8')
  for (const s of [-1, 1]) {
    box(g, coreX + s * 0.94, 1.62, 5.75, 0.39, 0.63, 0.12, glass)
    box(g, coreX + s * 0.94, 1.8, -3.95, 0.93, 0.45, 0.1, glass)
  }
  return batch(g)
}
function roof() {
  const p = group()
  box(p, coreX, -0.06, 0.78, 21.98, 0.57, 8.93, '#b7afa4')
  for (const s of [-1, 1]) {
    box(p, coreX, 0.29, 0.78 + s * 4.47, 22, 0.92, 0.34, mosaic(tile, 22, 0.92))
    box(p, coreX + 10.82 * s, 0.29, 0.78, 0.36, 0.92, 8.93, tile)
    box(p, coreX + 10.82 * s, 0.77, 0.78, 0.4, 0.07, 9.23, '#c79178')
    box(p, coreX, 0.77, 0.78 + s * 4.47, 21.45, 0.07, 0.41, '#c79178')
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 2; i++) {
        const m = group(p, coreX + s * (3.51 + j * 2.33), 0.51, -0.72 + i * 2.78)
        m.rotation.x = 0.15
        box(m, 0, 0, 0, 2.2, 0.09, 2.52, '#e5dacb')
        for (let k = 0; k < 4; k++) box(m, 0, 0.059, k * 0.61 - 0.92, 2.09, 0.04, 0.57, '#506277')
      }
    }
  }
  box(p, coreX, 1.41, 0.9, 3.72, 3.42, 9.69, white)
  box(p, coreX, 3.17, 0.9, 3.94, 0.13, 9.91, '#d4cdc3')
  box(p, coreX, 3.78, -1.76, 3.21, 1.21, 3.95, white)
  cyl(p, coreX + 0.9, 5.36, -1.6, 0.036, 2.22, frame)
  for (const x of [-0.8, 0.8]) box(p, coreX + x, 1.83, 5.76, 0.54, 0.61, 0.1, glass)
  return batch(p)
}

// Shallow, neutral plan for unsurveyed homes. Never duplicate the user's edits.
function samplePlan() {
  const g = group()
  box(g, -1.56, -0.13, 0.68, 9.12, 0.23, 8.77, '#e0c29d')
  for (const w of wallsFor(false)) {
    for (const [a, b, o] of segments(w)) {
      if (o && o.kind !== 'window') continue
      const l = b - a,
        c = (a + b) / 2,
        h = w.edge ? 0.73 : 0.47
      box(
        g,
        w.vertical ? w.k : c,
        h / 2,
        w.vertical ? c : w.k,
        w.vertical ? w.t : l,
        h,
        w.vertical ? l : w.t,
        white,
      )
    }
  }
  for (const [x, z] of [
    [1.54, -2.14],
    [1.67, 3.56],
    [-1.48, 3.56],
  ]) {
    box(g, x, 0.23, z, 1.52, 0.48, 2.08, '#f4ecda')
    box(g, x, 0.49, z + 0.27, 1.54, 0.09, 1.53, '#b3c0b1')
    box(g, x, 0.56, z - 0.71, 1.28, 0.14, 0.36, white, 0.06)
  }
  box(g, -5.37, 0.28, 2.23, 0.89, 0.57, 2.51, '#c0a28b')
  box(g, -5.78, 0.64, 2.23, 0.18, 0.44, 2.51, '#b9977f')
  box(g, -3.39, 0.31, 2.25, 0.39, 0.62, 2, '#a78060')
  box(g, -3.67, 0.41, -2.29, 2.92, 0.82, 0.56, '#938a80')
  cyl(g, -4.39, 0.38, 0.36, 0.57, 0.76, '#be9066')
  return batch(g)
}
function landing() {
  const g = group()
  box(g, coreX, -0.12, 0.91, 3.4, 0.23, 9.38, '#ddcfc1')
  for (let i = 0; i < 10; i++) box(g, coreX, 0.056 * i, -3.39 + i * 0.24, 1.73, 0.11, 0.22, '#b4aaa0')
  box(g, coreX, 0.58, 3.64, 3.72, 1.18, 3.64, white)
  box(g, coreX, 0.55, 1.8, 1.64, 1.1, 0.11, glass)
  box(g, coreX, 1.2, 3.64, 2.94, 0.08, 2.97, '#b6afa9')
  return batch(g)
}
function mirror(parent, source) {
  const p = group(parent, coreX * 2)
  p.scale.x = -1
  p.add(source.clone())
}

function skyMap(colors) {
  const c = document.createElement('canvas')
  c.width = 8
  c.height = 512
  const ctx = c.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, 0, 512)
  for (const [stop, color] of colors) grad.addColorStop(stop, color)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 8, 512)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}

export class Tower {
  scene = new T.Scene()
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 220)
  street = new T.PerspectiveCamera(72, 1, 0.05, 190)
  level = null
  view = 'tower'
  target = new V()
  constructor() {
    const scene = this.scene
    this.fill = new T.HemisphereLight(0xfffaf2, 0xffe1cd, 1.72)
    const sun = (this.sun = new T.DirectionalLight(0xffedd2, 2.27))
    sun.position.set(22, 36, 15)
    sun.target.position.set(coreX, 0, midZ)
    sun.castShadow = true
    Object.assign(sun.shadow.camera, { left: -33, right: 33, bottom: -32, top: 32, near: 1, far: 96 })
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.normalBias = 0.043
    sun.shadow.bias = -0.00029
    sun.shadow.radius = 3
    scene.add(sun, sun.target, this.fill)
    this.day = skyMap([
      [0, '#649fda'],
      [0.33, '#98cdf1'],
      [0.51, '#e8f3f7'],
    ])
    this.dusk = skyMap([
      [0, '#24254b'],
      [0.35, '#57587e'],
      [0.49, '#f5ae89'],
    ])
    this.sky = new T.Mesh(
      new T.SphereGeometry(125, 32, 32),
      new T.MeshBasicMaterial({
        map: this.day,
        side: T.BackSide,
        fog: false,
        depthWrite: false,
      }),
    )
    this.sky.renderOrder = -1
    scene.add(this.sky)
    this.lit = new T.MeshBasicMaterial({ color: '#475e70' })
    const base = group(scene, 0, ground, 0)
    base.add(block(), courtyard())
    this.parking = parking(false)
    this.openParking = parking(true)
    base.add(this.parking, this.openParking)
    this.city = district(this.lit)
    base.add(this.city)
    const wings = [0, 1, 2].map((i) => wing(this.lit, i))
    const spine = core()
    this.floors = levels.map((n) => {
      const p = group(scene, 0, elevation(n))
      const front = wings[n % 3].clone()
      p.add(spine.clone(), front)
      mirror(p, wings[(n + 1) % 3])
      return { p, front }
    })
    this.cap = group(scene, 0, elevation(storeys) + rise)
    this.cap.add(roof())
    this.cut = group(scene)
    this.sample = samplePlan()
    this.cut.add(landing(), this.sample)
    mirror(this.cut, this.sample)
    this.shadow = group(scene, 0, ground - 0.99, 0)
    shade(this.shadow, -2.6, midZ, 52, 41)
    this.reset()
  }
  reset() {
    this.zoom = 1
    this.top = false
    this.yaw = this.view === 'street' ? 0.94 : 1.03
    this.pitch = this.view === 'street' ? -0.47 : this.view === 'tower' ? 0.49 : 1.08
    this.target.set(coreX, 0, midZ)
    if (this.view === 'street') this.target.set(-0.5, ground + 12.5, midZ)
    else if (this.level === 0) this.target.set(-9.4, ground + 0.46, midZ)
    else if (this.level !== null) this.target.y = elevation(this.level)
    else this.target.set(-5, ground + 11.9, midZ)
  }
  choose(view, level = null) {
    const same = this.view === view
    this.view = view
    this.level = level
    if (same && view === 'cut') this.target.y = elevation(level)
    else this.reset()
  }
  camera(width, height) {
    const aspect = width / height
    if (this.view === 'street') {
      const cam = this.street
      cam.aspect = aspect
      cam.fov = T.MathUtils.clamp((aspect < 0.88 ? 92 : 80) / this.zoom, 23, 108)
      cam.position
        .setFromSphericalCoords(aspect < 0.88 ? 29 : 24, Math.PI / 2 - this.pitch, this.yaw)
        .add(this.target)
      cam.position.y = Math.max(cam.position.y, ground + 1.59)
      cam.lookAt(this.target)
      cam.updateProjectionMatrix()
      cam.updateMatrixWorld()
      return cam
    }
    const cam = this.ortho
    const p = this.top ? Math.PI / 2 - 0.00001 : this.pitch
    const a = this.top ? Math.PI / 2 : this.yaw
    const dx = Math.abs(Math.cos(a)),
      dz = Math.abs(Math.sin(a))
    const full = this.level === null,
      garage = this.level === 0
    // Fit the plot from above and leave space below the tower for the street.
    const w = full ? 46 : garage ? 35 : 23,
      d = full ? 28 : garage ? 26 : 11
    const sx = full && !this.top ? 24 * dx + 13 * dz : w * dx + d * dz
    const sy = full
      ? Math.max((34 * dz + 18 * dx) * Math.sin(p) + 35 * Math.cos(p), (w * dz + d * dx) * Math.sin(p))
      : (w * dz + d * dx) * Math.sin(p) + (garage ? 3 : 2) * Math.cos(p)
    const available = Math.max(0.46, 1 - 179 / height)
    const span =
      Math.max(sy / available, (sx * height) / Math.max(width * 0.69, width - 146)) / this.zoom
    const shift = ((width > 640 ? 24 : 0) * span) / height
    Object.assign(cam, {
      left: (-span * aspect) / 2 + shift,
      right: (span * aspect) / 2 + shift,
      top: span * 0.5,
      bottom: -span * 0.5,
    })
    cam.position.setFromSphericalCoords(88, Math.PI / 2 - p, a).add(this.target)
    cam.lookAt(this.target)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    return cam
  }
  prepare(exterior, inside, evening) {
    const street = exterior && this.view === 'street'
    const cut = layers(exterior ? this.level : home)
    this.cap.visible = cut.roof || inside
    this.cut.visible = cut.cut && !inside
    this.cut.position.y = cut.cut ? elevation(exterior ? this.level : home) : 0
    this.sample.visible = !cut.flat
    this.parking.visible = !cut.garage
    this.openParking.visible = cut.garage
    this.floors.forEach(({ p, front }, i) => {
      p.visible = cut.closed.includes(i + 1) || (inside && i >= home - 1)
      front.visible = !(inside && i === home - 1)
    })
    this.city.visible = street || inside
    this.shadow.visible = exterior && !street
    this.sun.castShadow = exterior
    this.fill.intensity = evening ? 1.04 : 1.64
    this.fill.color.set(evening ? '#a1b5e3' : '#fffaf2')
    this.sun.intensity = evening ? 1.08 : 2.22
    this.sun.color.set(evening ? '#ffad79' : '#fff7e8')
    this.lit.color.set(evening ? '#ffce88' : '#465f72')
    const sky = evening ? 0x41486a : 0xc6e5f5
    this.scene.background = street || inside ? new T.Color(sky) : null
    this.sky.visible = street || inside
    this.sky.material.map = evening ? this.dusk : this.day
    this.scene.fog = street || inside ? new T.Fog(sky, inside ? 6 : 28, 106) : null
  }
}
