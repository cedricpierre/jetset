import { createMapping, type Mapped } from './mapping.js'

/** Jetset's single reactive primitive. All values use `.value`. */
export interface Reactive<T> {
  value: T
}
export type Value<T> = T | Reactive<T> | (() => T)

type FieldBinding<T> = Reactive<T> & RecordBindings<T>
type RecordBindings<T> =
  T extends Record<string, unknown>
    ? { readonly [K in Exclude<keyof T, 'value'>]: FieldBinding<T[K]> }
    : unknown

// Mapped plain records expose bindable fields; other values retain their native shape.
type Row<T> = T extends readonly unknown[]
  ? T
  : T extends object
    ? Extract<T[keyof T], (...args: never[]) => unknown> extends never
      ? { [K in keyof T]: T[K] | FieldBinding<T[K]> }
      : T
    : T
type ReactiveProperties<T> = T extends readonly unknown[]
  ? {
      map<R>(create: (item: Row<T[number]>, index: Readonly<Reactive<number>>) => R): Mapped<R>
    }
  : RecordBindings<T>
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
let batchDepth = 0
let flushing = false
const pending = new Set<Effect>()
const MAX_UPDATES_PER_FLUSH = 100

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
function flush(): void {
  if (batchDepth || flushing || !pending.size) return
  flushing = true
  const updates = new Map<Effect, number>()
  let failure:
    | {
        error: unknown
      }
    | undefined
  try {
    while (pending.size) {
      // Remove only the effect about to run, so cascading writes deduplicate pending effects.
      const observer = pending.values().next().value
      if (!observer) break
      pending.delete(observer)
      if (!observer.active) continue
      const count = (updates.get(observer) ?? 0) + 1
      if (count > MAX_UPDATES_PER_FLUSH) {
        pending.clear()
        throw new Error('Reactive update cycle detected')
      }
      updates.set(observer, count)
      try {
        observer.run()
      } catch (error) {
        failure ??= {
          error,
        }
      }
    }
  } finally {
    flushing = false
  }
  if (failure) throw failure.error
}

function trigger(target: object, keys: Iterable<PropertyKey>): void {
  const tracked = dependencies.get(target)
  if (!tracked) return
  for (const key of keys) {
    for (const effect of tracked.get(key) ?? []) {
      if (effect.active && !effect.running) pending.add(effect)
    }
  }
  flush()
}

function untracked<T>(fn: () => T): T {
  const previous = active
  active = undefined
  try {
    return fn()
  } finally {
    active = previous
  }
}

