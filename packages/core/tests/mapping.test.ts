import { expect, test } from 'bun:test'
import { type MappedEntry, reactive, watch } from '../src/index.js'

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

test('structural observation covers sparse index writes, deletion, length and source replacement', () => {
  const values = reactive<
    {
      id: number
    }[]
  >([])
  let keys: number[] = []
  let updates = 0
  const stop = values
    .map((value) => value.id, 'id')
    .subscribe((entries) => {
      updates++
      keys = entries.map((entry) => {
        const value = entry.content
        return typeof value === 'number' ? value : value.value
      })
    })
  try {
    expect(updates).toBe(1)
    values.value[4] = {
      id: 4,
    }
    values.value[2] = {
      id: 2,
    }
    expect(keys).toEqual([
      2,
      4,
    ])
    values.value[2] = {
      id: 3,
    }
    expect(keys).toEqual([
      3,
      4,
    ])
    delete values.value[4]
    expect(keys).toEqual([
      3,
    ])
    values.value.length = 1
    expect(keys).toEqual([])
    values.value.push(
      {
        id: 1,
      },
      {
        id: 2,
      },
    )
    expect(keys).toEqual([
      1,
      2,
    ])
    const old = values.value
    values.value = [
      {
        id: 9,
      },
    ]
    expect(keys).toEqual([
      9,
    ])
    const before = updates
    old.push({
      id: 6,
    })
    expect(updates).toBe(before)
    Reflect.set(values.value, 'metadata', 'ignored')
    expect(updates).toBe(before)
  } finally {
    stop()
  }
})

test('mapping enumeration maintains reactive array accessor reads and frozen values', () => {
  const value = reactive(1)
  const source = [
    0,
    2,
  ]
  Object.defineProperty(source, '0', {
    configurable: true,
    enumerable: true,
    get() {
      return value.value
    },
  })
  const values = reactive(source)
  let rendered: number[] = []
  const stop = values
    .map((number) => number)
    .subscribe((entries) => {
      rendered = entries.map((entry) => entry.content)
    })
  try {
    expect(rendered).toEqual([
      1,
      2,
    ])
    value.value = 3
    expect(rendered).toEqual([
      3,
      2,
    ])
    delete values.value[0]
    expect(rendered).toEqual([
      2,
    ])
  } finally {
    stop()
  }
  const frozen = Object.freeze([
    {
      name: 'fixed',
    },
  ])
  const items = reactive(frozen)
  const stopFrozen = items
    .map((item) => item)
    .subscribe((entries) => {
      const original = frozen[0]
      if (!original) throw new Error('Missing frozen item')
      expect(entries[0]?.content).toBe(original)
    })
  stopFrozen()
})

test('mapping falls back to a replaced array forEach implementation and restores native enumeration', () => {
  const values = reactive([
    1,
    2,
    3,
  ])
  let rendered: number[] = []
  const stop = values
    .map((number) => number)
    .subscribe((entries) => {
      rendered = entries.map((entry) => entry.content)
    })
  try {
    values.value.forEach = function (callback, thisArg) {
      const first = this[0]
      if (first !== undefined)
        Reflect.apply(callback, thisArg, [
          first,
          0,
          this,
        ])
    }
    expect(rendered).toEqual([
      1,
    ])
    values.value[0] = 4
    expect(rendered).toEqual([
      4,
    ])
    values.value.forEach = Array.prototype.forEach
    expect(rendered).toEqual([
      4,
      2,
      3,
    ])
  } finally {
    stop()
  }
})

test('promotes only repeated identities to buckets and collapses back to a singleton', () => {
  const item = {}
  const other = {}
  const values = reactive([
    other,
    item,
  ])
  let created = 0
  let entries: readonly MappedEntry<number>[] = []
  const stop = values
    .map(() => ++created)
    .subscribe((next) => {
      entries = next
    })
  try {
    const original = entries[1]
    if (!original) throw new Error('Missing original entry')
    values.value = [
      item,
      item,
      other,
    ]
    const duplicate = entries[0]
    if (!duplicate) throw new Error('Missing new occurrence')
    expect(entries[1]).toBe(original)
    expect(duplicate).not.toBe(original)
    expect(created).toBe(3)
    values.value = [
      item,
    ]
    expect(entries[0]).toBe(duplicate)
    expect(created).toBe(3)
    values.value = [
      other,
      item,
      item,
    ]
    expect(entries[1]).toBe(duplicate)
    expect(created).toBe(5)
  } finally {
    stop()
  }
})
