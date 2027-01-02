import { expect, test } from 'bun:test'

import {
  batch,
  isReactive,
  isWritableReactive,
  type MappedEntry,
  reactive,
  watch,
} from '../src/index.js'

test('retains keyed entries and their writable nested bindings across immutable replacement', () => {
  const first = {
    id: 1,
    name: 'Ada',
    profile: {
      city: 'Liège',
    },
  }
  const users = reactive([
    first,
    {
      id: 2,
      name: 'Bob',
      profile: {
        city: 'Riemst',
      },
    },
  ])
  let created = 0
  const mapping = users.map((user, index) => {
    created++
    return {
      user,
      name: user.name,
      profile: user.profile,
      index,
    }
  }, 'id')
  type Entry = Parameters<Parameters<typeof mapping.subscribe>[0]>[0][number]
  let entries: readonly Entry[] = []
  const stop = mapping.subscribe((next) => {
    entries = next
  })
  const original = entries[0]
  if (!original) throw new Error('Expected first entry')
  const { user, name, profile, index } = original.content
  if (!isWritableReactive(name) || !isWritableReactive(profile)) {
    throw new Error('Expected writable bindings')
  }
  const cities: string[] = []
  const stopWatch = watch(() => cities.push(profile.value.city))
  try {
    users.value = [
      {
        id: 2,
        name: 'Robert',
        profile: {
          city: 'Hasselt',
        },
      },
      {
        id: 1,
        name: 'Ann',
        profile: {
          city: 'Maastricht',
        },
      },
    ]
    expect(created).toBe(2)
    expect(entries[1]).toBe(original)
    expect(index.value).toBe(1)
    expect(user.name).toBe(name)
    expect(name.value).toBe('Ann')
    expect(cities).toEqual(['Liège', 'Maastricht'])
    name.value = 'Anne'
    profile.value.city = 'Brussels'
    expect(users.value[1]?.name).toBe('Anne')
    expect(users.value[1]?.profile.city).toBe('Brussels')
    expect(first.name).toBe('Ada')
    expect(first.profile.city).toBe('Liège')
    expect(cities).toEqual(['Liège', 'Maastricht', 'Brussels'])
    users.value.shift()
    if (!original) throw new Error('Missing original entry')
    expect(entries[0]).toBe(original)
    expect(index.value).toBe(0)
    users.value = []
    users.value = [
      {
        id: 1,
        name: 'New',
        profile: {
          city: 'Ghent',
        },
      },
    ]
    expect(entries[0]).not.toBe(original)
    expect(created).toBe(3)
  } finally {
    stopWatch()
    stop()
  }
})

test('key selector gets source records, supports composite and reactive keys, and tracks key changes', () => {
  const id = reactive(1)
  const rows = reactive([
    {
      group: 'a',
      id,
      label: 'first',
    },
  ])
  let created = 0
  let entries: readonly MappedEntry<number>[] = []
  const mapping = rows.map(
    () => ++created,
    (row) => row.id,
  )
  const stop = mapping.subscribe((next) => {
    entries = next
  })
  const original = entries[0]
  try {
    rows.value = [
      {
        group: 'a',
        id,
        label: 'second',
      },
    ]
    if (!original) throw new Error('Missing original entry')
    expect(entries[0]).toBe(original)
    id.value = 2
    expect(entries[0]).not.toBe(original)
    expect(created).toBe(2)
  } finally {
    stop()
  }

  const records = reactive([
    {
      group: 'a',
      id: 1,
    },
    {
      group: 'b',
      id: 1,
    },
  ])
  let matches: readonly MappedEntry<number>[] = []
  const stopComposite = records
    .map(
      () => ++created,
      (record) => `${record.group}:${record.id}`,
    )
    .subscribe((next) => {
      matches = next
    })
  try {
    const first = matches[0]
    const second = matches[1]
    records.value = [
      {
        group: 'b',
        id: 1,
      },
      {
        group: 'a',
        id: 1,
      },
    ]
    if (!first || !second) throw new Error('Missing composite entries')
    expect(matches[0]).toBe(second)
    expect(matches[1]).toBe(first)
    expect(created).toBe(4)
  } finally {
    stopComposite()
  }
})

test('rejects duplicate or invalid keys before changing entries and recovers after a valid update', () => {
  const users = reactive([
    {
      id: 1,
    },
    {
      id: 2,
    },
  ])
  let created = 0
  let entries: readonly MappedEntry<number>[] = []
  const mapping = users.map(() => ++created, 'id')
  const stop = mapping.subscribe((next) => {
    entries = next
  })
  const original = entries
  try {
    expect(() => {
      users.value = [
        {
          id: 1,
        },
        {
          id: 1,
        },
      ]
    }).toThrow('Duplicate mapping key: 1')
    expect(entries).toBe(original)
    expect(created).toBe(2)
    users.value = [
      {
        id: 2,
      },
      {
        id: 3,
      },
    ]
    if (!original[0] || !original[1]) throw new Error('Missing original entries')
    expect(entries[0]).toBe(original[1])
    expect(created).toBe(3)
  } finally {
    stop()
  }
  const invalid = reactive([
    {
      id: undefined,
    },
  ])
  expect(() => invalid.map(() => ++created, 'id').subscribe(() => {})).toThrow(
    'Mapping key must resolve',
  )
  expect(created).toBe(3)
  const duplicates = reactive([
    {
      id: 'a',
    },
    {
      id: 'a',
    },
  ])
  expect(() => duplicates.map(() => ++created, 'id').subscribe(() => {})).toThrow(
    'Duplicate mapping key',
  )
  expect(created).toBe(3)
})