function arrayIndex(key: PropertyKey): number | undefined {
  if (typeof key !== 'string') return undefined
  const index = Number(key)
  return Number.isInteger(index) && index >= 0 && index < 2 ** 32 - 1 && String(index) === key
    ? index
    : undefined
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
      const previous = active
      active = observer
      try {
        fn()
      } finally {
        active = previous
        observer.running = false
      }
    },
  }
  const dispose = () => {
    observer.active = false
    pending.delete(observer)
    clear(observer)
  }
  try {
    observer.run()
  } catch (error) {
    dispose()
    throw error
  }
  return dispose
}
function isPlainRecord(value: unknown): value is Record<PropertyKey, unknown> {
  if (value === null || typeof value !== 'object') return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

function proxify<T>(value: T): T {
  if (value === null || typeof value !== 'object') return value
  if (raw.has(value) || roots.has(value)) return value
  // Non-plain objects (including collections and class instances) retain native identity.
  if (!Array.isArray(value) && !isPlainRecord(value)) return value
  const existing = proxies.get(value)
  if (existing) return existing as T
  const proxy = new Proxy(value, {
    get(target, key, receiver) {
      // Proxy invariants require returning the exact value of a frozen data property.
      const descriptor = Object.getOwnPropertyDescriptor(target, key)
      if (descriptor && !descriptor.configurable && 'value' in descriptor && !descriptor.writable) {
        track(target, key)
        return descriptor.value
      }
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
      const oldLength = Array.isArray(target) ? target.length : undefined
      const unwrapped =
        value !== null && typeof value === 'object' ? (raw.get(value) ?? value) : value
      const result = Reflect.set(target, key, unwrapped, receiver)
      const added = !existed && Object.hasOwn(target, key)
      const changed = !Object.is(previous, Reflect.get(target, key, receiver))
      const keys = new Set<PropertyKey>()
      if (result && (added || changed)) keys.add(key)
      if (added) keys.add(ITERATE)

      if (Array.isArray(target) && oldLength !== undefined && target.length !== oldLength) {
        keys.add('length')
        if (target.length < oldLength) {
          keys.add(ITERATE)
          // Shrinking length removes indices without going through deleteProperty.
          for (const trackedKey of dependencies.get(target)?.keys() ?? []) {
            const index = arrayIndex(trackedKey)
            if (index !== undefined && index >= target.length && index < oldLength) {
              keys.add(trackedKey)
            }
          }
        }
      }
      if (keys.size) trigger(target, keys)
      return result
    },
    deleteProperty(target, key) {
      const existed = Object.hasOwn(target, key)
      const result = Reflect.deleteProperty(target, key)
      if (result && existed)
        trigger(target, [
          key,
          ITERATE,
        ])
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
const rows = new WeakMap<object, object>()

function rowView(item: unknown): unknown {
  if (!item || typeof item !== 'object' || !raw.has(item) || roots.has(item) || Array.isArray(item))
    return item
  const cached = rows.get(item)
  if (cached) return cached
  const refs = new Map<PropertyKey, Reactive<unknown>>()
  const source = {
    value: item as Record<PropertyKey, unknown>,
  }
  const view = new Proxy(source.value, {
    get(target, key, receiver) {
      const field = Object.getOwnPropertyDescriptor(target, key)
      if (!field || (!field.configurable && !field.writable)) {
        return Reflect.get(target, key, receiver)
      }
      let ref = refs.get(key)
      if (!ref) {
        ref = createFieldBinding(source, key)
        refs.set(key, ref)
      }
      return ref
    },
    set(target, key, value) {
      return Reflect.set(target, key, isReactive(value) ? value.value : value)
    },
  })
  rows.set(item, view)
  // If a row is written back into an array, retain its underlying object identity.
  raw.set(view, raw.get(item) ?? item)
  return view
}

function arrayView(
  source: Reactive<readonly unknown[]>,
): Reactive<readonly unknown[]> & ReactiveProperties<readonly unknown[]> {
  return {
    get value() {
      return source.value
    },
    set value(value) {
      source.value = value
    },
    map<R>(create: (item: unknown, index: Readonly<Reactive<number>>) => R): Mapped<R> {
      return createMapping(
        () => source.value,
        (item, index) => create(rowView(item), index),
      )
    },
  }
}

/** Use `.value` for the whole value, or access a plain object's fields as writable refs. */
export function reactive<T>(value: T): Reactive<T> & ReactiveProperties<T> {
  const source = proxify({
    value,
  })
  let result: Reactive<T> = source
  if (Array.isArray(value)) {
    result = arrayView(source as Reactive<readonly unknown[]>) as unknown as Reactive<T>
  } else if (isPlainRecord(value)) {
    result = withFieldBindings(source)
  }
  roots.add(result)
  return result as Reactive<T> & ReactiveProperties<T>
}

function withFieldBindings<T>(source: Reactive<T>): Reactive<T> {
  const refs = new Map<PropertyKey, Reactive<unknown>>()
  return new Proxy(source, {
    get(target, key, receiver) {
      if (key === 'value') return Reflect.get(target, key, receiver)
      const existing = refs.get(key)
      if (existing) return existing
      const fields = source.value
      if (isPlainRecord(fields) && Object.hasOwn(fields, key)) {
        const ref = createFieldBinding(source as Reactive<Record<PropertyKey, unknown>>, key)
        refs.set(key, ref)
        return ref
      }
      return Reflect.get(target, key, receiver)
    },
  })
}

function createFieldBinding(source: Reactive<Record<PropertyKey, unknown>>, key: PropertyKey) {
  const ref = withFieldBindings({
    get value() {
      return source.value[key]
    },
    set value(value: unknown) {
      source.value[key] = value
    },
  })
  roots.add(ref)
  return ref
}
export function isReactive(value: unknown): value is Reactive<unknown> {
  return typeof value === 'object' && value !== null && roots.has(value)
}
/** Recursively collect nested plain-object and array dependencies. */
function traverse(value: unknown, seen = new WeakMap<object, number>(), depth = Infinity): void {
  if (value === null || typeof value !== 'object' || depth <= 0) return
  // Only proxies owned by Jetset expose trackable nested properties.
  if (!raw.has(value)) return
  // Shared objects may first be reached through a longer path with less depth remaining.
  if ((seen.get(value) ?? 0) >= depth) return
  seen.set(value, depth)
  for (const key of Reflect.ownKeys(value)) {
    traverse(Reflect.get(value, key), seen, depth - 1)
  }
}

export interface WatchOptions {
  immediate?: boolean
  /** Track nested changes. A number limits the traversal depth (Vue 3.5 style). */
  deep?: boolean | number
}

export function watch(callback: () => void): () => void
export function watch<T>(
  source: Reactive<T> | (() => T),
  callback: (value: T, previous: T | undefined) => void,
  options?: WatchOptions,
): () => void
export function watch<T>(
  source: (() => void) | Reactive<T> | (() => T),
  callback?: (value: T, previous: T | undefined) => void,
  options: WatchOptions = {},
): () => void {
  if (!callback) return observe(source as () => void)
  const read = isReactive(source) ? () => source.value as T : (source as () => T)
  const depth =
    options.deep === true
      ? Infinity
      : options.deep === false || options.deep === undefined
        ? 0
        : Math.max(0, options.deep)
  let initialized = false
  let previous!: T
  return observe(() => {
    const value = read()
    if (depth > 0) traverse(value, new WeakMap(), depth)
    if (initialized) {
      if (depth > 0 || !Object.is(value, previous)) {
        const old = previous
        previous = value
        untracked(() => callback(value, old))
      }
    } else {
      initialized = true
      previous = value
      if (options.immediate) untracked(() => callback(value, undefined))
    }
  })
}
/** Apply a static value once or track a reactive ref or getter until disposed. */
export function watchValue<T>(value: Value<T>, apply: (next: T) => void): (() => void) | undefined {
  if (isReactive(value)) return watch(() => apply(value.value as T))
  if (typeof value === 'function') return watch(() => apply((value as () => T)()))
  apply(value as T)
  return undefined
}

/** Deduplicate dependents while performing multiple related mutations. */
export function batch<T>(fn: () => T): T {
  batchDepth++
  try {
    return fn()
  } finally {
    batchDepth--
    flush()
  }
}
