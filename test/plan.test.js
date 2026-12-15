import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rooms, presets, navigable, survey, wallsFor } from '../src/plan.js'

test('IFC geometry and original openings', () => {
  assert.equal(survey.walls.length, 24)
  assert.equal(survey.area, 75.34)
  const openings = wallsFor(false).flatMap((w) => w.openings)
  for (const [kind, count] of [
    ['door', 8],
    ['window', 7],
    ['opening', 1],
  ]) {
    assert.equal(openings.filter((o) => o.kind === kind).length, count)
  }
  assert.equal(
    wallsFor(true)
      .flatMap((w) => w.openings)
      .find((o) => o.kind === 'opening').width,
    3.64,
  )
  assert.equal(openings.find((o) => o.kind === 'opening').width, 0.9699)
})

for (const layout of presets()) {
  test(layout.name + ' — all room viewpoints are reachable on foot', () => {
    const free = navigable(layout),
      cell = 0.05
    const grid = ([x, z]) => [Math.round(x / cell), Math.round(z / cell)]
    const queue = [grid(rooms[0].spot)],
      seen = new Set()
    for (const [x, z] of queue) {
      if (seen.has(x + ',' + z) || !free(x * cell, z * cell)) continue
      seen.add(x + ',' + z)
      queue.push([x + 1, z], [x - 1, z], [x, z - 1], [x, z + 1])
    }
    assert.deepEqual(
      rooms.filter((r) => !seen.has(grid(r.spot).join(','))).map((r) => r.name),
      [],
    )
    assert.ok(!free(-6.01, 0.504))
    assert.ok(!free(-4, -0.797))
    assert.ok(free(-2, -0.797))
  })
}

import { route } from '../src/plan.js'
test('tap to walk can turn corners and never routes through the kitchen wall', () => {
  for (const l of presets()) {
    const free = navigable(l)
    const start = rooms[0].spot.slice(0, 2)
    for (const r of rooms.slice(1)) {
      const end = r.spot.slice(0, 2),
        path = route(free, start, end)
      assert.deepEqual(path.at(-1), end, l.name + ' → ' + r.name)
      let [x, z] = start
      for (const [a, b] of path) {
        for (let i = 1; i <= 50; i++) assert.ok(free(x + ((a - x) * i) / 50, z + ((b - z) * i) / 50))
        x = a
        z = b
      }
    }
  }
})
