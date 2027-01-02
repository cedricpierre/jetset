import { type MappingCursor, markEdit, readEdits } from './array-edits.js'
import { createMapping, type KeySelector, type Mapped, type MappingKey } from './mapping.js'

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
type ArrayMapping<T extends readonly unknown[]> = {
  map<R>(
    create: (item: Row<T[number]>, index: Readonly<Reactive<number>>) => R,
    key?: KeySelector<T[number]>,
  ): Mapped<R>
}
type ReactiveProperties<T> = T extends readonly unknown[] ? ArrayMapping<T> : RecordBindings<T>
type DerivedReactive<T> = Readonly<Reactive<T>> &
  (T extends readonly unknown[] ? ArrayMapping<T> : unknown)
const reactiveRefs = new WeakSet<object>()
const readonlyRefs = new WeakSet<object>()
const proxies = new WeakMap<object, object>()
const raw = new WeakMap<object, object>()
const dependencies = new WeakMap<object, Dependency | Map<PropertyKey, Dependency>>()
const ITERATE = Symbol('iterate')
const ARRAY_ITEMS = Symbol('array items')
const nativeForEach = Array.prototype.forEach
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
type Subscription = Effect | WeakRef<Effect>
/** Store one property and one subscriber directly. Promote each collection only when needed. */
class Dependency {
  constructor(readonly key: PropertyKey) {}

  single: Subscription | undefined
  position = 0
  multiple: Map<Subscription, number> | undefined

  get(key: PropertyKey): Dependency | undefined {
    return this.key === key ? this : undefined
  }

  keys(): readonly PropertyKey[] {
    return [this.key]
  }

  // Each position belongs to one subscription, even when effects share a property.
  positionOf(subscription: Subscription): number | undefined {
    return this.single === subscription ? this.position : this.multiple?.get(subscription)
  }

  setPosition(subscription: Subscription, position: number): void {
    const { multiple, single } = this
    if (multiple) multiple.set(subscription, position)
    else if (single === undefined || single === subscription) {
      this.single = subscription
      this.position = position
    } else {
      this.multiple = new Map([
        [single, this.position],
        [subscription, position],
      ])
      this.single = undefined
    }
  }

  delete(subscription: Subscription): void {
    const { multiple } = this
    if (multiple) {
      if (multiple.delete(subscription) && multiple.size === 1) {
        const remaining = multiple.entries().next().value
        if (remaining) [this.single, this.position] = remaining
        this.multiple = undefined
      }
    } else if (this.single === subscription) this.single = undefined
  }
}
type Effect = {
  active: boolean
  running: boolean
  cursor: number
  lastFlush: number
  runs: number
  deps: Dependency[]
  invalidate: (() => void) | undefined
  fn: () => void
}
// Derived references have no explicit disposal API. Sources must not retain an
// otherwise unreachable derived reference, its getter or its cached value.
const weakSubscriptions = new WeakMap<Effect, WeakRef<Effect>>()
const derivedFinalizer = new FinalizationRegistry<{
  subscription: WeakRef<Effect>
  deps: Dependency[]
}>(({ subscription, deps }) => {
  for (const dep of deps) dep.delete(subscription)
})
let active: Effect | undefined
let batchDepth = 0
let flushing = false
let flushId = 0
const pending = new Set<Effect>()
const MAX_UPDATES_PER_FLUSH = 100

