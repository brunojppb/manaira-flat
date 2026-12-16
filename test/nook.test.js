import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  catalog,
  item,
  navigable,
  nookViews,
  presets,
  rooms,
  route,
  upgradeRooms,
  withNook,
} from '../src/plan.js'

test('Only Light boho ships the bright kitchen and all three views are reachable', () => {
  const [boho, clay, existing] = presets()
  assert.equal(catalog.coffeeStation[3], 'Kitchen')
  assert.ok(boho.nook)
  for (const layout of [clay, existing]) {
    assert.ok(!layout.nook)
    assert.ok(!layout.items.some((o) => o.nook || o.kind === 'coffeeStation'))
  }
  const free = navigable(boho)
  const cabinet = boho.items.find((o) => o.kind === 'coffeeStation')
  assert.ok(!free(cabinet.x, cabinet.z))
  // Follow the aisle between the end of the stone ledge and the coffee cabinet.
  for (let z = -1.25; z < 1.2; z += 0.025) assert.ok(free(-2.76, z, 0.24))
  let start = rooms[0].spot.slice(0, 2)
  for (const [name, x, z] of nookViews) {
    assert.deepEqual(route(free, start, [x, z]).at(-1), [x, z], name)
    start = [x, z]
  }
})

test('A previous Light boho kitchen upgrades independently of other edits, once', () => {
  // Terracotta used the same appliances and seating with different upholstery.
  const old = presets()[1]
  old.name = 'Light boho'
  old.items.find((o) => o.kind === 'bench').color = '#f1d8b5'
  const bike = old.items.find((o) => o.kind === 'spinBike')
  bike.color = '#424147'
  const saved = structuredClone(old)
  const updated = upgradeRooms([old, old, presets()[2], saved])
  assert.ok(updated[0].nook)
  assert.deepEqual(
    updated[0].items.find((o) => o.kind === 'spinBike'),
    bike,
  )
  assert.equal(updated[1], old)
  assert.equal(updated[3], saved)
  assert.deepEqual(upgradeRooms(updated), updated)
  const moved = structuredClone(old)
  moved.items.find((o) => o.kind === 'chair' && o.z === 0.84).x += 0.02
  assert.equal(upgradeRooms([moved])[0], moved)
  old.items.push(item('lamp', -2.3, 0.35))
  assert.equal(upgradeRooms([old])[0], old)
  const copy = withNook(structuredClone(old))
  assert.equal(copy.items.filter((o) => o.kind === 'coffeeStation').length, 1)
  assert.ok(!old.nook)
  assert.equal(old.items.at(-1).kind, 'lamp')
})
