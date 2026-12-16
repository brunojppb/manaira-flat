import * as T from 'three'
import { Tower } from './tower.js'
import { home } from './site.js'
import { building } from './building.js'
import { furniture } from './furniture.js'
import { group, box, sphere, mat, cyl } from './materials.js'
import {
  officeRoom,
  nookViews,
  studioViews,
  mounted,
  floorCoverings,
  survey,
  rooms,
  center,
  navigable,
  route,
  item,
  inFloor,
} from './plan.js'

const V = T.Vector3,
  limit = T.MathUtils.clamp
function model(o, eye) {
  const g = furniture(o)
  g.traverse((m) => {
    if (m.isReflector) m.getReflectionCamera(eye).layers.set(0)
  })
  position(g, o)
  return g
}
function release(g) {
  g.removeFromParent()
  g.traverse((m) => {
    if (m.isReflector || m.isInstancedMesh) m.dispose()
  })
}
function position(g, o) {
  g.position.set(o.x, 0, o.z)
  g.rotation.y = o.rotation
  g.scale.setScalar(o.scale)
}
function lighting(scene) {
  const fill = new T.HemisphereLight(0xfff8ee, 0xffe2c9, 1.96)
  const sun = new T.DirectionalLight(0xfff2d9, 2.04)
  sun.position.set(-6, 11, 5)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.1, far: 34 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.015
  sun.shadow.bias = -0.00023
  sun.shadow.radius = 4
  scene.add(fill, sun)
  return { sun, fill }
}
// A soft contact shadow follows the footprint as the camera orbits.
function contactShadow() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d')
  ctx.filter = 'blur(20px)'
  ctx.fillStyle = '#4e301c'
  ctx.beginPath()
  for (const [x, z] of survey.floor) ctx.lineTo(256 + (x + 2) * 32, 256 + (z - 0.8) * 32)
  ctx.closePath()
  ctx.rect(128, 358, 95, 41)
  ctx.fill()
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const shadow = new T.Mesh(
    new T.PlaneGeometry(16, 16),
    new T.MeshBasicMaterial({ map, transparent: true, opacity: 0.26, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(-2, -0.23, 0.8)
  return shadow
}
function mannequin() {
  const g = group()
  const jeans = '#425365',
    skin = '#b87750',
    shirt = '#697b59'
  const limbs = []
  for (const side of [-1, 1]) {
    const x = side * 0.105
    const hip = group(g, x, 0.83, 0),
      shoulder = group(g, side * 0.218, 1.33, 0)
    limbs.push({ hip, shoulder, side })
    cyl(hip, 0, -0.37, 0, 0.091, 0.74, jeans, 0.8)
    box(hip, 0, -0.755, -0.037, 0.147, 0.134, 0.257, '#f2eade', 0.052)
    sphere(shoulder, 0, -0.08, 0, 0.159, 0.302, 0.173, shirt)
    cyl(shoulder, 0, -0.35, 0, 0.058, 0.34, skin, 0.81)
    sphere(shoulder, 0, -0.542, 0, 0.095, 0.159, 0.095, skin)
  }
  g.userData.step = (angle) => {
    for (const { hip, shoulder, side } of limbs) {
      hip.rotation.x = angle * side
      shoulder.rotation.x = -angle * side * 0.75
    }
  }
  box(g, 0, 0.835, 0, 0.389, 0.21, 0.25, jeans, 0.09)
  cyl(g, 0, 1.125, 0, 0.224, 0.55, shirt, 0.89).scale.z = 0.146
  sphere(g, 0, 1.345, 0, 0.49, 0.175, 0.291, shirt)
  cyl(g, 0, 1.426, 0, 0.066, 0.139, skin)
  sphere(g, 0, 1.584, 0, 0.237, 0.298, 0.265, skin)
  sphere(g, 0, 1.657, 0.023, 0.257, 0.206, 0.26, '#433329')
  return g
}
export class Viewer {
  mode = 0
  surroundings = false
  get outside() {
    return this.mode === -1
  }
  get contextVisible() {
    return this.outside || (this.surroundings && this.mode !== 1)
  }
  get orbit() {
    return this.outside ? this.tower : this
  }
  ensureTower() {
    if (this.tower) return
    this.tower = new Tower()
    // A single screen-space tint softens the street without making its
    // opaque surfaces bleed through one another or through the flat.
    this.wash = new T.Scene()
    this.tint = new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false })
    this.wash.add(new T.Mesh(new T.PlaneGeometry(2, 2), this.tint))
    this.screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
    this.screen.position.z = 1
  }
  room = 0
  yaw = -0.62
  pitch = 0.86
  zoom = 1
  target = new V()
  person = new V()
  look = 0
  tilt = -0.13
  keys = new Set()
  objects = []
  touches = new Map()
  pending = true
  evening = false
  constructor(canvas, events) {
    this.events = events
    const r = (this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    }))
    r.setPixelRatio(Math.min(devicePixelRatio, 2))
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFShadowMap
    r.setClearColor(0xffffff, 0)
    this.scene = new T.Scene()
    this.ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0.02, 100)
    this.eye = new T.PerspectiveCamera(70, 1, 0.027, 75)
    if (this.renderer.extensions.has('EXT_color_buffer_float')) this.eye.layers.enable(1)
    this.camera = this.ortho
    this.ray = new T.Raycaster()
    this.lights = lighting(this.scene)
    const floor = (this.shadow = new T.Mesh(
      new T.PlaneGeometry(80, 80),
      new T.ShadowMaterial({ opacity: 0.115, color: 0x67442f }),
    ))
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.235
    floor.receiveShadow = true
    this.scene.add(floor)
    this.base = box(this.scene, 0, -0.095, 0, 1, 0.18, 1, '#ae7950')
    this.base.castShadow = false
    this.backdrop = contactShadow()
    this.scene.add(this.backdrop)
    this.avatar = mannequin()
    this.scene.add(this.avatar)
    this.world = group(this.scene)
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4,
        h = 3 + 3 * Math.cos(i * 11),
        d = 12 + (i % 7)
      box(
        this.world,
        d * Math.sin(a),
        h / 2 - 4,
        d * Math.cos(a),
        2,
        h + 4,
        2,
        ['#d4dedf', '#f3f2e8', '#b6cccf'][i % 3],
      ).castShadow = false
    }
    const accent = getComputedStyle(canvas).getPropertyValue('--accent').trim()
    this.outline = new T.Box3Helper(new T.Box3(), new T.Color(accent))
    this.outline.material.depthTest = false
    this.outline.renderOrder = 100
    this.outline.visible = false
    this.scene.add(this.outline)
    this.bind(canvas)
    new ResizeObserver(() => this.resize()).observe(canvas)
    this.last = performance.now()
    requestAnimationFrame((t) => this.frame(t))
  }
  load(layout) {
    this.layout = layout
    this.allowed = navigable(layout)
    this.clearance = navigable(layout, true)
    this.path = []
    if (this.open !== layout.open || this.studio !== layout.studio || this.nook !== layout.nook) {
      if (this.house) {
        this.scene.remove(this.house.g)
        this.house.dispose()
      }
      this.open = layout.open
      this.studio = layout.studio
      this.nook = layout.nook
      this.house = building(layout.open, layout.studio, layout.nook)
      this.scene.add(this.house.g)
    }
    for (const g of this.objects) release(g)
    this.objects = layout.items.map((o) => model(o, this.eye))
    for (const [i, m] of this.objects.entries()) {
      m.userData.index = i
      this.scene.add(m)
    }
    this.select(-1)
    this.pending = true
  }
  select(i) {
    this.selected = i
    this.outline.visible = i >= 0 && this.mode < 2
    if (this.outline.visible) this.outline.box.setFromObject(this.objects[i], true)
    this.pending = true
  }
  refresh(i, rebuild = false) {
    const o = this.layout.items[i]
    if (rebuild) {
      release(this.objects[i])
      this.objects[i] = model(o, this.eye)
      this.objects[i].userData.index = i
      this.scene.add(this.objects[i])
    } else position(this.objects[i], o)
    this.select(i)
  }
  viewpoint([, x, z, look, tilt]) {
    this.person.set(x, 0, z)
    this.look = look
    this.tilt = tilt
    this.path = []
    this.keys.clear()
    this.pending = true
  }
  resize() {
    const c = this.renderer.domElement
    this.width = c.clientWidth
    this.height = c.clientHeight
    this.renderer.setSize(this.width, this.height, false)
    this.pending = true
  }
  reset() {
    if (this.outside) {
      this.ensureTower()
      this.tower.reset()
      this.pending = true
      return
    }
    this.zoom = 1
    this.pitch = 0.86
    this.yaw = -0.62
    const bounds = this.roomBounds()
    const { spot } = rooms[this.room]
    const [x, z] = center(bounds)
    this.target.set(x, this.room ? 1 : 0.67, z)
    this.person.set(spot[0], 0, spot[1])
    this.look = spot[2]
    this.tilt = this.room === 0 || this.room === 1 ? -0.22 : -0.15
    if (this.diningView) this.viewpoint(nookViews[0])
    if (this.layout.studio && this.room === officeRoom) {
      this.yaw = -2.42
      this.pitch = 0.68
      this.viewpoint(studioViews[0])
    }
    if (this.surroundings && rooms[this.room].name === 'Balcony') {
      this.look = -2.59
      this.tilt = -0.32
    }
    if (this.mode >= 4 && !this.allowed(this.person.x, this.person.z)) {
      search: for (let radius = 0.1; radius < 6; radius += 0.1) {
        for (let a = 0; a < 6.28; a += 0.2) {
          const px = spot[0] + Math.sin(a) * radius,
            pz = spot[1] + Math.cos(a) * radius
          if (this.allowed(px, pz)) {
            this.person.set(px, 0, pz)
            break search
          }
        }
      }
    }
    if (this.mode === 2 && !this.room) {
      const sofa = this.layout.items.find((o) => o.kind === 'sofa')
      if (sofa) {
        this.person.set(
          sofa.x + 0.15 * Math.sin(sofa.rotation),
          0,
          sofa.z + 0.15 * Math.cos(sofa.rotation),
        )
        this.look = sofa.rotation - Math.PI
      }
    }
    if (this.mode === 3 && !this.room) {
      const tv = this.layout.items.find((o) => o.kind === 'tv')
      if (tv) {
        this.person.set(tv.x + 0.32 * Math.sin(tv.rotation), 0, tv.z + 0.32 * Math.cos(tv.rotation))
        this.look = tv.rotation - Math.PI
      }
    }
    this.path = []
    this.pending = true
  }
  get diningView() {
    return this.layout.nook && this.mode === 5 && this.room <= 1
  }
  roomBounds() {
    const bounds = rooms[this.room].bounds
    // Include the coffee cabinet on the hall side of the dining area.
    if (this.layout.nook && this.room === 1) return [bounds[0], bounds[1], -1.87, bounds[3]]
    return bounds
  }
  setMode(mode, room = this.room) {
    this.action = null
    this.mode = mode
    this.room = room
    this.keys.clear()
    this.select(-1)
    this.reset()
  }
  leaveTopView() {
    this.tower.top = false
    this.tower.yaw = Math.PI / 2
    this.tower.pitch = 1.55
    this.events.top(false)
  }
  adjustZoom(amount) {
    this.orbit.zoom = limit(this.orbit.zoom * amount, 0.48, 7)
    this.pending = true
  }
  updateCamera() {
    const { width: w, height: h, mode, room, evening } = this,
      inside = mode > 1,
      plan = mode === 1
    if (this.contextVisible) {
      this.ensureTower()
      this.tower.prepare(this.outside, inside, evening)
    }
    this.eye.far = this.contextVisible ? 180 : 75
    if (this.outside) {
      this.renderer.clippingPlanes = []
      this.camera = this.tower.camera(w, h)
      this.events.labels([])
      this.events.pin(this.camera)
      if (this.tower.level !== home) return
    } else this.camera = inside ? this.eye : this.ortho
    this.house.update(
      this.outside ? (this.tower.top ? 1 : 0) : mode,
      this.orbit.yaw,
      room ? rooms[room] : null,
    )
    this.world.visible = inside && !this.surroundings
    this.backdrop.visible = !this.outside && !inside && !room && !plan
    this.base.visible = !inside && !!room
    let bounds
    if (!inside && room) {
      bounds = this.roomBounds()
      const [x, z, u, v] = bounds
      this.renderer.clippingPlanes = [
        new T.Plane(new V(1, 0, 0), -x + 0.13),
        new T.Plane(new V(-1, 0, 0), u + 0.13),
        new T.Plane(new V(0, 0, 1), -z + 0.13),
        new T.Plane(new V(0, 0, -1), v + 0.13),
      ]
      this.base.position.set((x + u) / 2, -0.095, (z + v) / 2)
      this.base.scale.set(u - x + 0.252, 0.178, v - z + 0.252)
    } else this.renderer.clippingPlanes = []
    for (const [i, g] of this.objects.entries()) {
      const o = this.layout.items[i]
      const here =
        !bounds || (o.x >= bounds[0] && o.x <= bounds[2] && o.z >= bounds[1] && o.z <= bounds[3])
      g.visible =
        inside || (here && (!mounted.has(o.kind) || this.house.supports(o) || i === this.selected))
    }
    this.scene.background = this.world.visible ? new T.Color(evening ? 0x38496b : 0xd8ecfa) : null
    this.scene.fog = this.world.visible ? new T.Fog(this.scene.background, 7, 22) : null
    this.shadow.visible = !this.outside && !inside && !plan && !room
    const { sun, fill } = this.lights
    fill.intensity = evening ? 1.31 : inside ? 2.23 : 1.92
    fill.color.set(evening ? 0xffc89a : 0xfffaf4)
    sun.color.set(evening ? 0xffb66c : 0xfff3e0)
    sun.intensity = evening ? 1.33 : 2.16
    this.avatar.visible = mode === 4
    if (this.outside) return
    if (!inside) {
      const a = plan ? 0 : this.yaw,
        p = plan ? Math.PI * 0.5 - 0.00001 : this.pitch
      const cam = this.ortho
      cam.position.setFromSphericalCoords(23, Math.PI / 2 - p, a).add(this.target)
      cam.lookAt(this.target)
      cam.updateMatrixWorld()
      const [x, z, u, v] = this.roomBounds()
      const bw = u - x,
        bd = v - z
      const dx = Math.abs(Math.cos(a)),
        dz = Math.abs(Math.sin(a))
      const sx = bw * dx + bd * dz,
        sy = (bw * dz + bd * dx) * Math.sin(p) + (plan ? 0 : 2.18 * Math.cos(p))
      const pad = w > 740 ? this.events.insets() : [0, 0]
      const avail = Math.max(w * 0.43, w - pad[0] - pad[1])
      const vf =
        Math.max(
          (sx * h) / (avail * (w < 740 ? 0.93 : 0.91)),
          sy / Math.max(0.45, 1 - (w < 740 ? 164 : plan ? 197 : room ? 259 : 171) / h),
        ) / this.zoom
      const shift = ((pad[1] - pad[0]) / (2 * h)) * vf
      const top = plan ? 0.11 : room ? 0.075 : 0.19
      Object.assign(cam, {
        left: (-vf * w) / h / 2 + shift,
        right: (vf * w) / h / 2 + shift,
        top: vf / 2 + top,
        bottom: -vf / 2 + top,
      })
      cam.updateProjectionMatrix()
      this.events.labels(
        plan
          ? rooms.slice(1).map((r) => {
              const [x, z] = center(r.bounds),
                q = new V(x, 0, z).project(cam)
              return [((1 + q.x) * w) / 2, ((1 - q.y) * h) / 2, r]
            })
          : [],
      )
    } else {
      this.events.labels([])
      const cam = this.eye
      cam.aspect = w / h
      const studio = this.layout.studio && room === officeRoom
      cam.fov = mode === 3 ? 61 : w < h ? (studio ? 94 : 82) : studio ? 75 : 70
      if (this.diningView && w < h) cam.fov = 91
      cam.updateProjectionMatrix()
      cam.position.copy(this.person)
      cam.position.y = mode === 2 ? 1.2 : 1.59
      cam.rotation.set(this.tilt, this.look, 0, 'YXZ')
      if (mode === 4) {
        this.avatar.position.copy(this.person)
        this.avatar.rotation.y = this.look
        const dir = new V(Math.sin(this.look), 0, Math.cos(this.look))
        let length = 0
        for (let l = 0.06; l < 1.85; l += 0.06) {
          const p = this.person.clone().addScaledVector(dir, l)
          if (!this.clearance(p.x, p.z, 0.045)) break
          length = l
        }
        cam.position.addScaledVector(dir, length)
        cam.position.y = 1.89
        cam.rotation.x = this.tilt - 0.24
        this.avatar.visible = length > 0.33
      }
    }
  }
  render() {
    this.updateCamera()
    const r = this.renderer
    if (!this.contextVisible) {
      r.render(this.scene, this.camera)
      return
    }
    // Keep room clipping, shadow maps and picking local to the surveyed flat.
    const planes = r.clippingPlanes
    r.clippingPlanes = []
    r.render(this.tower.scene, this.camera)
    r.clippingPlanes = planes
    if (this.outside && this.tower.level !== home) return
    r.autoClear = false
    try {
      if (!this.outside) {
        this.tint.color.set(
          this.mode > 1
            ? this.evening
              ? '#485377'
              : '#e1f4ff'
            : getComputedStyle(r.domElement.parentElement).backgroundColor,
        )
        this.tint.opacity = this.mode > 1 ? 0.18 : 0.68
        r.clippingPlanes = []
        r.render(this.wash, this.screen)
        r.clippingPlanes = planes
      }
      r.clearDepth()
      r.render(this.scene, this.camera)
    } finally {
      r.clippingPlanes = planes
      r.autoClear = true
    }
  }
  frame(time) {
    const dt = Math.min((time - this.last) / 1000, 0.05)
    this.last = time
    if (this.mode >= 4) this.walk(dt)
    if (this.mode === 4) {
      const step = this.keys.size || this.path.length ? Math.sin(time * 0.011) * 0.39 : 0
      if (this.stride !== step) {
        this.avatar.userData.step(step)
        this.stride = step
        this.pending = true
      }
    }
    if (this.pending && this.width && this.house) {
      this.render()
      this.pending = false
    }
    requestAnimationFrame((t) => this.frame(t))
  }
  walk(dt) {
    const key = (a, b) => Number(this.keys.has(a) || this.keys.has(b))
    const x = key('d', 'arrowright') - key('a', 'arrowleft'),
      z = key('s', 'arrowdown') - key('w', 'arrowup')
    const v = new V(x, 0, z).applyAxisAngle(new V(0, 1, 0), this.look)
    if (x || z) this.path = []
    else if (this.path.length) v.subVectors(this.path[0], this.person)
    else return
    if (v.length() < 0.015) {
      this.path.shift()
      return
    }
    v.setLength(Math.min(v.length(), dt * 1.77))
    const p = this.person,
      prev = p.clone()
    if (this.allowed(p.x + v.x, p.z)) p.x += v.x
    if (this.allowed(p.x, p.z + v.z)) p.z += v.z
    if (prev.distanceTo(p) < 0.0001) this.path = []
    this.pending = true
  }
  project(e) {
    const b = this.renderer.domElement.getBoundingClientRect()
    this.ray.setFromCamera(
      new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2),
      this.camera,
    )
    return this.ray.ray.intersectPlane(new T.Plane(new V(0, 1, 0), 0), new V())
  }
  hit() {
    const found = this.ray.intersectObjects(
      this.objects.filter((g) => g.visible),
      true,
    )
    for (const f of found) {
      if (f.object.material.transparent) continue
      let g = f.object
      while (g.parent !== this.scene) g = g.parent
      return g.userData.index
    }
    return -1
  }
  bind(c) {
    const drag = this.touches
    const span = () => {
      const [a, b] = drag.values()
      return Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY)
    }
    c.oncontextmenu = (e) => e.preventDefault()
    c.onwheel = (e) => {
      e.preventDefault()
      if (this.mode < 2) this.adjustZoom(Math.exp(-e.deltaY * 0.0015))
    }
    c.onpointerdown = (e) => {
      e.preventDefault()
      c.setPointerCapture(e.pointerId)
      drag.set(e.pointerId, e)
      if (drag.size > 1) {
        this.span = span()
        this.action = null
        return
      }
      const floor = this.project(e),
        hit = !this.outside && this.mode < 2 && !this.events.presenting() ? this.hit() : -1
      const pan = e.shiftKey || e.button === 2 || (this.mode === 1 && hit < 0)
      this.action = {
        hit: pan ? -1 : hit,
        pan,
        floor,
        initial: e,
        moved: false,
        origin: { ...this.layout.items[hit] },
      }
    }
    c.onpointermove = (e) => {
      const prev = drag.get(e.pointerId)
      if (!prev) return
      drag.set(e.pointerId, e)
      if (drag.size > 1) {
        const next = span()
        if (this.mode < 2 && this.span > 0) this.adjustZoom(next / this.span)
        this.span = next
        return
      }
      const a = this.action
      if (!a) return
      if (!a.moved) {
        if (Math.hypot(e.clientX - a.initial.clientX, e.clientY - a.initial.clientY) < 5) return
        a.moved = true
        if (
          this.mode === 0 &&
          a.hit >= 0 &&
          floorCoverings.has(this.layout.items[a.hit].kind) &&
          this.selected !== a.hit
        )
          a.hit = -1
        if (a.hit >= 0) this.events.startEdit()
      }
      const dx = e.clientX - prev.clientX,
        dy = e.clientY - prev.clientY
      if (this.mode >= 2) {
        this.look -= dx * 0.006
        this.tilt = limit(this.tilt - dy * 0.005, -1.31, 1.31)
      } else if (a.pan) {
        if (this.outside) {
          const orbit = this.tower
          const scale =
            orbit.view === 'street'
              ? 0.025 / orbit.zoom
              : (this.camera.top - this.camera.bottom) / this.height
          orbit.target.addScaledVector(
            new V().setFromMatrixColumn(this.camera.matrixWorld, 0),
            -dx * scale,
          )
          orbit.target.addScaledVector(
            new V().setFromMatrixColumn(this.camera.matrixWorld, 1),
            dy * scale,
          )
        } else {
          const pos = this.project(e),
            before = this.project(prev)
          if (pos && before) this.target.add(before.sub(pos))
        }
      } else if (a.hit >= 0) {
        const pos = this.project(e)
        if (!pos || !a.floor) return
        const x = a.origin.x + pos.x - a.floor.x,
          z = a.origin.z + pos.z - a.floor.z
        const [aX, aZ, bX, bZ] = this.roomBounds()
        if (inFloor(x, z) && x >= aX && x <= bX && z >= aZ && z <= bZ) {
          Object.assign(this.layout.items[a.hit], { x, z })
          this.refresh(a.hit)
        }
      } else {
        const orbit = this.orbit
        if (this.outside && orbit.top) {
          this.leaveTopView()
        }
        orbit.yaw -= dx * 0.007
        orbit.pitch = limit(
          orbit.pitch + dy * 0.006,
          this.outside && orbit.view === 'street' ? -0.75 : 0.14,
          1.55,
        )
      }
      this.pending = true
    }
    c.onpointercancel = c.onpointerup = (e) => {
      drag.delete(e.pointerId)
      const a = this.action
      if (!a) return
      this.action = null
      if (!this.outside && this.mode < 2 && !this.events.presenting()) {
        if (a.hit >= 0 && a.moved) this.events.save()
        if (!a.moved || a.hit >= 0) this.events.pick(a.hit)
      } else if (!a.moved && this.mode >= 4) {
        const p = this.project(e)
        if (p)
          this.path = route(this.allowed, [this.person.x, this.person.z], [p.x, p.z]).map(
            ([x, z]) => new V(x, 0, z),
          )
      } else if (!a.moved && this.mode === 3) this.events.silhouette()
    }
    window.addEventListener('blur', () => this.keys.clear())
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()))
  }
  thumbnail(kind) {
    const g = furniture(item(kind, 0, 0), true)
    const bounds = new T.Box3().setFromObject(g, true)
    const c = bounds.getCenter(new V()),
      s = bounds.getSize(new V())
    const scene = new T.Scene(),
      d = Math.max(s.x * 0.9 + s.z * 0.46, s.y * 0.87 + s.z * 0.41 + s.x * 0.25) * 0.59
    const cam = new T.OrthographicCamera(-d, d, d, -d, 0.01, 20)
    cam.position.set(3, 3.6, 6).add(c)
    cam.lookAt(c)
    scene.add(g)
    lighting(scene).sun.castShadow = false
    const target = new T.WebGLRenderTarget(192, 192, { samples: 4 })
    target.texture.colorSpace = T.SRGBColorSpace
    const r = this.renderer
    const planes = r.clippingPlanes
    r.clippingPlanes = []
    r.setRenderTarget(target)
    r.render(scene, cam)
    r.clippingPlanes = planes
    const bytes = new Uint8Array(192 * 192 * 4)
    r.readRenderTargetPixels(target, 0, 0, 192, 192, bytes)
    r.setRenderTarget(null)
    target.dispose()
    release(g)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 192
    canvas
      .getContext('2d')
      .putImageData(new ImageData(new Uint8ClampedArray(bytes.buffer), 192, 192), 0, 0)
    return canvas.toDataURL()
  }
}
