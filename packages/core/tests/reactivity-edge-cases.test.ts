import { expect, test } from 'bun:test'

import { batch, isReactive, reactive, watch } from '../src/reactivity.js'

test('exposes stable writable refs for primitive and object fields at any depth', () => {
  const state = reactive({
    name: 'Ada',
    address: {
      city: 'Paris',
    },
  })
  const { name, address } = state
  const { city } = address
  expect(isReactive(state)).toBe(true)
  expect(isReactive(name)).toBe(true)
  expect(isReactive(address)).toBe(true)
  expect(isReactive(city)).toBe(true)
  expect(
    isReactive({
      value: 1,
    }),
  ).toBe(false)
  name.value = 'Grace'
  expect(state.value.name).toBe('Grace')
  expect(address.value).toBe(state.value.address)
  city.value = 'Lyon'
  expect(state.value.address.city).toBe('Lyon')
  address.value = {
    city: 'Nantes',
  }
  expect(city.value).toBe('Nantes')

  state.value = {
    name: 'Lin',
    address: {
      city: 'Lille',
    },
  }
  expect(state.name).toBe(name)
  expect(state.address).toBe(address)
  expect(state.address.city).toBe(city)
  expect(name.value).toBe('Lin')
  expect(city.value).toBe('Lille')
})

test('tracks writes through a property ref', () => {
  const state = reactive({
    count: 0,
  })
  const count = state.count
  const seen: number[] = []
  const stop = watch(count, (value) => seen.push(value))
  count.value = 1
  state.value.count = 2
  state.value = {
    count: 3,
  }
  stop()
  count.value = 4
  expect(seen).toEqual([1, 2, 3])
})

test('skips unchanged values and uses Object.is equality', () => {
  const state = reactive(Number.NaN)
  let calls = 0
  const stop = watch(() => {
    void state.value
    calls++
  })
  state.value = Number.NaN
  state.value = 0
  state.value = 0
  state.value = -0
  stop()
  expect(calls).toBe(3)
})

test('preserves proxy identity across aliases and nested reads', () => {
  const object = {
    count: 0,
  }
  const state = reactive({
    first: object,
    second: object,
  })
  expect(state.value.first).toBe(state.value.first)
  expect(state.value.first).toBe(state.value.second)
  const another = reactive(object)
  expect(another.value).toBe(state.value.first)
})

test('does not track an inactive conditional branch', () => {
  const enabled = reactive(true)
  const left = reactive(1)
  const right = reactive(10)
  const values: number[] = []
  const stop = watch(() => values.push(enabled.value ? left.value : right.value))
  right.value = 11
  left.value = 2
  enabled.value = false
  left.value = 3
  right.value = 12
  stop()
  expect(values).toEqual([1, 2, 11, 12])
})

test('restores outer dependency tracking after a nested watcher', () => {
  const first = reactive(0)
  const second = reactive(0)
  const third = reactive(0)
  const values: number[] = []
  let innerStop = () => {}
  const outerStop = watch(() => {
    innerStop()
    const before = first.value
    innerStop = watch(() => {
      void second.value
    })
    values.push(before + third.value)
  })
  second.value++
  third.value++
  first.value++
  outerStop()
  innerStop()
  expect(values).toEqual([0, 1, 2])
})

test('immediate watchers report the initial and previous value', () => {
  const state = reactive('first')
  const seen: (string | undefined)[][] = []
  const stop = watch(state, (value, previous) => seen.push([value, previous]), {
    immediate: true,
  })
  state.value = 'second'
  state.value = 'third'
  stop()
  expect(seen).toEqual([
    ['first', undefined],
    ['second', 'first'],
    ['third', 'second'],
  ])
})

test('watch callbacks do not add dependencies to their source', () => {
  const source = reactive(0)
  const unrelated = reactive(0)
  let reads = 0
  const stop = watch(
    () => {
      reads++
      return source.value
    },
    () => {
      void unrelated.value
    },
    {
      immediate: true,
    },
  )
  unrelated.value++
  source.value++
  unrelated.value++
  stop()
  expect(reads).toBe(2)
})