test('supports symbol, number and signed-zero keys without coercion', () => {
  const symbol = Symbol('id')
  const records = reactive([
    {
      [symbol]: 0,
    },
    {
      [symbol]: -0,
    },
  ])
  let created = 0
  let entries: readonly MappedEntry<number>[] = []
  const stop = records
    .map(() => ++created, symbol)
    .subscribe((next) => {
      entries = next
    })
  const original = entries
  try {
    records.value = [
      {
        [symbol]: -0,
      },
      {
        [symbol]: 0,
      },
    ]
    if (!original[0] || !original[1]) throw new Error('Missing original entries')
    expect(entries[0]).toBe(original[1])
    expect(entries[1]).toBe(original[0])
    expect(created).toBe(2)
  } finally {
    stop()
  }
})

test('derived arrays of fresh records keep keyed field bindings and subscription-local rows', () => {
  const users = reactive([
    {
      id: 1,
      name: 'Ada',
    },
    {
      id: 2,
      name: 'Bob',
    },
  ])
  const derived = reactive(() =>
    users.value.map((user) => ({
      id: user.id,
      label: user.name.toUpperCase(),
    })),
  )
  const mapping = derived.map((user) => user.label, 'id')
  let first: readonly MappedEntry<unknown>[] = []
  let second: readonly MappedEntry<unknown>[] = []
  const stopFirst = mapping.subscribe((next) => {
    first = next
  })
  const stopSecond = mapping.subscribe((next) => {
    second = next
  })
  const original = first[0]
  const other = second[0]
  if (!original || !other || !isReactive(original.content) || !isReactive(other.content)) {
    throw new Error('Expected separate field bindings')
  }
  try {
    expect(original.content).not.toBe(other.content)
    expect(original.content.value).toBe('ADA')
    users.value = [
      {
        id: 2,
        name: 'Bobby',
      },
      {
        id: 1,
        name: 'Anne',
      },
    ]
    expect(first[1]).toBe(original)
    expect(second[1]).toBe(other)
    expect(original.content.value).toBe('ANNE')
    expect(other.content.value).toBe('ANNE')
  } finally {
    stopFirst()
    stopSecond()
  }
})

test('recreates native values that cannot be rebound when a matching key points to a different value', () => {
  const numbers = reactive([1, 2])
  let entries: readonly MappedEntry<number>[] = []
  let created = 0
  const stop = numbers
    .map(
      (number) => {
        created++
        return number
      },
      (number) => number % 2,
    )
    .subscribe((next) => {
      entries = next
    })
  const original = entries
  try {
    numbers.value = [2, 3]
    if (!original[0] || !original[1]) throw new Error('Missing original entries')
    expect(entries[0]).toBe(original[1])
    expect(entries[1]).not.toBe(original[0])
    expect(entries[1]?.content).toBe(3)
    expect(created).toBe(3)
  } finally {
    stop()
  }
})

test('keyed record views follow own properties including frozen and replaced fields', () => {
  const values = reactive<
    {
      id: number
      value: string
      optional?: string
    }[]
  >([
    Object.freeze({
      id: 1,
      value: 'old',
      optional: 'present',
    }),
  ])
  const mapping = values.map((value) => value, 'id')
  let rows: readonly MappedEntry<unknown>[] = []
  const stop = mapping.subscribe((entries) => {
    rows = entries
  })
  const original = rows[0]
  if (!original) throw new Error('Missing record')
  const view = original.content as Record<string, unknown>
  const value = view.value
  const optional = view.optional
  if (!isReactive(value) || !isReactive(optional)) throw new Error('Expected bindings')
  try {
    expect(value.value).toBe('old')
    expect(Object.keys(view)).toEqual(['id', 'value', 'optional'])
    values.value = [
      {
        id: 1,
        value: 'new',
      },
    ]
    expect(rows[0]).toBe(original)
    expect(value.value).toBe('new')
    expect(optional.value).toBeUndefined()
    expect(Object.keys(view)).toEqual(['id', 'value'])
    expect('optional' in view).toBe(false)
    view.optional = 'again'
    expect(values.value[0]?.optional).toBe('again')
    expect(optional.value).toBe('again')
    expect(view.optional).toBe(optional)
  } finally {
    stop()
  }
})

