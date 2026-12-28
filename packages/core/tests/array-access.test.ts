import { expect, test } from 'bun:test'
import { isReactive, isWritableReactive, reactive, watch } from '../src/reactivity.js'

test('reactive arrays expose mapping and value, not native array methods or indices', () => {
  const values = reactive([
    1,
    2,
  ])
  expect(isReactive(values)).toBe(true)
  expect(Array.isArray(values)).toBe(false)
  expect('filter' in values).toBe(false)
  expect('push' in values).toBe(false)
  expect('length' in values).toBe(false)
  expect('0' in values).toBe(false)
  expect(Array.isArray(values.value)).toBe(true)
  expect(values.value.filter((value) => value > 1)).toEqual([
    2,
  ])
  expect(values.value.map((value) => value * 2)).toEqual([
    2,
    4,
  ])
})

test('native array writes and whole-array replacement share one tracked source', () => {
  const values = reactive<number[]>([])
  const seen: string[] = []
  const stop = watch(() => seen.push(values.value.join(',')))
  values.value.push(3, 1)
  values.value.sort((a, b) => a - b)
  values.value[1] = 4
  values.value.splice(0, 1)
  values.value = [
    5,
    6,
  ]
  values.value.length = 1
  expect(Object.keys(values.value)).toEqual([
    '0',
  ])
  expect(seen).toEqual([
    '',
    '3,1',
    '1,3',
    '1,4',
    '4',
    '5,6',
    '5',
  ])
  stop()
})

test('mapped rows expose stable writable bindings across reordering and subscriptions', () => {
  interface User {
    name: string
  }
  const ada = {
    name: 'Ada',
  }
  const users = reactive<User[]>([
    ada,
    {
      name: 'Bob',
    },
  ])
  const bindings = users.map((user) => user.name)
  const seen: string[] = []
  const stop = bindings.subscribe((entries) => {
    const field = entries[0]?.content
    if (isReactive(field)) seen.push(String(field.value))
  })
  let first: unknown
  const stopFirst = bindings.subscribe((entries) => {
    first = entries.find(
      (entry) => isReactive(entry.content) && entry.content.value === 'Ada',
    )?.content
  })
  const original = first
  if (!isWritableReactive(original)) throw new Error('Expected mapped field binding')
  users.value.reverse()
  expect(first).toBe(original)
  users.value = [
    ada,
    ada,
  ]
  expect(first).toBe(original)
  original.value = 'Ann'
  expect(users.value[0]?.name).toBe('Ann')
  expect(users.value[1]?.name).toBe('Ann')
  expect(seen).toEqual([
    'Ada',
    'Bob',
    'Ada',
  ])
  stop()
  stopFirst()
})

test('keeps sparse indices and read-only arrays observable', () => {
  const values = reactive<number[]>([])
  values.value[2] = 4
  expect(0 in values.value).toBe(false)
  expect(values.value.map((value) => value * 2)[2]).toBe(8)
  delete values.value[2]
  expect(2 in values.value).toBe(false)
  const frozen = reactive(
    Object.freeze([
      1,
      2,
    ]),
  )
  expect(Object.keys(frozen.value)).toEqual([
    '0',
    '1',
  ])
  let result: number[] = []
  const stop = frozen
    .map((n) => n * 2)
    .subscribe((entries) => {
      result = entries.map((entry) => entry.content)
    })
  expect(result).toEqual([
    2,
    4,
  ])
  stop()
})