test('observes keys added with an undefined value', () => {
  const state = reactive<Record<string, number | undefined>>({})
  const keys: string[][] = []
  const stop = watch(() => keys.push(Object.keys(state.value)))
  state.value.missing = undefined
  delete state.value.missing
  stop()
  expect(keys).toEqual([[], ['missing'], []])
})

test('tracks property existence through addition and deletion', () => {
  const state = reactive<Record<string, number>>({})
  const values: boolean[] = []
  const stop = watch(() => values.push('count' in state.value))
  state.value.count = 1
  delete state.value.count
  stop()
  expect(values).toEqual([false, true, false])
})

test('does not invalidate key iteration when only a value changes', () => {
  const state = reactive({
    count: 0,
  })
  const keys: string[][] = []
  const stop = watch(() => keys.push(Object.keys(state.value)))
  state.value.count = 1
  stop()
  expect(keys).toEqual([['count']])
})

test('tracks array mutators as one update per operation', () => {
  const state = reactive([3, 1, 2])
  const snapshots: number[][] = []
  const stop = watch(() => snapshots.push([...state.value]))
  state.value.sort((a, b) => a - b)
  state.value.splice(1, 1, 4, 5)
  state.value.reverse()
  state.value.pop()
  stop()
  expect(snapshots).toEqual([
    [3, 1, 2],
    [1, 2, 3],
    [1, 4, 5, 3],
    [3, 5, 4, 1],
    [3, 5, 4],
  ])
})

test('invalidates removed array indices when length shrinks', () => {
  const state = reactive([10, 20, 30])
  const seen: (number | undefined)[] = []
  const stop = watch(() => seen.push(state.value[2]))
  state.value.length = 1
  state.value[2] = 40
  stop()
  expect(seen).toEqual([30, undefined, 40])
})

test('invalidates array key iteration when length shrinks', () => {
  const state = reactive([10, 20, 30])
  const keys: string[][] = []
  const stop = watch(() => keys.push(Object.keys(state.value)))
  state.value.length = 1
  stop()
  expect(keys).toEqual([['0', '1', '2'], ['0']])
})

test('does not invalidate length when replacing an existing array item', () => {
  const state = reactive([10, 20])
  const lengths: number[] = []
  const stop = watch(() => lengths.push(state.value.length))
  state.value[0] = 30
  state.value[2] = 40
  stop()
  expect(lengths).toEqual([2, 3])
})

test('deduplicates effects tracking both an index and array length', () => {
  const state = reactive([10])
  const snapshots: (number | undefined)[][] = []
  const stop = watch(() => snapshots.push([state.value.length, state.value[1]]))
  state.value[1] = 20
  stop()
  expect(snapshots).toEqual([
    [1, undefined],
    [2, 20],
  ])
})

test('preserves an opaque object with private fields', () => {
  class Counter {
    #value = 1
    get value() {
      return this.#value
    }
  }
  const counter = new Counter()
  const state = reactive({
    counter,
  })
  expect(state.value.counter).toBe(counter)
  expect(state.value.counter.value).toBe(1)
})

test('supports reads through frozen properties without violating proxy invariants', () => {
  const child = {
    count: 1,
  }
  const state = reactive(
    Object.freeze({
      child,
    }),
  )
  expect(state.value.child).toBe(child)
  expect(state.value.child.count).toBe(1)
})

test('preserves special object identities while observing replacements', () => {
  const initial = new Date(0)
  const state = reactive(initial)
  const dates: number[] = []
  const stop = watch(() => dates.push(state.value.getTime()))
  expect(state.value).toBe(initial)
  state.value = new Date(1000)
  stop()
  expect(dates).toEqual([0, 1000])
})

test('disposes watchers that throw during initialization', () => {
  const state = reactive(0)
  let calls = 0
  expect(() =>
    watch(() => {
      void state.value
      calls++
      throw new Error('initialization failed')
    }),
  ).toThrow('initialization failed')
  state.value++
  expect(calls).toBe(1)
})

test('continues notifying other watchers after one throws', () => {
  const state = reactive(0)
  const seen: number[] = []
  const stopFailing = watch(() => {
    if (state.value === 1) throw new Error('observer failed')
  })
  const stopHealthy = watch(() => seen.push(state.value))
  try {
    expect(() => {
      state.value = 1
    }).toThrow('observer failed')
    state.value = 2
    expect(seen).toEqual([0, 1, 2])
  } finally {
    stopFailing()
    stopHealthy()
  }
})

