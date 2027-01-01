import { expect, test } from 'bun:test'

import { batch, reactive, toValue, watch, watchValue } from '../src/index.js'

test('toValue unwraps refs and evaluates getter sources', () => {
  const count = reactive(1)
  expect(toValue('static')).toBe('static')
  expect(toValue(count)).toBe(1)
  expect(toValue(() => count.value + 1)).toBe(2)
})

test('watch callback sources evaluate getters and track their dependencies', () => {
  const count = reactive(1)
  const seen: [number, number | undefined][] = []
  const stop = watch(
    () => count.value * 2,
    (value, previous) => seen.push([value, previous]),
    {
      immediate: true,
    },
  )
  try {
    count.value = 2
    expect(seen).toEqual([
      [2, undefined],
      [4, 2],
    ])
  } finally {
    stop()
  }
})

test('reports the final batched value and the previous committed value just once', () => {
  const count = reactive(0)
  const changes: [number, number | undefined][] = []
  const stop = watch(count, (value, previous) => {
    changes.push([value, previous])
  })
  try {
    batch(() => {
      count.value = 1
      batch(() => {
        count.value = 2
      })
      expect(changes).toEqual([])
      count.value = 3
    })
    expect(changes).toEqual([[3, 0]])
    batch(() => {
      count.value = 4
      count.value = 3
    })
    expect(changes).toHaveLength(1)
  } finally {
    stop()
  }
})

test('deduplicates unchanged getter results without tracking callback reads', () => {
  const count = reactive(0)
  const unrelated = reactive(0)
  const seen: boolean[] = []
  const stop = watch(
    () => count.value % 2 === 0,
    (value) => {
      seen.push(value)
      void unrelated.value
    },
  )
  try {
    count.value = 2
    count.value = 3
    unrelated.value++
    count.value = 5
    count.value = 6
    expect(seen).toEqual([false, true])
  } finally {
    stop()
  }
})

test('deep getter watchers release detached objects and follow the active branch', () => {
  const enabled = reactive(true)
  const left = reactive({
    nested: {
      count: 0,
    },
  })
  const right = reactive({
    nested: {
      count: 10,
    },
  })
  const seen: number[] = []
  const stop = watch(
    () => (enabled.value ? left.value : right.value),
    (value) => seen.push(value.nested.count),
    {
      deep: true,
    },
  )
  try {
    const detached = left.value.nested
    left.value.nested = {
      count: 1,
    }
    detached.count++
    right.value.nested.count++
    enabled.value = false
    left.value.nested.count++
    right.value.nested.count++
    expect(seen).toEqual([1, 11, 12])
  } finally {
    stop()
  }
})

test('numeric deep watch visits shared objects again when reached at a shallower level', () => {
  const shared = {
    profile: {
      count: 0,
    },
  }
  const state = reactive({
    longer: {
      shared,
    },
    shorter: shared,
  })
  let calls = 0
  const stop = watch(state, () => calls++, {
    deep: 3,
  })
  try {
    state.value.shorter.profile.count++
    expect(calls).toBe(1)
  } finally {
    stop()
  }
})

test('deep zero and false observe root replacement only', () => {
  for (const deep of [0, false]) {
    const state = reactive({
      count: 0,
    })
    let calls = 0
    const stop = watch(state, () => calls++, {
      deep,
    })
    try {
      state.value.count++
      expect(calls).toBe(0)
      state.value = {
        count: 2,
      }
      expect(calls).toBe(1)
    } finally {
      stop()
    }
  }
})

test('deep observation tracks symbol keys and array holes through additions and deletion', () => {
  const key = Symbol('count')
  const state = reactive({
    [key]: 0,
    list: [] as number[],
  })
  let calls = 0
  const stop = watch(state, () => calls++, {
    deep: true,
  })
  try {
    state.value[key]++
    state.value.list[4] = 1
    delete state.value.list[4]
    state.value.list.length = 0
    expect(calls).toBe(4)
  } finally {
    stop()
  }
})

