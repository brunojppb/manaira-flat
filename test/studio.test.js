import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  catalog,
  item,
  navigable,
  officeItems,
  presets,
  rooms,
  route,
  studioViews,
  upgradeRooms,
  withOffice,
} from '../src/plan.js'

test('Both remodels have four reachable office views and a clear exercise mat', () => {
  for (const layout of presets().slice(0, 2)) {
    assert.ok(layout.studio)
    const free = navigable(layout)
    assert.equal(studioViews.length, 4)
    for (const [name, x, z] of studioViews) {
      const path = route(free, rooms[0].spot.slice(0, 2), [x, z])
      assert.deepEqual(path.at(-1), [x, z], name)
    }
    for (const kind of ['trainingMat', 'spinBike', 'weights', 'builtIn', 'workstation', 'swivel']) {
      const { x, z } = layout.items.find((o) => o.kind === kind)
      assert.equal(free(x, z), kind === 'trainingMat', kind)
    }
  }
})

test('Gym catalog supports standalone equipment and a stocked rack', () => {
  for (const kind of [
    'kettlebell',
    'dumbbells',
    'spinBike',
    'trainingMat',
    'weights',
    'bands',
    'pilates',
    'wristShelf',
    'studioMirror',
  ]) {
    assert.equal(catalog[kind][3], 'Gym')
    const o = item(kind, 1, 3)
    assert.equal(
      navigable({ open: true, items: [o] })(1, 3),
      !['kettlebell', 'dumbbells', 'spinBike', 'weights'].includes(kind),
      kind,
    )
  }
})

test('Automatic upgrade replaces only untouched bedrooms in the two old remodels', () => {
  const existing = presets()[2]
  assert.ok(!existing.studio)
  const legacy = { ...structuredClone(existing), open: true }
  delete legacy.studio
  const sofa = legacy.items.find((o) => o.kind === 'sofa')
  sofa.color = '#834062'
  const clay = structuredClone(legacy)
  clay.items.find((o) => o.kind === 'bed' && o.x === 1.8).color = '#96966b'
  const savedCopy = structuredClone(legacy)
  const result = upgradeRooms([legacy, clay, existing, savedCopy])
  for (const l of result.slice(0, 2)) {
    assert.ok(l.studio)
    assert.deepEqual(
      l.items.find((o) => o.kind === 'sofa'),
      sofa,
    )
    assert.ok(officeItems().every((o) => l.items.some((i) => i.kind === o.kind)))
  }
  assert.equal(result[2], existing)
  assert.equal(result[3], savedCopy)
  assert.deepEqual(upgradeRooms(result), result)
  legacy.items.push(item('plant', 1, 3))
  assert.equal(upgradeRooms([legacy])[0], legacy)
  const copy = withOffice(structuredClone(legacy))
  assert.ok(copy.studio)
  assert.ok(!legacy.studio)
  assert.equal(legacy.items.at(-1).kind, 'plant')
})
