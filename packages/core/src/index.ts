/** Jetset's single reactive primitive. All values use `.value`. */
export interface Reactive<T> {
  value: T
}
type ReactiveProperties<T> =
  T extends Record<string, unknown>
    ? { readonly [K in Exclude<keyof T, 'value'>]: Reactive<T[K]> }
    : unknown
const roots = new WeakSet<object>()
const proxies = new WeakMap<object, object>()
const raw = new WeakMap<object, object>()
const dependencies = new WeakMap<object, Map<PropertyKey, Set<Effect>>>()
const ITERATE = Symbol('iterate')
const MUTATIONS = new Set([
  'push',
  'pop',
  'shift',
  'unshift',
  'splice',
  'sort',
  'reverse',
  'copyWithin',
  'fill',
])
type Effect = {
  active: boolean
  running: boolean
  deps: Set<Set<Effect>>
  run(): void
}
let active: Effect | undefined
const stack: Effect[] = []
let batchDepth = 0
const pending = new Set<Effect>()

function clear(effect: Effect): void {
  for (const dep of effect.deps) dep.delete(effect)
  effect.deps.clear()
}
function track(target: object, key: PropertyKey): void {
  if (!active?.active) return
  let keys = dependencies.get(target)
  if (!keys) {
    keys = new Map()
    dependencies.set(target, keys)
  }
  let observers = keys.get(key)
  if (!observers) {
    observers = new Set()
    keys.set(key, observers)
  }
  if (!observers.has(active)) {
    observers.add(active)
    active.deps.add(observers)
  }
}
function trigger(target: object, key: PropertyKey, iterate = false): void {
  const keys = dependencies.get(target)
  if (!keys) return
  const queue = new Set(keys.get(key))
  if (iterate) for (const effect of keys.get(ITERATE) ?? []) queue.add(effect)
  for (const effect of queue) {
    if (!effect.active || effect === active) continue
    if (batchDepth) pending.add(effect)
    else effect.run()
  }
}
function observe(fn: () => void): () => void {
  const observer: Effect = {
    active: true,
    running: false,
    deps: new Set(),
    run() {
      if (!observer.active || observer.running) return
      clear(observer)
      observer.running = true
      stack.push(observer)
      active = observer
      try {
        fn()
      } finally {
        stack.pop()
        active = stack.at(-1)
        observer.running = false
      }
    },
  }
  observer.run()
  return () => {
    observer.active = false
    pending.delete(observer)
    clear(observer)
  }
}
function proxify<T>(value: T): T {
  if (value === null || typeof value !== 'object') return value
  if (raw.has(value) || roots.has(value)) return value
  if (
    value instanceof Date ||
    value instanceof RegExp ||
    value instanceof Map ||
    value instanceof Set ||
    value instanceof Promise
  )
    return value
  const existing = proxies.get(value)
  if (existing) return existing as T
  const proxy = new Proxy(value, {
    get(target, key, receiver) {
      if (Array.isArray(target) && typeof key === 'string' && MUTATIONS.has(key)) {
        const mutation = Reflect.get(target, key, receiver) as (...args: unknown[]) => unknown
        return (...args: unknown[]) => batch(() => Reflect.apply(mutation, receiver, args))
      }
      const result = Reflect.get(target, key, receiver)
      track(target, key)
      return proxify(result)
    },
    set(target, key, value, receiver) {
      const existed = Object.hasOwn(target, key)
      const previous = Reflect.get(target, key, receiver)
      const unwrapped =
        value !== null && typeof value === 'object' ? (raw.get(value) ?? value) : value
      const result = Reflect.set(target, key, unwrapped, receiver)
      if (result && !Object.is(previous, unwrapped)) {
        trigger(target, key, !existed)
        if (Array.isArray(target) && key !== 'length') trigger(target, 'length')
      }
      return result
    },
    deleteProperty(target, key) {
      const existed = Object.hasOwn(target, key)
      const result = Reflect.deleteProperty(target, key)
      if (result && existed) trigger(target, key, true)
      return result
    },
    ownKeys(target) {
      track(target, ITERATE)
      return Reflect.ownKeys(target)
    },
    has(target, key) {
      track(target, key)
      return Reflect.has(target, key)
    },
  })
  proxies.set(value, proxy)
  raw.set(proxy, value)
  return proxy
}
/** Use `.value` for the whole value, or access a plain object's fields as writable refs. */
export function reactive<T>(value: T): Reactive<T> & ReactiveProperties<T> {
  const source = proxify({
    value,
  })
  let result: Reactive<T> = source
  if (value !== null && typeof value === 'object') {
    const prototype = Object.getPrototypeOf(value)
    if (prototype === Object.prototype || prototype === null) {
      const state = source as Reactive<Record<PropertyKey, unknown>>
      const refs = new Map<PropertyKey, Reactive<unknown>>()
      result = new Proxy(source, {
        get(target, key, receiver) {
          if (key !== 'value') {
            const existing = refs.get(key)
            if (existing) return existing
            const fields = state.value
            if (fields != null && Object.hasOwn(fields, key)) {
              const ref = toRef(state, key)
              refs.set(key, ref)
              return ref
            }
          }
          return Reflect.get(target, key, receiver)
        },
      })
    }
  }
  roots.add(result)
  return result as Reactive<T> & ReactiveProperties<T>
}
/** Expose a property of a reactive object as a writable `.value` binding. */
export function toRef<T extends object, K extends keyof T>(
  source: Reactive<T>,
  key: K,
): Reactive<T[K]> {
  const ref = {
    get value() {
      return source.value[key]
    },
    set value(value: T[K]) {
      source.value[key] = value
    },
  }
  roots.add(ref)
  return ref
}
export function isReactive(value: unknown): value is Reactive<unknown> {
  return typeof value === 'object' && value !== null && roots.has(value)
}
export function watch(callback: () => void): () => void
export function watch<T>(
  source: Reactive<T> | (() => T),
  callback: (value: T, previous: T) => void,
  options?: {
    immediate?: boolean
  },
): () => void
export function watch<T>(
  source: (() => void) | Reactive<T> | (() => T),
  callback?: (value: T, previous: T) => void,
  options: {
    immediate?: boolean
  } = {},
): () => void {
  if (!callback) return observe(source as () => void)
  const read = isReactive(source) ? () => source.value as T : (source as () => T)
  let initialized = false
  let previous!: T
  return observe(() => {
    const value = read()
    if (initialized) {
      if (!Object.is(value, previous)) {
        const old = previous
        previous = value
        callback(value, old)
      }
    } else {
      initialized = true
      previous = value
      if (options.immediate) callback(value, value)
    }
  })
}
/** Deduplicate dependents while performing multiple related mutations. */
export function batch<T>(fn: () => T): T {
  batchDepth++
  try {
    return fn()
  } finally {
    if (--batchDepth === 0) {
      while (pending.size) {
        const queue = [
          ...pending,
        ]
        pending.clear()
        for (const observer of queue) if (observer.active) observer.run()
      }
    }
  }
}
