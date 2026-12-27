import { test } from 'bun:test'
import assert from 'node:assert/strict'
import { batch, isReactive, reactive, watch } from '@jetset/core'

test('all types expose .value', () => {
  const count = reactive(1),
    user = reactive({ name: 'A' }),
    users = reactive([1])
  assert.ok(isReactive(count) && isReactive(user) && isReactive(users))
  assert.equal(count.value, 1)
  assert.equal(user.value.name, 'A')
  assert.deepEqual([...users.value], [1])
})
test('primitive changes are tracked and cleanup stops observers', () => {
  const state = reactive(0),
    seen = []
  const stop = watch(() => seen.push(state.value))
  state.value++
  stop()
  state.value++
  assert.deepEqual(seen, [0, 1])
})
test('nested fields and full object replacement are reactive', () => {
  const state = reactive({ name: 'A' }),
    seen = []
  const stop = watch(() => seen.push(state.value.name))
  state.value.name = 'B'
  state.value = { name: 'C' }
  stop()
  assert.deepEqual(seen, ['A', 'B', 'C'])
})
test('watch(source, callback) provides old and new values', () => {
  const count = reactive(3),
    seen = []
  const stop = watch(count, (next, previous) => seen.push([next, previous]))
  count.value = 3
  count.value = 4
  stop()
  assert.deepEqual(seen, [[4, 3]])
})
test('conditional watchers change their dependencies', () => {
  const which = reactive(true),
    a = reactive('A'),
    b = reactive('B'),
    seen = []
  const stop = watch(() => seen.push(which.value ? a.value : b.value))
  which.value = false
  a.value = 'ignored'
  b.value = 'C'
  stop()
  assert.deepEqual(seen, ['A', 'B', 'C'])
})
test('batch deduplicates reactive updates', () => {
  const a = reactive(1),
    b = reactive(2),
    seen = []
  const stop = watch(() => seen.push(a.value + b.value))
  batch(() => {
    a.value = 3
    b.value = 4
  })
  stop()
  assert.deepEqual(seen, [3, 7])
})
test('array mutators update dependents once per operation', () => {
  const items = reactive([{ id: 1 }]),
    seen = []
  const stop = watch(() => seen.push(items.value.map((item) => item.id).join(',')))
  items.value.push({ id: 2 })
  items.value.splice(0, 1)
  stop()
  assert.deepEqual(seen, ['1', '1,2', '2'])
})