test('watchValue applies static values once and releases reference and getter subscriptions', () => {
  const value = reactive(1)
  const seen: number[] = []
  expect(watchValue(0, (next) => seen.push(next))).toBeUndefined()
  const stopRef = watchValue(value, (next) => seen.push(next))
  const stopGetter = watchValue(
    () => value.value * 10,
    (next) => seen.push(next),
  )
  try {
    value.value = 2
    expect(seen).toEqual([0, 1, 10, 2, 20])
    stopRef?.()
    value.value = 3
    stopGetter?.()
    value.value = 4
    expect(seen).toEqual([0, 1, 10, 2, 20, 30])
  } finally {
    stopRef?.()
    stopGetter?.()
  }
})

test('mapped rows preserve frozen fields and unwrap direct reactive assignments', () => {
  const item = Object.defineProperty(
    {
      count: 0,
      fixed: 'constant',
    },
    'fixed',
    {
      configurable: false,
      writable: false,
    },
  )
  const rows = reactive([item])
  const stop = rows
    .map((row) => row)
    .subscribe((entries) => {
      const row = entries[0]?.content
      if (!row) throw new Error('Expected mapped row')
      expect(row.fixed).toBe('constant')
      expect(Reflect.get(row, 'missing')).toBeUndefined()
      row.count = 1
      expect(rows.value[0]?.count).toBe(1)
      row.count = reactive(2)
    })
  try {
    expect(rows.value[0]?.count).toBe(2)
  } finally {
    stop()
  }
})

test('reuses dependencies across repeated reads, reordering and shorter branches', () => {
  const mode = reactive(0)
  const a = reactive(1)
  const b = reactive(2)
  const c = reactive(3)
  let evaluations = 0
  const total = reactive(() => {
    evaluations++
    if (mode.value === 0) return a.value + b.value + a.value + c.value
    if (mode.value === 1) return c.value + a.value + a.value
    return c.value
  })
  const seen: number[] = []
  const stop = watch(() => seen.push(total.value))
  try {
    a.value = 2
    mode.value = 1
    b.value++
    expect(evaluations).toBe(3)
    a.value = 3
    mode.value = 2
    a.value++
    expect(evaluations).toBe(5)
    c.value++
    expect(seen).toEqual([7, 9, 7, 9, 3, 4])
  } finally {
    stop()
  }
})

test('drops stale dependencies even when a shorter effect throws', () => {
  const fail = reactive(false)
  const source = reactive(0)
  let calls = 0
  const stop = watch(() => {
    calls++
    if (fail.value) throw new Error('short branch')
    void source.value
  })
  try {
    expect(() => {
      fail.value = true
    }).toThrow('short branch')
    source.value++
    expect(calls).toBe(2)
    fail.value = false
    source.value++
    expect(calls).toBe(4)
  } finally {
    stop()
  }
})

test('a live flush skips cancelled effects and revisits a previously run effect', () => {
  const a = reactive(0)
  const b = reactive(0)
  const seen: number[] = []
  const stopA = watch(a, (value) => seen.push(value))
  const stopB = watch(b, () => {
    stopCancelled()
    a.value++
  })
  const stopCancelled = watch(b, () => seen.push(-1))
  try {
    batch(() => {
      a.value = 1
      b.value = 1
    })
    expect(seen).toEqual([1, 2])
    for (let i = 0; i < 150; i++) a.value++
    expect(seen).toHaveLength(152)
  } finally {
    stopA()
    stopB()
    stopCancelled()
  }
})

test('stopping an effect during its run releases both retained and new dependencies', () => {
  const a = reactive(false)
  const b = reactive(0)
  const c = reactive(0)
  let calls = 0
  const stop = watch(() => {
    calls++
    if (a.value) {
      void b.value
      stop()
    }
    void c.value
  })
  a.value = true
  b.value++
  c.value++
  a.value = false
  expect(calls).toBe(2)
})

test('nested effect execution preserves the caller and passes no receiver to user callbacks', () => {
  const count = reactive(1)
  const suffix = reactive('a')
  const seen: string[] = []
  const doubled = reactive(function (this: void) {
    expect(this).toBeUndefined()
    return count.value * 2
  })
  const stop = watch(function (this: void) {
    expect(this).toBeUndefined()
    seen.push(doubled.value + suffix.value)
  })
  try {
    suffix.value = 'b'
    count.value = 2
    expect(seen).toEqual(['2a', '2b', '4b'])
  } finally {
    stop()
  }
})