test('flushes remaining batched watchers even if an observer fails', () => {
  const state = reactive(0)
  const seen: number[] = []
  const stopFailing = watch(() => {
    if (state.value === 1) throw new Error('observer failed')
  })
  const stopHealthy = watch(() => seen.push(state.value))
  try {
    expect(() =>
      batch(() => {
        state.value = 1
      }),
    ).toThrow('observer failed')
    state.value = 2
    expect(seen).toEqual([0, 1, 2])
  } finally {
    stopFailing()
    stopHealthy()
  }
})

test('flushes a completed mutation when the batch callback throws', () => {
  const state = reactive(0)
  const seen: number[] = []
  const stop = watch(() => seen.push(state.value))
  expect(() =>
    batch(() => {
      state.value = 1
      throw new Error('batch failed')
    }),
  ).toThrow('batch failed')
  state.value = 2
  stop()
  expect(seen).toEqual([0, 1, 2])
})

test('deduplicates downstream effects already queued in a batch', () => {
  const count = reactive(0)
  const derived = reactive(0)
  const seen: number[][] = []
  const stopDerive = watch(count, (value) => {
    derived.value = value * 2
  })
  const stopObserve = watch(() => seen.push([count.value, derived.value]))
  batch(() => {
    count.value = 1
    derived.value = 1
  })
  stopDerive()
  stopObserve()
  expect(seen).toEqual([
    [0, 0],
    [1, 2],
  ])
})

test('restores tracking after nested effects inside a watch callback', () => {
  const state = reactive(0)
  const unrelated = reactive(0)
  let reads = 0
  const stop = watch(
    () => {
      reads++
      return state.value
    },
    () => {
      const stopNested = watch(() => {})
      stopNested()
      void unrelated.value
    },
    {
      immediate: true,
    },
  )
  unrelated.value++
  stop()
  expect(reads).toBe(1)
})

test('rejects cyclic updates without leaving the scheduler stuck', () => {
  const enabled = reactive(false)
  const left = reactive(0)
  const right = reactive(0)
  const stopLeft = watch(() => {
    if (enabled.value) right.value = left.value + 1
  })
  const stopRight = watch(() => {
    if (enabled.value) left.value = right.value + 1
  })
  try {
    expect(() => {
      enabled.value = true
    }).toThrow('Reactive update cycle')
  } finally {
    stopLeft()
    stopRight()
  }
  const state = reactive(0)
  const seen: number[] = []
  const stop = watch(() => seen.push(state.value))
  state.value = 1
  stop()
  expect(seen).toEqual([0, 1])
})

test('deep watch detects nested writes, additions, deletions and root replacement', () => {
  const state = reactive({
    user: {
      name: 'Ada',
    },
  })
  const changes: string[] = []
  const stop = watch(
    state,
    (value, previous) => {
      changes.push(`${previous?.user.name ?? ''}:${value.user.name}:${value === previous}`)
    },
    {
      deep: true,
    },
  )
  state.value.user.name = 'Grace'
  ;(state.value.user as Record<string, unknown>).age = 42
  delete (state.value.user as Record<string, unknown>).age
  state.value = {
    user: {
      name: 'Lin',
    },
  }
  stop()
  state.value.user.name = 'Ignored'
  expect(changes).toEqual([
    'Grace:Grace:true',
    'Grace:Grace:true',
    'Grace:Grace:true',
    'Grace:Lin:false',
  ])
})

test('shallow watch ignores nested changes', () => {
  const state = reactive({
    user: {
      name: 'Ada',
    },
  })
  const values: string[] = []
  const stop = watch(state, (value) => values.push(value.user.name))
  state.value.user.name = 'Grace'
  expect(values).toEqual([])
  state.value = {
    user: {
      name: 'Lin',
    },
  }
  stop()
  expect(values).toEqual(['Lin'])
})

test('deep watch follows array changes and nested entries', () => {
  const state = reactive([
    {
      name: 'Ada',
    },
  ])
  const sizes: number[] = []
  const stop = watch(state, (value) => sizes.push(value.length), {
    deep: true,
  })
  const first = state.value[0]
  if (!first) throw new Error('Expected first array entry')
  first.name = 'Grace'
  state.value.push({
    name: 'Lin',
  })
  state.value.splice(0, 1)
  stop()
  expect(sizes).toEqual([1, 2, 1])
})

