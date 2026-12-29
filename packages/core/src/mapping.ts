import { batch, isReactive, type Reactive, reactive, watch } from './reactivity.js'

/** Explicit identifiers must be stable and unique within a projection. */
export type Key = string | number | symbol
export type KeySelector<T> = keyof T | ((item: T) => Key | Readonly<Reactive<Key>>)
// Runtime implementations operate on erased item types; public .map() keeps keyof T.
export type MappingKey<T> = PropertyKey | KeySelector<T>

/** One occurrence of an item, with a stable result while it remains present. */
export interface MappedEntry<R> {
  readonly content: R
}

const mappingBrand = Symbol('mapping')

/** A lazy reactive projection with independent content for each subscription. */
export interface Mapped<R> {
  readonly [mappingBrand]: true
  readonly subscribe: (update: (entries: readonly MappedEntry<R>[]) => void) => () => void
}

export function isMapped(value: unknown): value is Mapped<unknown> {
  return typeof value === 'object' && value !== null && mappingBrand in value
}

type Projection<T, R> = MappedEntry<R> & {
  /** Rebind a retained record, or return false when its native shape needs a new factory result. */
  readonly replace?: (item: T) => boolean
}
type Entry<T, R> = Projection<T, R> & {
  readonly index: Reactive<number>
  item: T
}
type Bucket<T, R> = Map<number, Entry<T, R>>

// Map uses SameValueZero; preserve the distinction between 0 and -0.
const negativeZero = Symbol('negative zero')

function resolveKey(value: unknown): Key {
  const identifier = isReactive(value) ? value.value : value
  if (
    typeof identifier !== 'string' &&
    typeof identifier !== 'number' &&
    typeof identifier !== 'symbol'
  ) {
    throw new TypeError('Mapping key must resolve to a string, number or symbol')
  }
  return identifier
}

function getIdentifier<T>(item: T, key?: MappingKey<T>): unknown {
  if (typeof key === 'function') return resolveKey(key(item))
  if (key !== undefined) return resolveKey(item?.[key as keyof T])
  return item
}

/** Internal implementation of reactive array .map(). */
export function createMapping<T, R>(
  items: () => readonly T[],
  create: (item: T, index: Readonly<Reactive<number>>) => Projection<T, R>,
  key?: MappingKey<T>,
): Mapped<R> {
  return {
    [mappingBrand]: true,
    subscribe(update) {
      // Only entries still present in the collection are retained.
      let previous = new Map<unknown, Bucket<T, R>>()
      const stop = watch(
        () => {
          const snapshot: {
            item: T
            index: number
            identifier: unknown
          }[] = []
          const identifiers = key === undefined ? undefined : new Set<unknown>()
          items().forEach((item, index) => {
            const identifier = getIdentifier(item, key)
            const normalized = Object.is(identifier, -0) ? negativeZero : identifier
            if (identifiers) {
              if (identifiers.has(normalized)) {
                throw new Error(`Duplicate mapping key: ${String(identifier)}`)
              }
              identifiers.add(normalized)
            }
            snapshot.push({
              item,
              index,
              identifier: normalized,
            })
          })
          return snapshot
        },
        (snapshot) => {
          const next = new Map<unknown, Bucket<T, R>>()
          const used = new Set<Entry<T, R>>()
          // Reserve all exact identifier + index matches before matching moved duplicates.
          const matches = snapshot.map(({ identifier, index }) => {
            const entry = previous.get(identifier)?.get(index)
            if (entry) used.add(entry)
            return entry
          })
          const remaining = new Map<Bucket<T, R>, Iterator<Entry<T, R>>>()
          batch(() => {
            const entries = snapshot.map(({ item, index, identifier }, position) => {
              let entry = matches[position]
              const bucket = previous.get(identifier)
              if (!entry && bucket) {
                let iterator = remaining.get(bucket)
                if (!iterator) {
                  iterator = bucket.values()
                  remaining.set(bucket, iterator)
                }
                // Match moved occurrences in their previous order, skipping reserved entries.
                for (
                  let candidate = iterator.next();
                  !candidate.done;
                  candidate = iterator.next()
                ) {
                  if (used.has(candidate.value)) continue
                  entry = candidate.value
                  used.add(entry)
                  break
                }
              }
              if (entry && !Object.is(entry.item, item)) {
                if (entry.replace?.(item)) entry.item = item
                else entry = undefined
              }
              if (!entry) {
                const position = reactive(index)
                entry = {
                  ...create(item, position),
                  index: position,
                  item,
                }
              } else entry.index.value = index
              let nextBucket = next.get(identifier)
              if (!nextBucket) {
                nextBucket = new Map()
                next.set(identifier, nextBucket)
              }
              nextBucket.set(index, entry)
              return entry
            })
            update(entries)
            previous = next
          })
        },
        {
          immediate: true,
        },
      )
      return () => {
        stop()
        previous.clear()
      }
    },
  }
}