// Keep the prefix read in the same order. Only disconnect the unused suffix.
function trim(effect: Effect, keep: number): void {
  const { deps } = effect
  if (deps.length <= keep) return
  const subscription = weakSubscriptions.get(effect) ?? effect
  for (let i = keep; i < deps.length; i++) deps[i]?.delete(subscription)
  deps.length = keep
}
function track(target: object, key: PropertyKey): void {
  if (!active?.active) return
  const keys = dependencies.get(target)
  let observers = keys?.get(key)
  if (!observers) {
    observers = new Dependency(key)
    if (keys instanceof Dependency) {
      dependencies.set(
        target,
        new Map([
          [keys.key, keys],
          [key, observers],
        ]),
      )
    } else if (keys) keys.set(key, observers)
    else dependencies.set(target, observers)
  }
  const { deps, cursor } = active
  if (deps[cursor] === observers) {
    active.cursor++
    return
  }
  if (cursor && deps[cursor - 1] === observers) return
  const subscription = weakSubscriptions.get(active) ?? active
  const position = observers.positionOf(subscription)
  if (position !== undefined && position < cursor) return
  const displaced = deps[cursor]
  if (displaced) {
    if (position === undefined) displaced.delete(subscription)
    else {
      // Swap dependencies in place, keeping both subscriptions live.
      deps[position] = displaced
      displaced.setPosition(subscription, position)
    }
  }
  observers.setPosition(subscription, cursor)
  deps[cursor] = observers
  active.cursor++
}
function flush(first?: Effect): void {
  if (batchDepth || flushing || (!first && !pending.size)) return
  flushing = true
  flushId++
  let failure:
    | {
        error: unknown
      }
    | undefined
  try {
    // A sole ordinary effect can run without entering the pending Set.
    if (first) {
      first.runs = 1
      first.lastFlush = flushId
      try {
        runEffect(first)
      } catch (error) {
        failure = { error }
      }
    }
    // A live Set iterator also visits effects enqueued by cascading writes.
    if (pending.size) {
      for (const observer of pending) {
        pending.delete(observer)
        if (!observer.active) continue
        observer.runs = observer.lastFlush === flushId ? observer.runs + 1 : 1
        observer.lastFlush = flushId
        if (observer.runs > MAX_UPDATES_PER_FLUSH) {
          pending.clear()
          throw new Error('Reactive update cycle detected')
        }
        try {
          runEffect(observer)
        } catch (error) {
          failure ??= {
            error,
          }
        }
      }
    }
  } finally {
    flushing = false
  }
  if (failure) throw failure.error
}

// Invalidate the entire derived graph before flushing any ordinary effects.
// Derived reads inside a batch must also see the latest values.
function notifySubscription(dependency: Dependency, subscription: Subscription): void {
  const effect = subscription instanceof WeakRef ? subscription.deref() : subscription
  if (!effect) {
    dependency.delete(subscription)
    return
  }
  if (!effect.active || effect.running) return
  if (effect.invalidate) effect.invalidate()
  else pending.add(effect)
}

function notifySubscribers(dependency: Dependency): void {
  const { multiple, single } = dependency
  if (multiple) {
    for (const subscription of multiple.keys()) notifySubscription(dependency, subscription)
  } else if (single) notifySubscription(dependency, single)
}

function notify(target: object, keys: Iterable<PropertyKey>): void {
  const tracked = dependencies.get(target)
  if (!tracked) return
  for (const key of keys) {
    const subscribers = tracked.get(key)
    if (subscribers) notifySubscribers(subscribers)
  }
}

function trigger(target: object, keys: Iterable<PropertyKey>): void {
  notify(target, keys)
  flush()
}

function triggerKey(target: object, key: PropertyKey): void {
  const subscribers = dependencies.get(target)?.get(key)
  if (!batchDepth && !flushing && !pending.size) {
    const single = subscribers?.single
    if (
      single &&
      !(single instanceof WeakRef) &&
      !single.invalidate &&
      single.active &&
      !single.running
    ) {
      flush(single)
      return
    }
  }
  if (subscribers) notifySubscribers(subscribers)
  flush()
}