test('deep watch handles cycles and dynamic replacement', () => {
  const node: {
    value: number
    self?: unknown
  } = {
    value: 1,
  }
  node.self = node
  const state = reactive<typeof node>(node)
  const seen: number[] = []
  const stop = watch(state, (value) => seen.push(value.value), {
    deep: true,
  })
  state.value.value = 2
  state.value = {
    value: 3,
  }
  stop()
  expect(seen).toEqual([2, 3])
})

test('numeric deep option limits traversal depth', () => {
  const state = reactive({
    user: {
      profile: {
        name: 'Ada',
      },
    },
  })
  const seen: string[] = []
  const stop = watch(state, (value) => seen.push(value.user.profile.name), {
    deep: 2,
  })
  state.value.user.profile.name = 'Grace'
  expect(seen).toEqual([])
  state.value.user.profile = {
    name: 'Lin',
  }
  stop()
  expect(seen).toEqual(['Lin'])
})

test('immediate and deep options work together and callback reads stay untracked', () => {
  const state = reactive({
    nested: {
      count: 0,
    },
  })
  const unrelated = reactive(0)
  const previousValues: Array<unknown> = []
  const stop = watch(
    state,
    (_value, previous) => {
      previousValues.push(previous)
      void unrelated.value
    },
    {
      immediate: true,
      deep: true,
    },
  )
  unrelated.value++
  state.value.nested.count++
  stop()
  expect(previousValues).toHaveLength(2)
  expect(previousValues[0]).toBeUndefined()
  expect(previousValues[1]).toBe(state.value)
})

test('existing scalar writes notify without allocating a changed-keys Set', () => {
  const count = reactive(0)
  const record = reactive({ count: 0 })
  const seen: number[] = []
  const stop = watch(() => seen.push(count.value + record.value.count))
  const NativeSet = globalThis.Set
  let allocations = 0
  globalThis.Set = new Proxy(NativeSet, {
    construct(target, args) {
      allocations++
      return Reflect.construct(target, args)
    },
  })
  try {
    count.value = 1
    count.value = 1
    record.value.count = 2
    batch(() => {
      count.value = 3
      record.value.count = 4
    })
    expect(allocations).toBe(0)
    expect(seen).toEqual([0, 1, 3, 7])
  } finally {
    globalThis.Set = NativeSet
    stop()
  }
})

test('scalar source writes respect custom receivers, accessors and frozen descriptors', () => {
  const state = reactive(1)
  const receiver = { value: 0 }
  expect(Reflect.set(state, 'value', 2, receiver)).toBe(true)
  expect(receiver.value).toBe(2)
  expect(state.value).toBe(1)

  let backing = 5
  Object.defineProperty(state, 'value', {
    configurable: true,
    get: () => backing,
    set: (value: number) => {
      backing = value * 2
    },
  })
  const seen: number[] = []
  const stop = watch(() => seen.push(state.value))
  state.value = 3
  expect(seen).toEqual([5, 6])
  stop()
  Object.defineProperty(state, 'value', { value: 6, writable: false, configurable: false })
  expect(Reflect.set(state, 'value', 7)).toBe(false)
  expect(state.value).toBe(6)
})

test('one subscriber needs no collection and promotion and demotion preserve order', () => {
  const count = reactive(0)
  const trace: string[] = []
  const NativeMap = globalThis.Map
  const NativeSet = globalThis.Set
  let allocations = 0
  globalThis.Map = new Proxy(NativeMap, {
    construct(target, args) {
      allocations++
      return Reflect.construct(target, args)
    },
  })
  globalThis.Set = new Proxy(NativeSet, {
    construct(target, args) {
      allocations++
      return Reflect.construct(target, args)
    },
  })
  const stops: (() => void)[] = []
  try {
    const first = watch(() => trace.push(`a${count.value}`))
    stops.push(first)
    expect(allocations).toBe(0)
    const second = watch(() => trace.push(`b${count.value}`))
    stops.push(second)
    expect(allocations).toBe(1)
    const third = watch(() => trace.push(`c${count.value}`))
    stops.push(third)
    expect(allocations).toBe(1)
    count.value = 1
    second()
    first()
    count.value = 2
    stops.push(watch(() => trace.push(`d${count.value}`)))
    expect(allocations).toBe(2)
    batch(() => {
      count.value = 3
      count.value = 4
    })
    expect(trace).toEqual(['a0', 'b0', 'c0', 'a1', 'b1', 'c1', 'c2', 'd2', 'c4', 'd4'])
  } finally {
    globalThis.Map = NativeMap
    globalThis.Set = NativeSet
    for (const stop of stops) stop()
  }
})

