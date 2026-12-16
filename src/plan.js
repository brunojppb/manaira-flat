import survey from './survey.json' with { type: 'json' }
export { survey }

// Coordinates are in metres, X east, Z south. Each room has a camera spot
// [x,z,yaw], plus bounds used by the overview and the room selector.
export const rooms = [
  ['Whole flat', [-7.1, -3.63, 2.96, 5.33], [-4.16, 1.94, 0]],
  ['Living & dining', [-6.01, -0.8, -2.96, 4.05], [-4.21, 1.73, 0]],
  ['Kitchen', [-5.2, -2.7, -1.33, -0.8], [-2.03, -1.39, 1.47]],
  ['Laundry', [-6.97, -3.22, -5.17, -1.68], [-5.47, -2.14, 1.1]],
  ['Hall', [-2.96, -0.8, -0.85, 1.73], [-2.75, 1.15, -1.57]],
  ['Bathroom', [-1.33, -3.51, -0.07, -0.8], [-0.53, -1.12, 0.08]],
  ['Suite', [-0.07, -3.51, 2.83, -0.15], [0.5, -0.54, -0.52]],
  ['En suite', [0.87, -0.15, 2.83, 1.73], [1.19, 1.24, -2.15]],
  ['Bedroom 2', [-2.96, 1.73, 0.03, 5.32], [-0.33, 2.49, 2.53]],
  ['Bedroom 3', [0.03, 1.73, 2.83, 4.88], [0.49, 2.12, -2.65]],
  ['Balcony', [-6.01, 4.05, -3.03, 5.25], [-4.79, 4.56, 0]],
].map(([name, bounds, spot], i) => ({ name, bounds, spot, i }))
export const center = ([a, b, c, d]) => [(a + c) / 2, (b + d) / 2]

export function wallsFor(open) {
  const walls = survey.walls.map((w) => {
    const openings = w.openings.map((o) =>
      open && w.id === 191 && o.kind === 'opening'
        ? { ...o, center: -3.36, width: 3.64, height: 2.21 }
        : o,
    )
    return { ...w, t: w.edge ? 0.25 : 0.12, openings: openings.sort((a, b) => a.center - b.center) }
  })
  // The export stops at the exterior step. Both walkthroughs show a
  // partition separating the shared bathroom from the refrigerator.
  walls.push({
    id: 'bathPartition',
    vertical: true,
    k: -1.33,
    a: -2.696,
    b: -0.797,
    edge: false,
    t: 0.12,
    openings: [],
  })
  return walls
}
export function segments(w) {
  let start = w.a
  const spans = []
  for (const o of w.openings) {
    const left = o.center - o.width / 2,
      right = o.center + o.width / 2
    if (left > start) spans.push([start, left])
    spans.push([left, right, o])
    start = right
  }
  if (start < w.b) spans.push([start, w.b])
  return spans
}
export const catalog = {
  sofa: ['Linen sofa', 2.12, 0.9, 'Seating', '#a0a270'],
  chair: ['Cane chair', 0.44, 0.49, 'Seating', '#d29a60'],
  bench: ['Banquette', 2.03, 0.55, 'Seating', '#f1d8b5'],
  armchair: ['Lounge chair', 0.82, 0.79, 'Seating', '#b56243'],
  table: ['Dining table', 1.44, 0.78, 'Tables', '#ce9357'],
  round: ['Round table', 1.04, 1.04, 'Tables', '#d8b183'],
  coffee: ['Coffee table', 1.04, 0.54, 'Tables', '#99623b'],
  side: ['Side table', 0.44, 0.44, 'Tables', '#a6643c'],
  desk: ['Writing desk', 1.25, 0.54, 'Tables', '#cd9359'],
  tv: ['Media console', 1.79, 0.34, 'Storage', '#c48349'],
  dresser: ['Sideboard', 1.4, 0.43, 'Storage', '#efe2c8'],
  wardrobe: ['Wardrobe', 1.54, 0.56, 'Storage', '#f5e7d3'],
  pantry: ['Cane pantry', 0.57, 0.45, 'Storage', '#d5a166'],
  shelf: ['Bookcase', 0.82, 0.34, 'Storage', '#bd895a'],
  bed: ['Double bed', 1.53, 2.04, 'Bedroom', '#a2ad94'],
  rug: ['Woven rug', 2.15, 1.64, 'Decor', '#cd9b76'],
  plant: ['Areca palm', 0.5, 0.5, 'Decor', '#c36e4d'],
  lamp: ['Floor lamp', 0.42, 0.42, 'Decor', '#f2d6a0'],
  print: ['Coastal print', 0.92, 0.05, 'Decor', '#aa5431'],
  workstation: ['Oak workstation', 1.28, 0.6, 'Office', '#dca86e'],
  swivel: ['Mesh task chair', 0.6, 0.6, 'Office', '#ede4d6'],
  vineShelf: ['Trailing plant shelf', 0.83, 0.21, 'Office', '#e2ad70'],
  builtIn: ['Sage cabinetry', 1.5, 0.52, 'Storage', '#b8c39e'],
  wallTV: ['Wall TV', 1.14, 0.075, 'Decor', '#242126'],
  studioMirror: ['Brass mirror', 0.65, 0.045, 'Gym', '#be8c45'],
  spinBike: ['Spin bike', 1.02, 0.53, 'Gym', '#f7f0e6'],
  trainingMat: ['Exercise mat', 0.74, 1.84, 'Gym', '#9a9b69'],
  weights: ['Weight rack', 1.02, 0.33, 'Gym', '#dba569'],
  dumbbells: ['Hex dumbbells', 0.35, 0.31, 'Gym', '#424147'],
  kettlebell: ['Kettlebell', 0.21, 0.19, 'Gym', '#dc877c'],
  bands: ['Resistance bands', 0.41, 0.09, 'Gym', '#dd8679'],
  pilates: ['Pilates ring', 0.39, 0.085, 'Gym', '#322f32'],
  wristShelf: ['Wrist weights shelf', 0.88, 0.19, 'Gym', '#eb9c9d'],
  coffeeStation: ['Coffee station', 1.18, 0.47, 'Kitchen', '#dca66a'],
  fridge: ['Refrigerator', 0.72, 0.69, 'Kitchen', '#959a98'],
  counter: ['Sink counter', 2.1, 0.6, 'Kitchen', '#ebdaba'],
  range: ['Cooker', 0.59, 0.6, 'Kitchen', '#9faaa8'],
  washer: ['Washer', 0.63, 0.6, 'Kitchen', '#f8f5ea'],
  vanity: ['Vanity', 0.7, 0.45, 'Bathroom', '#c49363'],
  toilet: ['Toilet', 0.42, 0.66, 'Bathroom', '#fcf8ef'],
  shower: ['Shower', 0.82, 1.11, 'Bathroom', '#bccdcc'],
}
export function item(kind, x, z, degrees = 0, color) {
  return { kind, x, z, rotation: (degrees * Math.PI) / 180, color: color || catalog[kind][4], scale: 1 }
}

