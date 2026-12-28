import { expect, test } from 'bun:test'
import { type MappedEntry, reactive, watch } from '../src/reactivity.js'

test('projects only new items, preserves identity on reorder and releases removed entries', () => {
  const users = reactive([
    {
      name: 'Ada',
    },
    {
      name: 'Bob',
    },
  ])
  const bob = users.value[1]
  if (!bob) throw new Error('Missing user')
  let created = 0
  const projection = users.map((user) => {
    created++
    return user.name
  })
  let entries: readonly MappedEntry<unknown>[] = []
  let updates = 0
  const stop = projection.subscribe((next) => {
    entries = next
    updates++
  })
  const original = entries[1]
  bob.name = 'Robert'
  expect(updates).toBe(1)
  users.value.reverse()
  expect(entries[0] === original).toBe(true)
  expect(created).toBe(2)
  users.value.push({
    name: 'Cam',
  })
  expect(created).toBe(3)
  users.value.shift()
  expect(entries.some((entry) => entry === original)).toBe(false)
  users.value.push(bob)
  expect(created).toBe(4)
  expect(entries[2] === original).toBe(false)
  stop()
  const previous = updates
  users.value.reverse()
  expect(updates).toBe(previous)
})

test('supports repeated references, primitive values and independent subscriptions', () => {
  const item = {}
  const values = reactive([
    item,
    item,
  ])
  let created = 0
  const projection = values.map(() => ++created)
  let first: number[] = []
  let second: number[] = []
  const a = projection.subscribe((entries) => {
    first = entries.map((entry) => entry.content)
  })
  const b = projection.subscribe((entries) => {
    second = entries.map((entry) => entry.content)
  })
  expect(first).toEqual([
    1,
    2,
  ])
  expect(second).toEqual([
    3,
    4,
  ])
  values.value.pop()
  expect(first).toEqual([
    1,
  ])
  expect(second).toEqual([
    3,
  ])
  a()
  b()

  const numbers = reactive([
    1,
    2,
    1,
  ])
  let result: number[] = []
  const stop = numbers
    .map((n) => n * 2)
    .subscribe((entries) => {
      result = entries.map((entry) => entry.content)
    })
  numbers.value.sort()
  expect(result).toEqual([
    2,
    2,
    4,
  ])
  stop()
})

test('tracks whole-array replacement and rejects recreation for retained references', () => {
  const one = {
    id: 1,
  }
  const two = {
    id: 2,
  }
  const values = reactive([
    one,
    two,
  ])
  let created = 0
  let entries: readonly MappedEntry<number>[] = []
  const stop = values
    .map(() => ++created)
    .subscribe((next) => {
      entries = next
    })
  const second = entries[1]
  if (!second) throw new Error('Missing mapped entry')
  values.value = [
    two,
    {
      id: 1,
    },
  ]
  expect(entries[0]).toBe(second)
  expect(entries[1]?.content).toBe(3)
  expect(created).toBe(3)
  stop()
})

test('reserves duplicate occurrences at the same index before moving remaining occurrences', () => {
  const item = {}
  const other = {}
  const values = reactive([
    item,
    item,
  ])
  let created = 0
  let result: number[] = []
  const stop = values
    .map(() => ++created)
    .subscribe((entries) => {
      result = entries.map((entry) => entry.content)
    })
  values.value = [
    other,
    item,
    item,
  ]
  expect(result).toEqual([
    3,
    2,
    1,
  ])
  values.value = [
    item,
    item,
  ]
  expect(result).toEqual([
    1,
    2,
  ])
  expect(created).toBe(3)
  stop()
})

test('updates reactive indices without rerunning the factory, including sparse indices', () => {
  const values = reactive<string[]>([])
  values.value[2] = 'A'
  values.value[4] = 'B'
  const positions: number[] = []
  const stops: (() => void)[] = []
  let created = 0
  let indices: number[] = []
  const stop = values
    .map((value, index) => {
      created++
      if (value === 'A') stops.push(watch(() => positions.push(index.value)))
      return index
    })
    .subscribe((entries) => {
      indices = entries.map((entry) => entry.content.value)
    })
  expect(indices).toEqual([
    2,
    4,
  ])
  values.value = [
    'B',
    'A',
  ]
  expect(indices).toEqual([
    0,
    1,
  ])
  expect(positions).toEqual([
    2,
    1,
  ])
  expect(created).toBe(2)
  stop()
  for (const dispose of stops) dispose()
})

test('distinct signed zeros do not share factory results', () => {
  const values = reactive([
    0,
    -0,
  ])
  let result: number[] = []
  const stop = values
    .map((value) => 1 / value)
    .subscribe((entries) => {
      result = entries.map((entry) => entry.content)
    })
  values.value.reverse()
  expect(result).toEqual([
    -Infinity,
    Infinity,
  ])
  stop()
})