test('one tracked property needs no Map and observing a second property preserves dependencies', () => {
  const record = reactive({ first: 1, second: 2 }).value
  const NativeMap = globalThis.Map
  let allocations = 0
  globalThis.Map = new Proxy(NativeMap, {
    construct(target, args) {
      allocations++
      return Reflect.construct(target, args)
    },
  })
  const seen: number[] = []
  const stops: (() => void)[] = []
  try {
    stops.push(watch(() => seen.push(record.first)))
    expect(allocations).toBe(0)
    stops.push(watch(() => seen.push(record.second)))
    expect(allocations).toBe(1)
    record.first = 3
    record.second = 4
    expect(seen).toEqual([1, 2, 3, 4])
  } finally {
    globalThis.Map = NativeMap
    for (const stop of stops) stop()
  }
})

test('array truncation invalidates the sole tracked index and preserves the subscription', () => {
  const items = reactive<number[]>([1, 2, 3]).value
  const seen: (number | undefined)[] = []
  const stop = watch(() => seen.push(items[2]))
  try {
    items.length = 1
    items[2] = 4
    expect(seen).toEqual([3, undefined, 4])
  } finally {
    stop()
  }
})

test('weak derived subscriptions survive promotion and demotion alongside ordinary effects', () => {
  const count = reactive(1)
  const doubled = reactive(() => count.value * 2)
  const seen: number[] = []
  const stopDirect = watch(() => seen.push(count.value))
  const stopDerived = watch(() => seen.push(doubled.value))
  try {
    count.value = 2
    stopDirect()
    count.value = 3
    expect(doubled.value).toBe(6)
    expect(seen).toEqual([1, 2, 2, 4, 6])
    stopDerived()
    count.value = 4
    expect(doubled.value).toBe(8)
    expect(seen).toEqual([1, 2, 2, 4, 6])
  } finally {
    stopDirect()
    stopDerived()
  }
})

test('a directly flushed effect preserves order of cascading queued work', () => {
  const start = reactive(0)
  const left = reactive(0)
  const right = reactive(0)
  const tail = reactive(0)
  const order: string[] = []
  const stop = watch(() => {
    const value = start.value
    if (value) {
      order.push('start')
      left.value = value
      right.value = value
    }
  })
  const stops = [
    stop,
    watch(() => {
      const value = left.value
      if (value) {
        order.push('left')
        tail.value = value
      }
    }),
    watch(() => {
      if (right.value) order.push('right')
    }),
    watch(() => {
      if (tail.value) order.push('tail')
    }),
  ]
  try {
    start.value = 1
    expect(order).toEqual(['start', 'left', 'right', 'tail'])
    batch(() => {
      start.value = 2
      stop()
    })
    expect(order).toEqual(['start', 'left', 'right', 'tail'])
  } finally {
    for (const dispose of stops) dispose()
  }
})

test('updating one already-observed scalar uses no Set operations in the scheduler', () => {
  const count = reactive(0)
  let seen = 0
  const stop = watch(() => {
    seen = count.value
  })
  const add = Set.prototype.add
  const remove = Set.prototype.delete
  let operations = 0
  Set.prototype.add = function <T>(this: Set<T>, value: T): Set<T> {
    operations++
    add.call(this, value)
    return this
  }
  Set.prototype.delete = function <T>(this: Set<T>, value: T): boolean {
    operations++
    return remove.call(this, value)
  }
  try {
    count.value = 1
  } finally {
    Set.prototype.add = add
    Set.prototype.delete = remove
    stop()
  }
  expect(seen).toBe(1)
  expect(operations).toBe(0)
})

