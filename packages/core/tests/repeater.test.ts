import { expect, test } from 'bun:test'
import { type Repeated, Repeater, reactive } from '../src/index.js'

test('projects only new items, preserves identity on reorder and releases removed entries', () => {
  const users = reactive([
    {
      name: 'Ada',
    },
    {
      name: 'Bob',
    },
  ])
  const bob = users[1]
  if (!bob) throw new Error('Missing user')
  let created = 0
  const repeater = new Repeater(users, (user) => {
    created++
    return user.name
  })
  let entries: readonly Repeated<unknown>[] = []
  let updates = 0
  const stop = repeater.subscribe((next) => {
    entries = next
    updates++
  })
  const original = entries[1]
  bob.name = 'Robert'
  expect(updates).toBe(1)
  users.reverse()
  expect(entries[0] === original).toBe(true)
  expect(created).toBe(2)
  users.push({
    name: 'Cam',
  })
  expect(created).toBe(3)
  users.shift()
  expect(entries.some((entry) => entry === original)).toBe(false)
  users.push(bob)
  expect(created).toBe(4)
  expect(entries[2] === original).toBe(false)
  stop()
  const previous = updates
  users.reverse()
  expect(updates).toBe(previous)
})

test('supports repeated references, primitive values and independent subscriptions', () => {
  const item = {}
  const values = reactive([
    item,
    item,
  ])
  let created = 0
  const repeater = new Repeater(values, () => ++created)
  let first: number[] = []
  let second: number[] = []
  const a = repeater.subscribe((entries) => {
    first = entries.map((entry) => entry.content)
  })
  const b = repeater.subscribe((entries) => {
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
  values.pop()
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
  const stop = new Repeater(numbers, (n) => n * 2).subscribe((entries) => {
    result = entries.map((entry) => entry.content)
  })
  numbers.sort()
  expect(result).toEqual([
    2,
    2,
    4,
  ])
  stop()
})

test('tracks a derived collection and whole-array replacement', () => {
  const values = reactive([
    1,
    2,
  ])
  const enabled = reactive(true)
  let created = 0
  let result: number[] = []
  const stop = new Repeater(
    () => (enabled.value ? values.filter((n) => n > 1) : []),
    (n) => {
      created++
      return n
    },
  ).subscribe((entries) => {
    result = entries.map((entry) => entry.content)
  })
  values.value = [
    2,
    3,
  ]
  expect(result).toEqual([
    2,
    3,
  ])
  expect(created).toBe(2)
  enabled.value = false
  expect(result).toEqual([])
  stop()
})