export const officeRoom = 9
export const mounted = new Set([
  'print',
  'bands',
  'pilates',
  'wristShelf',
  'studioMirror',
  'vineShelf',
  'wallTV',
])
export const floorCoverings = new Set(['rug', 'trainingMat'])
export const studioViews = [
  ['Entry', 0.55, 1.98, -2.795, -0.27],
  ['Desk', 0.38, 3.2, -1.49, -0.28],
  ['TV wall', 1.8, 3.2, 1.55, -0.29],
  ['Door', 1.23, 4.13, -0.12, -0.29],
]

function originalBedroom(clay) {
  return [
    { ...item('bed', 1.8, 2.57, -90, clay ? '#96966b' : '#ce9582'), scale: 0.88 },
    { ...item('wardrobe', 0.35, 4.12, 90), scale: 0.79 },
    item('print', 2.66, 2.77, -90),
    item('plant', 0.97, 4.44),
  ]
}
export function officeItems() {
  return [
    item('workstation', 2.39, 2.46, -90),
    item('swivel', 1.8, 2.48, -90),
    item('vineShelf', 2.21, 1.9),
    item('spinBike', 2.27, 3.66, -81),
    item('builtIn', 1.92, 4.48, 180),
    item('weights', 0.63, 4.55, 180),
    item('trainingMat', 1.04, 3.15),
    item('studioMirror', 0.121, 4.01, 90),
    item('wallTV', 0.136, 3.07, 90),
    item('bands', 0.147, 3.27, 90),
    item('pilates', 0.15, 2.85, 90),
    item('wristShelf', 0.197, 3.06, 90),
  ]
}
function inBedroom({ x, z }) {
  const [a, b, c, d] = rooms[officeRoom].bounds
  return x >= a && x <= c && z >= b && z <= d
}
export function withOffice(layout) {
  return {
    ...layout,
    studio: true,
    items: [...layout.items.filter((o) => !inBedroom(o)), ...officeItems()],
  }
}
// Keep the original group as a baseline for saved Light boho layouts.
function diningItems(clay) {
  return [
    item('bench', -4.15, -0.39, 0, clay ? '#b18a5d' : null),
    item('table', -4.15, 0.265),
    item('chair', -4.59, 0.84),
    item('chair', -3.71, 0.84),
    item('pantry', -5.59, -0.49),
    { ...item('plant', -2.89, -0.48), scale: 0.64 },
  ]
}
function kitchenItems() {
  return [item('counter', -3.59, -2.26), item('range', -5.03, -2.26), item('fridge', -2.16, -2.21)]
}