test('replacing one dependency preserves the remaining shared subscriptions', () => {
  const selector = reactive(true)
  const left = reactive(1)
  const right = reactive(2)
  const suffix = Array.from({ length: 20 }, () => reactive(1))
  const stops = suffix.map((value) =>
    watch(() => {
      void value.value
    }),
  )
  const seen: number[] = []
  stops.push(
    watch(() => {
      const first = selector.value ? left.value : right.value
      seen.push(suffix.reduce((sum, value) => sum + value.value, first))
    }),
  )
  const nativeAdd = Map.prototype.set
  const nativeDelete = Map.prototype.delete
  let operations = 0
  Map.prototype.set = function <K, V>(this: Map<K, V>, key: K, value: V): Map<K, V> {
    operations++
    nativeAdd.call(this, key, value)
    return this
  }
  Map.prototype.delete = function <K, V>(this: Map<K, V>, value: K): boolean {
    operations++
    return nativeDelete.call(this, value)
  }
  try {
    try {
      selector.value = false
    } finally {
      Map.prototype.set = nativeAdd
      Map.prototype.delete = nativeDelete
    }
    expect(operations).toBe(0)
    left.value = 10
    right.value = 3
    const last = suffix[suffix.length - 1]
    if (!last) throw new Error('Missing suffix')
    last.value = 2
    expect(seen).toEqual([21, 22, 23, 24])
  } finally {
    for (const stop of stops) stop()
  }
})

test('permuting shared dependencies keeps subscriptions and removes only stale reads', () => {
  const phase = reactive(0)
  const a = reactive(1)
  const b = reactive(2)
  const c = reactive(3)
  const d = reactive(4)
  const seen: number[] = []
  const stop = watch(() => {
    const order = phase.value === 0 ? [a, b, c] : phase.value === 1 ? [c, a, b, c] : [b, d]
    seen.push(order.reduce((total, ref) => total + ref.value, 0))
  })
  const others = [a, b, c].map((ref) =>
    watch(() => {
      void ref.value
    }),
  )
  const remove = Map.prototype.delete
  let removals = 0
  try {
    Map.prototype.delete = function <K, V>(this: Map<K, V>, value: K): boolean {
      removals++
      return remove.call(this, value)
    }
    try {
      phase.value = 1
    } finally {
      Map.prototype.delete = remove
    }
    expect(removals).toBe(0)
    phase.value = 2
    a.value++
    c.value++
    d.value++
    b.value++
    expect(seen).toEqual([6, 9, 6, 7, 8])
  } finally {
    stop()
    for (const dispose of others) dispose()
  }
})

test('reordered reads stay local to nested effects and clean up after errors and disposal', () => {
  const phase = reactive(0)
  const a = reactive(1)
  const b = reactive(2)
  const c = reactive(3)
  const derived = reactive(() => (phase.value === 0 ? a.value + b.value : b.value + a.value))
  let calls = 0
  const stop = watch(() => {
    calls++
    if (phase.value === 0) {
      void a.value
      void b.value
      void c.value
      void derived.value
      return
    }
    void b.value
    void derived.value
    if (phase.value === 1) throw new Error('partial read')
    void a.value
    if (phase.value === 3) stop()
  })
  try {
    expect(() => {
      phase.value = 1
    }).toThrow('partial read')
    c.value++
    expect(calls).toBe(2)
    phase.value = 2
    b.value++
    a.value++
    expect(calls).toBe(5)
    phase.value = 3
    a.value++
    b.value++
    expect(calls).toBe(6)
  } finally {
    stop()
  }
})

test('shared dependencies preserve each effect position across swaps and demotion', () => {
  const reverse = reactive(false)
  const a = reactive(1)
  const b = reactive(2)
  const c = reactive(3)
  const seen: string[] = []
  const stop = watch(() => {
    const order = reverse.value ? [c, b, a, c] : [a, b, c, a]
    seen.push(order.map((ref) => ref.value).join(''))
  })
  const other = watch(() => {
    void b.value
    void a.value
    void c.value
  })
  try {
    reverse.value = true
    other()
    reverse.value = false
    a.value = 4
    reverse.value = true
    c.value = 5
    expect(seen).toEqual(['1231', '3213', '1231', '4234', '3243', '5245'])
  } finally {
    other()
    stop()
  }
})
