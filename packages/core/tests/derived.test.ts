import { expect, test } from 'bun:test'
import {
  batch,
  isReactive,
  isWritableReactive,
  type MappedEntry,
  type Reactive,
  reactive,
  watch,
  watchValue,
} from '../src/index.js'

test('evaluates a derived reference lazily and caches it until a dependency changes', () => {
  const count = reactive(2)
  let calls = 0
  const doubled = reactive(() => {
    calls++
    return count.value * 2
  })
  expect(isReactive(doubled)).toBe(true)
  expect(isWritableReactive(doubled)).toBe(false)
  expect(isWritableReactive(count)).toBe(true)
  expect(calls).toBe(0)
  expect(doubled.value).toBe(4)
  expect(doubled.value).toBe(4)
  expect(calls).toBe(1)
  count.value = 3
  expect(calls).toBe(1)
  expect(doubled.value).toBe(6)
  expect(doubled.value).toBe(6)
  expect(calls).toBe(2)
})

test('rejects assignments to derived references without affecting their source', () => {
  const count = reactive(2)
  const doubled = reactive(() => count.value * 2)
  expect(Reflect.set(doubled, 'value', 99)).toBe(false)
  expect(() => {
    // @ts-expect-error Derived values are read-only.
    doubled.value = 99
  }).toThrow(TypeError)
  expect(doubled.value).toBe(4)
  expect(count.value).toBe(2)
  count.value = 3
  expect(doubled.value).toBe(6)
})

test('invalidates chained derivations before reading them inside a batch', () => {
  const count = reactive(1)
  const doubled = reactive(() => count.value * 2)
  const total = reactive(() => doubled.value + count.value)
  expect(total.value).toBe(3)
  batch(() => {
    count.value = 2
    expect(total.value).toBe(6)
    count.value = 3
    expect(total.value).toBe(9)
  })
  expect(total.value).toBe(9)
})

test('shares the cache across observers and deduplicates diamond-shaped updates', () => {
  const count = reactive(1)
  let calls = 0
  const twice = reactive(() => {
    calls++
    return count.value * 2
  })
  const left = reactive(() => twice.value + 1)
  const right = reactive(() => twice.value + 2)
  const total = reactive(() => left.value + right.value)
  const seen: number[][] = []
  const labels: number[] = []
  const first = watch(() =>
    seen.push([
      count.value,
      total.value,
    ]),
  )
  const second = watchValue(total, (value) => labels.push(value))
  try {
    expect(calls).toBe(1)
    batch(() => {
      count.value = 2
      count.value = 3
    })
    expect(seen).toEqual([
      [
        1,
        7,
      ],
      [
        3,
        15,
      ],
    ])
    expect(labels).toEqual([
      7,
      15,
    ])
    expect(calls).toBe(2)
  } finally {
    first()
    second?.()
  }
  count.value = 4
  expect(calls).toBe(2)
  expect(total.value).toBe(19)
})

test('switches dependencies when a derived getter takes another branch', () => {
  const enabled = reactive(true)
  const left = reactive(1)
  const right = reactive(10)
  let calls = 0
  const chosen = reactive(() => {
    calls++
    return enabled.value ? left.value : right.value
  })
  const seen: number[] = []
  const stop = watch(chosen, (value) => seen.push(value), {
    immediate: true,
  })
  try {
    right.value = 11
    expect(calls).toBe(1)
    enabled.value = false
    left.value = 2
    expect(calls).toBe(2)
    right.value = 12
    expect(seen).toEqual([
      1,
      11,
      12,
    ])
  } finally {
    stop()
  }
})

test('source watchers report previous values and skip unchanged derived results', () => {
  const count = reactive(0)
  const parity = reactive(() => count.value % 2)
  const seen: [
    number,
    number | undefined,
  ][] = []
  const stop = watch(
    parity,
    (value, previous) =>
      seen.push([
        value,
        previous,
      ]),
    {
      immediate: true,
    },
  )
  try {
    count.value = 2
    count.value = 3
    count.value = 5
    count.value = 6
    expect(seen).toEqual([
      [
        0,
        undefined,
      ],
      [
        1,
        0,
      ],
      [
        0,
        1,
      ],
    ])
  } finally {
    stop()
  }
})

test('recovers observers after a derived getter throws', () => {
  const count = reactive(1)
  const result = reactive(() => {
    if (count.value === 2) throw new Error('invalid count')
    return count.value * 2
  })
  const seen: number[] = []
  const stop = watch(result, (value) => seen.push(value), {
    immediate: true,
  })
  try {
    expect(() => {
      count.value = 2
    }).toThrow('invalid count')
    count.value = 3
    expect(seen).toEqual([
      2,
      6,
    ])
    expect(result.value).toBe(6)
  } finally {
    stop()
  }
})

test('rejects self-referential derivations and restores tracking', () => {
  const circular: Readonly<Reactive<number>> = reactive(() => circular.value + 1)
  expect(() => circular.value).toThrow('Reactive derivation cycle')
  const count = reactive(2)
  const doubled = reactive(() => count.value * 2)
  expect(doubled.value).toBe(4)
  count.value = 3
  expect(doubled.value).toBe(6)
})

test('maps a derived array without eagerly evaluating it or rebuilding retained entries', () => {
  const users = reactive([
    {
      name: 'Ada',
    },
    {
      name: 'Bob',
    },
  ])
  const search = reactive('')
  let calls = 0
  const filtered = reactive(() => {
    calls++
    return users.value.filter((user) => user.name.includes(search.value))
  })
  let entries: readonly MappedEntry<unknown>[] = []
  const mapped = filtered.map((user) => user.name)
  expect(calls).toBe(0)
  const stop = mapped.subscribe((next) => {
    entries = next
  })
  try {
    expect(calls).toBe(1)
    const ada = entries[0]
    const bob = entries[1]
    if (!ada || !bob) throw new Error('Expected mapped entries')
    search.value = 'Bo'
    expect(entries).toHaveLength(1)
    expect(entries[0]).toBe(bob)
    search.value = ''
    expect(entries).toHaveLength(2)
    expect(entries[0] === ada).toBe(false)
    expect(entries[1]).toBe(bob)
  } finally {
    stop()
  }
})

test('keeps functions stored inside plain records as ordinary values', () => {
  const handler = () => 'hello'
  const state = reactive({
    handler,
  })
  expect(state.value.handler).toBe(handler)
  expect(state.value.handler()).toBe('hello')
})
