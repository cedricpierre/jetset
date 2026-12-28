import { expect, test } from 'bun:test'
import { reactive, watch, when } from '../src/reactivity.js'

test('evaluates only the selected branch and remains independent of rendering', () => {
  const active = reactive(false)
  const left = reactive('left')
  const right = reactive('right')
  let leftCalls = 0
  let rightCalls = 0
  const result = when(
    active,
    () => {
      leftCalls++
      return left.value
    },
    () => {
      rightCalls++
      return right.value
    },
  )
  expect(leftCalls).toBe(0)
  expect(rightCalls).toBe(0)
  const seen: string[] = []
  const stop = watch(() => {
    const value = result()
    if (value !== undefined) seen.push(value)
  })
  left.value = 'new left'
  expect(leftCalls).toBe(0)
  expect(rightCalls).toBe(1)
  active.value = true
  right.value = 'new right'
  expect(leftCalls).toBe(1)
  expect(rightCalls).toBe(1)
  left.value = 'updated left'
  active.value = false
  expect(seen).toEqual([
    'right',
    'new left',
    'updated left',
    'new right',
  ])
  stop()
  active.value = true
  expect(leftCalls).toBe(2)
})

test('accepts static booleans, a reactive condition and an optional fallback', () => {
  const count = reactive(0)
  const result = when(() => count.value > 0, 'yes')
  expect(when(true, 'yes')()).toBe('yes')
  expect(when(false, 'yes', 42)()).toBe(42)
  expect(result()).toBeUndefined()
  count.value++
  expect(result()).toBe('yes')
})
