import test from 'node:test'
import assert from 'node:assert/strict'
import { compareOrders } from '../work/xpense/retry-lab.mjs'

for (const [mode, secondKey, second, count] of [
  ['reuse', 'K1', 'ORD-01', 1],
  ['rotate', 'K2', 'ORD-02', 2],
  ['ignore', 'K1', 'ORD-02', 2],
]) {
  test('lost response / ' + mode, () => {
    assert.deepEqual(compareOrders(mode), {first:'ORD-01', secondKey, second, count})
  })
}
test('no shared order state or implicit default', () => {
  compareOrders('ignore')
  assert.equal(compareOrders('reuse').count, 1)
  assert.throws(() => compareOrders('other'), /Unknown scenario/)
})