function inNook({ x, z }) {
  return x > -5.89 && x < -1.93 && z >= -2.57 && z <= 1.1
}

export const nookViews = [
  ['Table', -3.92, 2.14, 0, -0.227],
  ['Coffee station', -3.73, 1.47, -0.641, -0.152],
  ['Sink', -3.81, -1.11, -0.12, -0.31],
]
export function withNook(layout) {
  const furniture = [
    item('counter', -3.59, -2.26, 0, '#fff3dc'),
    item('range', -4.95, -2.26, 0, '#f6efdf'),
    item('fridge', -2.16, -2.21, 0, '#fff8ec'),
    item('bench', -4.15, -0.39, 0, '#fff2d9'),
    item('table', -4.15, 0.265, 0, '#e1a96a'),
    item('chair', -4.55, 0.84, 0, '#d79b60'),
    item('chair', -3.75, 0.84, 0, '#d79b60'),
    item('pantry', -5.6, -0.41, 90, '#e2ac6e'),
  ]
  return {
    ...layout,
    nook: true,
    items: [
      ...layout.items.filter((o) => !inNook(o)),
      ...furniture.map((o) => ({ ...o, nook: true })),
      item('coffeeStation', -2.12, -0.11, -90),
    ],
  }
}

// Match the whole group, including finishes and transforms, before replacing it.
// An edit elsewhere in the flat never prevents an untouched room upgrading.
function unchanged(actual, prior) {
  return (
    actual.length === prior.length &&
    prior.every((o, j) => Object.keys(o).every((k) => o[k] === actual[j][k]))
  )
}
export function upgradeRooms(layouts) {
  return layouts.map((l, i) => {
    if (i > 1 || !l.open) return l
    if (!l.studio && unchanged(l.items.filter(inBedroom), originalBedroom(i === 1))) l = withOffice(l)
    if (
      i === 0 &&
      !l.nook &&
      unchanged(l.items.filter(inNook), [...kitchenItems(), ...diningItems(false)])
    )
      l = withNook(l)
    return l
  })
}

function furnished(style) {
  const current = style === 'current',
    clay = style === 'clay'
  const pieces = [
    ...kitchenItems(),
    item('washer', -6.48, -2.73),
    item('plant', -6.52, -2.1),
    item('vanity', -0.38, -1.59, -90),
    item('toilet', -0.85, -2.23, 90),
    item('shower', -0.69, -2.94, 90),
    { ...item('shower', 2.27, 0.47), scale: 0.91 },
    item('vanity', 1.42, 0.16),
    item('toilet', 2.32, 1.32, -90),
    item('bed', 1.38, -2.29, 0, clay ? '#b77f6d' : '#9ba991'),
    item('side', 0.32, -2.92),
    item('side', 2.44, -2.92),
    item('wardrobe', 1.86, -0.51, 180),
    item('print', 1.43, -3.34),
    item('rug', 1.36, -1.95, 0, '#ccad88'),
    { ...item('bed', -1.72, 2.745, 0, '#b4c2c5'), scale: 0.92 },
    { ...item('wardrobe', -2.61, 4.49, 90), scale: 0.9 },
    item('side', -0.65, 2.06),
    item('print', -1.9, 1.83, 0, '#467572'),
    item('desk', -0.85, 4.43, 180),
    item('chair', -0.81, 3.87, 180),
    ...(current ? originalBedroom(false) : officeItems()),
    item('plant', -5.56, 4.69),
    item('armchair', -3.64, 4.68, 220, '#b69d71'),
    item('side', -4.31, 4.87),
    item('print', -1.92, 1.63, 180, '#4a796d'),
    item('tv', clay ? -5.67 : -3.22, 2.5, clay ? 90 : -90),
    item(
      'sofa',
      clay ? -3.53 : -5.42,
      2.36,
      clay ? -90 : 90,
      clay ? '#b45b3f' : current ? '#aa9888' : '#969961',
    ),
    item('rug', -4.41, 2.47, 90, clay ? '#bcb389' : current ? '#a99d8b' : '#d7b083'),
    item('coffee', -4.31, 2.72, 90),
    item('plant', clay ? -5.5 : -3.42, 3.62),
    item('lamp', clay ? -3.34 : -5.59, 3.61),
    item('print', clay ? -3.07 : -5.84, 2.29, clay ? -90 : 90),
  ]
  if (current)
    pieces.push(
      item('round', -4.81, 0.13),
      item('chair', -4.81, 0.85),
      item('chair', -4.08, 0.12, 90),
      item('chair', -5.52, 0.13, -90),
      item('dresser', -3.26, -0.45),
    )
  else pieces.push(...diningItems(clay))
  return pieces
}
export function presets() {
  return [
    ['Light boho', 'Open kitchen & dining', 'boho'],
    ['Terracotta', 'Warm accents · flipped lounge', 'clay'],
    ['Existing flat', 'Original kitchen wall', 'current'],
  ].map(([name, description, style]) => {
    const layout = {
      name,
      description,
      open: style !== 'current',
      studio: style !== 'current',
      items: furnished(style),
    }
    return style === 'boho' ? withNook(layout) : layout
  })
}