/** @internal Run DOM work without collecting dependencies for its caller. */
export function untracked<T>(fn: () => T): T {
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

function createEffect(fn: () => void, invalidate?: () => void): Effect {
  return {
    active: true,
    running: false,
    deps: [],
    cursor: 0,
    lastFlush: 0,
    runs: 0,
    invalidate,
    fn,
  }
}

function runEffect(observer: Effect): void {
  if (!observer.active || observer.running) return
  observer.cursor = 0
  observer.running = true
  const previous = active
  active = observer
  try {
    const { fn } = observer
    fn()
  } finally {
    active = previous
    observer.running = false
    trim(observer, observer.cursor)
  }
}

function observe(fn: () => void): () => void {
  const observer = createEffect(fn)
  const dispose = () => {
    observer.active = false
    pending.delete(observer)
    trim(observer, 0)
  }
  try {
    runEffect(observer)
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

const reactiveHandler: ProxyHandler<object> = {
  get(target, key, receiver) {
    const result = Reflect.get(target, key, receiver)
    const mutation = Array.isArray(target) && typeof key === 'string' && MUTATIONS.has(key)
    // Only transformed results need the frozen-property invariant check.
    if (!mutation && (result === null || typeof result !== 'object')) {
      track(target, key)
      return result
    }
    const descriptor = Object.getOwnPropertyDescriptor(target, key)
    if (descriptor && !descriptor.configurable && 'value' in descriptor && !descriptor.writable) {
      track(target, key)
      return descriptor.value
    }
    if (mutation) {
      return (...args: unknown[]) =>
        batch(() => Reflect.apply(result as (...args: unknown[]) => unknown, receiver, args))
    }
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
    if (oldLength === undefined && !added) {
      if (result && changed) triggerKey(target, key)
      return result
    }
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
    if (keys.size && oldLength !== undefined && Array.isArray(target)) {
      const index = arrayIndex(key)
      if (index !== undefined || key === 'length' || target.length !== oldLength) {
        markEdit(target, index ?? Math.min(oldLength, target.length))
        keys.add(ARRAY_ITEMS)
      }
    }
    if (keys.size) trigger(target, keys)
    return result
  },
  deleteProperty(target, key) {
    const existed = Object.hasOwn(target, key)
    const result = Reflect.deleteProperty(target, key)
    if (result && existed) {
      const keys = [key, ITERATE]
      const index = Array.isArray(target) ? arrayIndex(key) : undefined
      if (index !== undefined) {
        markEdit(target, index)
        keys.push(ARRAY_ITEMS)
      }
      trigger(target, keys)
    }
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
}

function proxify<T>(value: T): T {
  if (value === null || typeof value !== 'object') return value
  if (raw.has(value) || reactiveRefs.has(value)) return value
  // Non-plain objects (including collections and class instances) retain native identity.
  if (!Array.isArray(value) && !isPlainRecord(value)) return value
  const existing = proxies.get(value)
  if (existing) return existing as T
  const proxy = new Proxy(value, reactiveHandler) as T & object
  proxies.set(value, proxy)
  raw.set(proxy, value)
  return proxy
}
/** Internal list enumeration tracks one array-structure dependency instead of
 * subscribing to each index twice (has/get). Key selectors still track their own reads. */
export function forEachMappedItem<T>(
  items: readonly T[],
  visit: (item: T, index: number) => void,
  trackEdits: boolean,
  cursor?: MappingCursor,
  retained?: readonly { item: T }[],
): { prefix: number; cursor: MappingCursor | undefined } {
  const target = raw.get(items)
  const forEach = items.forEach
  if (!Array.isArray(target) || forEach !== nativeForEach) {
    Reflect.apply(forEach, items, [visit])
    return { prefix: 0, cursor: undefined }
  }
  track(target, ARRAY_ITEMS)
  // Match native forEach: capture length once, skip holes, preserve accessors
  // and proxy invariants for fixed non-writable data properties.
  const length = Reflect.get(target, 'length', items) as number
  const change = trackEdits ? readEdits(items, target, length, cursor) : undefined
  const prefix = change?.prefix ?? 0
  let next = change?.cursor
  // Retained keyed rows still need their key dependencies tracked.
  if (retained) {
    for (let i = 0; i < prefix; i++) {
      const row = retained[i]
      if (row) visit(row.item, i)
    }
  }
  for (let index = prefix; index < length; index++) {
    const key = String(index)
    if (!Reflect.has(target, key)) {
      next = undefined
      continue
    }
    const descriptor = Object.getOwnPropertyDescriptor(target, key)
    if (!descriptor || !('value' in descriptor)) next = undefined
    const item =
      descriptor && !descriptor.configurable && 'value' in descriptor && !descriptor.writable
        ? descriptor.value
        : proxify(Reflect.get(target, key, items))
    visit(item as T, index)
  }
  return { prefix, cursor: next }
}

const rows = new WeakMap<object, object>()

function rowView(item: unknown): unknown {
  if (
    !item ||
    typeof item !== 'object' ||
    !raw.has(item) ||
    reactiveRefs.has(item) ||
    Array.isArray(item)
  )
    return item
  const cached = rows.get(item)
  if (cached) return cached
  let refs: Map<PropertyKey, Reactive<unknown>> | undefined
  const source = {
    value: item as Record<PropertyKey, unknown>,
  }
  const view = new Proxy(source.value, {
    get(target, key, receiver) {
      const field = Object.getOwnPropertyDescriptor(target, key)
      if (!field || (!field.configurable && !field.writable)) {
        return Reflect.get(target, key, receiver)
      }
      refs ??= new Map()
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

// A keyed record has a per-entry source, so captured field bindings and event
// handlers follow the latest record rather than the object passed to the factory.
function keyedRowView(item: Record<PropertyKey, unknown>) {
  const source = proxify({
    value: item,
  })
  let refs: Map<PropertyKey, Reactive<unknown>> | undefined
  const view = new Proxy(Object.create(null) as Record<PropertyKey, unknown>, {
    get(_target, key) {
      const current = source.value
      if (!Object.hasOwn(current, key)) return Reflect.get(current, key)
      refs ??= new Map()
      let ref = refs.get(key)
      if (!ref) {
        ref = createFieldBinding(source, key)
        refs.set(key, ref)
      }
      return ref
    },
    set(_target, key, value) {
      return Reflect.set(source.value, key, isReactive(value) ? value.value : value)
    },
    has(_target, key) {
      return Reflect.has(source.value, key)
    },
    ownKeys() {
      return Reflect.ownKeys(source.value)
    },
    getOwnPropertyDescriptor(_target, key) {
      const descriptor = Reflect.getOwnPropertyDescriptor(source.value, key)
      // The facade has no own fixed properties: the source can change.
      return (
        descriptor && {
          ...descriptor,
          configurable: true,
        }
      )
    },
    getPrototypeOf() {
      return Reflect.getPrototypeOf(source.value)
    },
    deleteProperty(_target, key) {
      return Reflect.deleteProperty(source.value, key)
    },
    defineProperty(_target, key, descriptor) {
      // Do not create a non-configurable property on the replaceable facade.
      return (
        descriptor.configurable === true && Reflect.defineProperty(source.value, key, descriptor)
      )
    },
    preventExtensions() {
      return false
    },
    setPrototypeOf() {
      return false
    },
  })
  raw.set(view, raw.get(item) ?? item)
  return {
    view,
    replace(next: unknown) {
      if (!isPlainRecord(next) || isReactive(next)) return false
      source.value = next
      raw.set(view, raw.get(next) ?? next)
      return true
    },
  }
}

function mapArray<R>(
  items: () => readonly unknown[],
  create: (item: unknown, index: Readonly<Reactive<number>>) => R,
  key?: MappingKey<unknown>,
): Mapped<R> {
  return createMapping(
    items,
    (item, index) => {
      if (key !== undefined && isPlainRecord(item) && !isReactive(item)) {
        const row = keyedRowView(item)
        return {
          content: create(row.view, index),
          replace: row.replace,
        }
      }
      // Native values and class instances are passed through as before. If a
      // new value has the same key but cannot be rebound, recreate its content.
      return {
        content: create(rowView(item), index),
      }
    },
    key,
  )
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
    map<R>(
      create: (item: unknown, index: Readonly<Reactive<number>>) => R,
      key?: MappingKey<unknown>,
    ): Mapped<R> {
      return mapArray(() => source.value, create, key)
    },
  }
}

function createDerived<T>(getter: () => T): DerivedReactive<T> {
  let dirty = true
  let failed = false
  let cached!: T
  const effect = createEffect(
    () => {
      try {
        cached = getter()
        dirty = false
        failed = false
      } catch (error) {
        // Retry on a subsequent read; the next dependency change must still
        // notify subscribers even though the previous evaluation failed.
        failed = true
        throw error
      }
    },
    () => {
      if (dirty && !failed) return
      dirty = true
      failed = false
      notify(result, ['value'])
    },
  )
  const result = Object.freeze({
    get value(): T {
      if (effect.running) throw new Error('Reactive derivation cycle detected')
      track(result, 'value')
      if (dirty) runEffect(effect)
      return cached
    },
    map<R>(
      create: (item: unknown, index: Readonly<Reactive<number>>) => R,
      key?: MappingKey<unknown>,
    ): Mapped<R> {
      return mapArray(
        () => {
          const items = result.value
          if (!Array.isArray(items)) throw new TypeError('Reactive mapping requires an array')
          return items
        },
        create,
        key,
      )
    },
  })
  const subscription = new WeakRef(effect)
  weakSubscriptions.set(effect, subscription)
  derivedFinalizer.register(effect, {
    subscription,
    deps: effect.deps,
  })
  reactiveRefs.add(result)
  readonlyRefs.add(result)
  return result as unknown as DerivedReactive<T>
}

export function reactive<T>(value: Reactive<T>): Reactive<T>
/** Create a lazy, cached, read-only reference derived from reactive reads. */
export function reactive<T>(getter: () => T): DerivedReactive<T>
/** Use `.value` for the whole value, or access a plain object's fields as writable refs. */
export function reactive<T>(value: T): Reactive<T> & ReactiveProperties<T>
export function reactive<T>(
  value: T | (() => T | Readonly<Reactive<T>>),
): (Reactive<T> & ReactiveProperties<T>) | DerivedReactive<T> | Readonly<Reactive<unknown>> {
  if (isReactive(value)) return value
  if (typeof value === 'function') return createDerived(value as () => T)
  return createWritable(value)
}

/** Internal writable-state factory, including function-valued store state. */
export function createWritable<T>(value: T): Reactive<T> & ReactiveProperties<T> {
  const source = proxify({
    value,
  })
  let result: Reactive<T> = source
  if (Array.isArray(value)) {
    result = arrayView(source as Reactive<readonly unknown[]>) as unknown as Reactive<T>
  } else if (isPlainRecord(value)) {
    result = withFieldBindings(source)
  }
  reactiveRefs.add(result)
  return result as Reactive<T> & ReactiveProperties<T>
}

function withFieldBindings<T>(source: Reactive<T>): Reactive<T> {
  let refs: Map<PropertyKey, Reactive<unknown>> | undefined
  return new Proxy(source, {
    get(target, key, receiver) {
      if (key === 'value') return Reflect.get(target, key, receiver)
      const existing = refs?.get(key)
      if (existing) return existing
      const fields = source.value
      if (isPlainRecord(fields) && Object.hasOwn(fields, key)) {
        refs ??= new Map()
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
  reactiveRefs.add(ref)
  return ref
}
export function isReactive(value: unknown): value is Readonly<Reactive<unknown>> {
  return typeof value === 'object' && value !== null && reactiveRefs.has(value)
}

/** @internal Whether a nested object or array is a Jetset reactive proxy. */
export function isReactiveProxy(value: unknown): boolean {
  return typeof value === 'object' && value !== null && raw.has(value)
}
/** Distinguish writable references from read-only derived references. */
export function isWritableReactive(value: unknown): value is Reactive<unknown> {
  return isReactive(value) && !readonlyRefs.has(value)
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

export function toValue<T>(source: Value<T>): T {
  if (isReactive(source)) return source.value as T
  if (typeof source === 'function') return (source as () => T)()
  return source as T
}

export function watch(callback: () => void): () => void
export function watch<T>(
  source: Readonly<Reactive<T>> | (() => T),
  callback: (value: T, previous: T | undefined) => void,
  options?: WatchOptions,
): () => void
export function watch<T>(
  source: (() => void) | Readonly<Reactive<T>> | (() => T),
  callback?: (value: T, previous: T | undefined) => void,
  options: WatchOptions = {},
): () => void {
  if (!callback) return observe(source as () => void)

  const depth =
    options.deep === true
      ? Infinity
      : options.deep === false || options.deep === undefined
        ? 0
        : Math.max(0, options.deep)
  let initialized = false
  let previous!: T
  return observe(() => {
    const value = toValue(source as Readonly<Reactive<T>> | (() => T))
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
