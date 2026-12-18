import { test } from 'node:test'
import assert from 'node:assert/strict'
import { estimate, pricing, riskCases, listings, compareRows, packageStats } from '../src/rent.js'
import { seed, mergeArchive, dateLabel } from '../src/research.js'

test('Monthly, annual and incremental income use occupancy and twelve months of ongoing costs', () => {
  const r = estimate(
    { rent: 3000, condo: 450, tax: 80, maintenance: 100, management: 7, vacancy: 1, value: 520000 },
    2800,
  )
  assert.equal(r.gross, 33000)
  assert.equal(r.monthlyGross, 2750)
  assert.ok(Math.abs(r.net - 23130) < 1e-8)
  assert.ok(Math.abs(r.monthlyNet - 1927.5) < 1e-8)
  assert.equal(r.extra, -600)
  assert.equal(r.breakEven, 0.8)
  assert.equal(r.grossYield, (33000 * 100) / 520000)
  assert.equal(r.netYield.toFixed(2), '4.45')
  assert.deepEqual(
    riskCases.map(([rent, vacancy]) => estimate({ rent, vacancy }, 2800).gross),
    [33600, 33000, 32000],
  )
})
test('A vacant year still costs money and missing valuations do not invent yields', () => {
  const r = estimate({ rent: 2000, condo: 300, management: 5, vacancy: 12 }, 2100)
  assert.equal(r.net, -3600)
  assert.equal(r.netYield, null)
  assert.equal(r.grossYield, null)
  assert.equal(r.breakEven, null)
  for (const invalid of [{ rent: -1 }, { vacancy: 13 }, { management: 102 }, { condo: NaN }]) {
    assert.throws(() => estimate({ rent: 1000, ...invalid }, 900), RangeError)
  }
})
test('Planning scenarios use the supplied contract separately from public examples', () => {
  const plan = { current: 2000, adjustment: 2122.5, conservative: 2400, target: 2700, ask: 3100 }
  const options = pricing(plan)
  assert.equal(options.length, 7)
  assert.equal(estimate({ rent: options[1] }, plan.current).gross, 25470)
  assert.equal(estimate({ rent: options[4] }, plan.current).change, 35)
  assert.ok(!pricing().includes(plan.adjustment))
})
test('Known packages add fees only once and identifying links stay out', () => {
  const rows = listings()
  assert.deepEqual(packageStats(rows), { count: 5, median: 2800 })
  assert.equal(rows.find((r) => r.fee).total, 3150)
  assert.deepEqual(packageStats(rows.slice(0, 2)), { count: 2, median: 2100 })
  assert.ok(compareRows(rows, '', 'close', 'area', true).every((r) => !r.url))
  assert.equal(compareRows(rows, 'manaira', 'known', 'total', false)[0].total, 2900)
  assert.equal(compareRows(rows, '', 'similar', 'perMeter', false)[0].perMeter, 40)
})
test('Snapshots preserve gaps, sort chronologically and accept an identical reimport', () => {
  const base = { version: 1, months: [seed.months.at(-1)] }
  const archive = mergeArchive(base, seed)
  assert.deepEqual(archive, seed)
  assert.deepEqual(mergeArchive(seed, JSON.parse(JSON.stringify(archive))), seed)
  assert.equal(archive.months[1].district, null)
  assert.equal(archive.months[2].district, null)
  assert.equal(base.months.length, 1)
  assert.equal(dateLabel('2025-06'), '06/2025')
})
test('Reject invalid, conflicting or non-market imports without modifying the archive', () => {
  const original = JSON.stringify(seed)
  for (const change of [
    { city: 99 },
    { reviewed: '2025-02-31' },
    { reviewed: '2099-01-01' },
    { period: ['2025-06'] },
    { district: -2 },
    { report: 'javascript:void(0)' },
    { growth: { '<b>': 1 } },
    { current: 4000 },
  ]) {
    assert.throws(() => mergeArchive(seed, { version: 1, months: [{ ...seed.months[0], ...change }] }))
  }
  assert.throws(() => mergeArchive(seed, { ...seed, contract: {} }))
  assert.equal(JSON.stringify(seed), original)
})
