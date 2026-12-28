import test from 'node:test'
import assert from 'node:assert/strict'
import { calculate, demos, encode, decode, valid } from '../src/model.js'
test('demo masses, grades, totals and reproducible intervals', () => {
  demos.forEach((d, i) => {
    const r = calculate(d)
    assert.equal(r.kg, [10440, 19188.75, 9840][i])
    assert.equal(r.grade, 'BDA'[i])
    assert.equal(
      r.total,
      r.parts.reduce((a, b) => a + b),
    )
    assert(r.low < r.total && r.total < r.high)
    assert.deepEqual(r, calculate(d))
  })
})
test('manual feed calculation and freight units', () => {
  const r = calculate(demos[0])
  assert.equal(r.parts[0], (23200 * 0.782) / 10440)
  assert.equal(
    r.parts[5],
    (0.10163 * (410 * 23200 + 68 * 10440)) / 1000 / 10440,
  )
  assert.equal(r.imported, 2.08 + 0.10163 * 1.5)
})
test('no filenames or unknown fields can enter URL', () => {
  const d = { ...demos[1], name: 'Les Œufs du Québec' }
  assert.deepEqual(decode(encode({ ...d, file: 'private.pdf' })), d)
  for (const x of [
    { output: 0 },
    { feed: -1 },
    { region: 67 },
    { name: '' },
    { proof: [1, 2] },
    { mortality: 100 },
  ]) {
    assert(!valid({ ...d, ...x }))
  }
  assert.throws(() => decode('YmFk'))
})
import { simulate } from '../src/scenarios.js'
test('combined scenarios remove overlap and reflect low-emission grids', () => {
  const d = demos[0],
    base = simulate(d, [], 5)
  assert(simulate(d, [0, 1], 5) < simulate(d, [0], 5))
  assert(
    base - simulate(d, [0, 1], 5) <
      base - simulate(d, [0], 5) + (base - simulate(d, [1], 5)),
  )
  assert(simulate(demos[2], [2], 5) > simulate(demos[2], [], 5))
})
test('v2 binds documents and retains compatibility with v1', () => {
  const d = {
    ...demos[0],
    proof: [2, 0, 0, 0, 0],
    hashes: ['Y'.repeat(43), '', '', '', ''],
  }
  assert.deepEqual(decode(encode(d)), d)
  assert.throws(() => decode(encode(d).split('.')[0]))
  assert.throws(() => decode(encode(demos[0]) + '.bad'))
})
