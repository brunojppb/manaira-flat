import { test } from 'node:test'
import assert from 'node:assert/strict'
import { survey } from '../src/plan.js'
import { bays, coreX, elevation, ground, home, layers, levels, lot, midZ, rise } from '../src/site.js'

test('The measured flat sits on level four above an open parking level', () => {
  assert.equal(home, 4)
  assert.equal(elevation(home), 0)
  assert.equal(levels.length, 9)
  assert.ok(elevation(1) - ground > 3)
  assert.ok(rise > survey.height)
  for (const n of levels.slice(1)) {
    assert.ok(Math.abs(elevation(n) - elevation(n - 1) - rise) < 1e-6)
  }
  const entry = survey.walls.find((w) => w.id === 260)
  assert.ok(entry.k > coreX && entry.k - coreX < 2)
})

test('Floor cuts hide the roof and higher levels and only use the editable flat at four', () => {
  assert.deepEqual(layers(null), { roof: true, closed: levels, cut: false, flat: false, garage: false })
  assert.deepEqual(layers(0), { roof: false, closed: [], cut: false, flat: false, garage: true })
  for (const n of levels) {
    assert.deepEqual(layers(n), {
      roof: false,
      closed: levels.slice(0, n - 1),
      cut: true,
      flat: n === 4,
      garage: false,
    })
  }
})

test('18 distinct parking bays fit inside the plot and leave the centre hall clear', () => {
  assert.equal(bays.length, levels.length * 2)
  assert.equal(bays.filter((b) => b.featured).length, 1)
  const rectangles = bays.map(({ x, z, angle }) => {
    const rear = angle === Math.PI / 2
    const w = rear ? 2.45 : 1.25,
      d = rear ? 1.25 : 2.45
    assert.ok(x - w >= lot.rear && x + w <= lot.front && z - d >= lot.left && z + d <= lot.right)
    assert.ok(Math.abs(x - coreX) - w >= 1.9)
    return { x, z, w, d }
  })
  assert.equal(rectangles.filter((r) => r.x < -20).length, 6)
  for (const [i, a] of rectangles.entries()) {
    for (const b of rectangles.slice(i + 1)) {
      assert.ok(Math.abs(a.x - b.x) >= a.w + b.w - 1e-6 || Math.abs(a.z - b.z) >= a.d + b.d - 1e-6)
    }
  }
  assert.equal(rectangles.filter((r) => r.x > -20 && r.z < midZ).length, 6)
})
