import {
  batch,
  forEachMappedItem,
  isReactive,
  type Reactive,
  reactive,
  watch,
} from './reactivity.js'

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
  position: number
}
type Bucket<T, R> = Map<number, Entry<T, R>>
type Cached<T, R> = Entry<T, R> | Bucket<T, R>
type Factory<T, R> = (item: T, index: Readonly<Reactive<number>>) => Projection<T, R>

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

function normalizeIdentifier(identifier: unknown): unknown {
  return Object.is(identifier, -0) ? negativeZero : identifier
}

function reconcileEntry<T, R>(
  create: Factory<T, R>,
  item: T,
  index: number,
  entry?: Entry<T, R>,
): Entry<T, R> {
  if (entry && !Object.is(entry.item, item)) {
    if (entry.replace?.(item)) entry.item = item
    else entry = undefined
  }
  if (entry) {
    if (entry.position !== index) {
      entry.position = index
      entry.index.value = index
    }
    return entry
  }
  const position = reactive(index)
  return {
    ...create(item, position),
    index: position,
    item,
    position: index,
  }
}

function exactMatch<T, R>(cached: Cached<T, R> | undefined, index: number) {
  if (cached instanceof Map) return cached.get(index)
  return cached?.position === index ? cached : undefined
}

/** Promote an identifier to an occurrence bucket only when it actually repeats. */
function cacheEntry<T, R>(
  cache: Map<unknown, Cached<T, R>>,
  identifier: unknown,
  entry: Entry<T, R>,
  index: number,
): void {
  const cached = cache.get(identifier)
  if (cached instanceof Map) cached.set(index, entry)
  else if (cached) {
    cache.set(
      identifier,
      new Map([
        [
          cached.position,
          cached,
        ],
        [
          index,
          entry,
        ],
      ]),
    )
  } else cache.set(identifier, entry)
}

/** Internal implementation of reactive array .map(). */
export function createMapping<T, R>(
  items: () => readonly T[],
  create: Factory<T, R>,
  key?: MappingKey<T>,
): Mapped<R> {
  return {
    [mappingBrand]: true,
    subscribe(update) {
      // Only entries still present in the collection are retained.
      let previous = new Map<unknown, Cached<T, R>>()
      const stop = watch(
        () => {
          const snapshot: {
            item: T
            index: number
            identifier: unknown
          }[] = []
          const identifiers = new Set<unknown>()
          let duplicates = false
          forEachMappedItem(items(), (item, index) => {
            const identifier = getIdentifier(item, key)
            const normalized = normalizeIdentifier(identifier)
            if (identifiers.has(normalized)) {
              if (key !== undefined) throw new Error(`Duplicate mapping key: ${String(identifier)}`)
              duplicates = true
            }
            identifiers.add(normalized)
            snapshot.push({
              item,
              index,
              identifier: normalized,
            })
          })
          return {
            snapshot,
            duplicates,
          }
        },
        ({ snapshot, duplicates }) => {
          const next = new Map<unknown, Cached<T, R>>()
          // With unique identifiers, direct lookup is sufficient. When an
          // identifier repeats, reserve exact indices before moving occurrences.
          const used = duplicates ? new Set<Entry<T, R>>() : undefined
          const matches =
            used &&
            snapshot.map(({ identifier, index }) => {
              const entry = exactMatch(previous.get(identifier), index)
              if (entry) used.add(entry)
              return entry
            })
          const remaining = duplicates ? new Map<Bucket<T, R>, Iterator<Entry<T, R>>>() : undefined
          batch(() => {
            const entries = snapshot.map(({ item, index, identifier }, position) => {
              let entry = matches?.[position]
              const cached = previous.get(identifier)
              if (!entry && cached instanceof Map) {
                if (!used || !remaining) {
                  // The identifier occurs once in the new list; prefer its
                  // old index, then the first remaining occurrence.
                  entry = cached.get(index) ?? cached.values().next().value
                } else {
                  let iterator = remaining.get(cached)
                  if (!iterator) {
                    iterator = cached.values()
                    remaining.set(cached, iterator)
                  }
                  for (
                    let candidate = iterator.next();
                    !candidate.done;
                    candidate = iterator.next()
                  ) {
                    if (used.has(candidate.value)) continue
                    entry = candidate.value
                    break
                  }
                }
              } else if (!entry && cached && !(cached instanceof Map) && !used?.has(cached)) {
                entry = cached
              }
              if (entry) used?.add(entry)
              entry = reconcileEntry(create, item, index, entry)
              if (duplicates) cacheEntry(next, identifier, entry, index)
              else next.set(identifier, entry)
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