test('keyed tail changes reuse retained array slots and keep ID dependencies live', () => {
  let reads = 0
  const source = new Proxy([{ id: 1 }, { id: 2 }], {
    get(target, key, receiver) {
      if (key === '0') reads++
      return Reflect.get(target, key, receiver)
    },
  })
  const values = reactive(source)
  let created = 0
  let rendered: number[] = []
  const stop = values
    .map(() => ++created, 'id')
    .subscribe((entries) => {
      rendered = entries.map((entry) => entry.content)
    })
  try {
    reads = 0
    values.value.push({ id: 3 })
    values.value.pop()
    expect(reads).toBe(0)
    const first = values.value[0]
    if (!first) throw new Error('missing row')
    first.id = 4
    expect(rendered).toEqual([4, 2])
    expect(() => values.value.push({ id: 4 })).toThrow('Duplicate mapping key')
    values.value.pop()
    values.value.push({ id: 3 })
    expect(rendered).toEqual([4, 2, 5])
  } finally {
    stop()
  }
})

test('key changes batched with an append or truncation preserve the right identities', () => {
  const values = reactive([{ id: 1 }, { id: 2 }])
  let created = 0
  let rendered: number[] = []
  const stop = values
    .map(() => ++created, 'id')
    .subscribe((entries) => {
      rendered = entries.map((entry) => entry.content)
    })
  try {
    const first = values.value[0]
    if (!first) throw new Error('missing row')
    batch(() => {
      first.id = 3
      values.value.push({ id: 1 })
    })
    expect(rendered).toEqual([3, 2, 1])
    batch(() => {
      const removed = values.value.pop()
      if (removed) removed.id = 3
    })
    values.value.push({ id: 1 })
    expect(rendered).toEqual([3, 2, 4])
    values.value.reverse()
    expect(rendered).toEqual([4, 2, 3])
  } finally {
    stop()
  }
})

test('same-order keyed snapshots reuse the projection array and keep captured bindings live', () => {
  const values = reactive([
    { id: 1, label: 'first' },
    { id: 2, label: 'second' },
    { id: 3, label: 'third' },
  ])
  let created = 0
  let updates = 0
  const mapping = values.map((row) => {
    created++
    return row.label
  }, 'id')
  let entries: readonly MappedEntry<unknown>[] = []
  const stop = mapping.subscribe((next) => {
    updates++
    entries = next
  })
  const original = entries
  const label = entries[0]?.content
  if (!isWritableReactive(label)) throw new Error('Expected writable field')
  const history: unknown[] = []
  const stopWatch = watch(() => history.push(label.value))
  try {
    values.value = [
      { id: 1, label: 'new' },
      { id: 2, label: 'second' },
      { id: 3, label: 'third' },
    ]
    expect(entries).toBe(original)
    expect(updates).toBe(2)
    expect(created).toBe(3)
    const first = values.value[0]
    if (!first) throw new Error('Missing first record')
    first.label = 'edited'
    expect(history).toEqual(['first', 'new', 'edited'])
    // The last key duplicates an earlier key that did not change.
    expect(() => {
      values.value = [first, { id: 2, label: 'second' }, { id: 1, label: 'duplicate' }]
    }).toThrow('Duplicate mapping key')
    expect(entries).toBe(original)
    expect(updates).toBe(2)
    values.value = [{ id: 3, label: 'third' }, first, { id: 2, label: 'second' }]
    expect(entries[1]).toBe(original[0])
    expect(created).toBe(3)
    expect(label.value).toBe('edited')
  } finally {
    stopWatch()
    stop()
  }
})

test('same-order keyed snapshots commit recreated native rows only after acceptance', () => {
  class RecordValue {
    constructor(
      readonly id: number,
      readonly label: string,
    ) {}
  }
  const values = reactive([new RecordValue(1, 'first'), new RecordValue(2, 'second')])
  let entries: readonly MappedEntry<number>[] = []
  let created = 0
  let reject = false
  const stop = values
    .map(() => ++created, 'id')
    .subscribe((next) => {
      if (reject) throw new Error('rejected update')
      entries = next
    })
  const original = entries
  try {
    const second = values.value[1]
    if (!second) throw new Error('Missing second record')
    const replacement = new RecordValue(1, 'new')
    reject = true
    expect(() => {
      values.value = [replacement, second]
    }).toThrow('rejected update')
    expect(entries).toBe(original)
    reject = false
    values.value = [replacement, second]
    expect(entries[0]?.content).toBe(4)
    expect(entries[1]).toBe(original[1])
    const accepted = entries
    const newer = new RecordValue(1, 'newer')
    values.value = [newer, second]
    expect(entries[0]?.content).toBe(5)
    expect(accepted[0]?.content).toBe(4)
    expect(entries[1]).toBe(accepted[1])
    const latest = entries
    values.value = [second, newer]
    expect(entries[1]).toBe(latest[0])
    expect(entries[0]).toBe(latest[1])
  } finally {
    stop()
  }
})