export function inFloor(x, z) {
  if (x >= -6.01 && x <= -3.03 && z >= 4 && z <= 5.23) return true
  let inside = false
  const p = survey.floor
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      [c, d] = p[j]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside
  }
  return inside
}

// Project a point into an object's local axes for a rotated footprint test.
export function intersects(x, z, o, r = 0) {
  const [, w, d] = catalog[o.kind],
    c = Math.cos(o.rotation),
    s = Math.sin(o.rotation)
  return (
    Math.abs((x - o.x) * c - (z - o.z) * s) < (w * o.scale) / 2 + r &&
    Math.abs((x - o.x) * s + (z - o.z) * c) < (d * o.scale) / 2 + r
  )
}
export function navigable(layout, camera = false) {
  const obstacles = []
  for (const w of wallsFor(layout.open))
    for (const [a, b, o] of segments(w)) {
      if (o && o.kind !== 'window' && (!w.edge || w.id === 671)) continue
      obstacles.push([w.vertical, w.k, a, b, w.t / 2])
    }
  if (layout.open) obstacles.push([false, -0.79, -5.18, -3.1, 0.11])
  return (x, z, r = 0.13) => {
    if (!inFloor(x, z) || z > 5.12 || (z > 4 && x < -5.89)) return false
    for (const [v, k, a, b, t] of obstacles) {
      const u = v ? z : x
      if (Math.abs((v ? x : z) - k) < t + r && u > a - r && u < b + r) return false
    }
    return !layout.items.some(
      (o) =>
        !(
          camera &&
          [
            'side',
            'coffee',
            'bed',
            'sofa',
            'table',
            'round',
            'bench',
            'armchair',
            'desk',
            'weights',
            'dumbbells',
            'kettlebell',
            'swivel',
          ].includes(o.kind)
        ) &&
        !mounted.has(o.kind) &&
        !floorCoverings.has(o.kind) &&
        !['lamp', 'plant', 'chair', 'shower'].includes(o.kind) &&
        intersects(x, z, o, r * 0.55),
    )
  }
}

// A click can be on the far side of furniture. Search a walkable grid, then
// skip intermediate cells wherever the complete segment is clear.
export function route(free, from, to) {
  function clear([x, z], [a, b]) {
    const n = Math.ceil(Math.hypot(x - a, z - b) / 0.015)
    for (let i = 1; i <= n; i++)
      if (!free(x + ((a - x) * i) / n, z + ((b - z) * i) / n, 0.145)) return false
    return true
  }
  if (!free(...to)) return []
  if (clear(from, to)) return [to]
  const step = 0.085,
    queue = [{ at: from }],
    seen = new Set()
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i],
      [x, z] = node.at
    if (Math.hypot(x - to[0], z - to[1]) < 0.125 && clear(node.at, to)) {
      const path = [to]
      for (let n = node; n.prev; n = n.prev) if (!clear(n.prev.at, path[0])) path.unshift(n.at)
      return path
    }
    for (const [dx, dz] of [
      [0, step],
      [step, 0],
      [0, -step],
      [-step, 0],
    ]) {
      const at = [x + dx, z + dz],
        key = Math.round(at[0] / step) * 256 + Math.round(at[1] / step)
      if (seen.has(key)) continue
      seen.add(key)
      if (free(...at, 0.145)) queue.push({ at, prev: node })
    }
  }
  return []
}
