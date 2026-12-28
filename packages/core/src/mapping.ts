import { batch, type Reactive, reactive, watch } from './reactivity.js'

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

type Entry<R> = MappedEntry<R> & {
  readonly index: Reactive<number>
}
type Bucket<R> = Map<number, Entry<R>>

// Objects are weakly keyed; primitives require a regular Map. Each bucket
// distinguishes occurrences by their actual array index, including sparse arrays.
class IdentityCache<T, R> {
  private objects = new WeakMap<object, Bucket<R>>()
  private primitives = new Map<T | symbol, Bucket<R>>()
  private static readonly negativeZero = Symbol('negative zero')

  get(item: T): Bucket<R> | undefined {
    if ((typeof item === 'object' && item !== null) || typeof item === 'function')
      return this.objects.get(item)
    return this.primitives.get(Object.is(item, -0) ? IdentityCache.negativeZero : item)
  }

  set(item: T, index: number, entry: Entry<R>): void {
    let bucket = this.get(item)
    if (!bucket) {
      bucket = new Map()
      if ((typeof item === 'object' && item !== null) || typeof item === 'function')
        this.objects.set(item, bucket)
      else this.primitives.set(Object.is(item, -0) ? IdentityCache.negativeZero : item, bucket)
    }
    bucket.set(index, entry)
  }
}

/** Internal implementation of reactive array .map(). */
export function createMapping<T, R>(
  items: () => readonly T[],
  create: (item: T, index: Readonly<Reactive<number>>) => R,
): Mapped<R> {
  return {
    [mappingBrand]: true,
    subscribe(update) {
      let previous = new IdentityCache<T, R>()
      const stop = watch(
        () => {
          const snapshot: {
            item: T
            index: number
          }[] = []
          items().forEach((item, index) => {
            snapshot.push({
              item,
              index,
            })
          })
          return snapshot
        },
        (snapshot) => {
          const next = new IdentityCache<T, R>()
          const used = new Set<Entry<R>>()
          // Reserve all exact identity + index matches before matching moved duplicates.
          const matches = snapshot.map(({ item, index }) => {
            const entry = previous.get(item)?.get(index)
            if (entry) used.add(entry)
            return entry
          })
          const remaining = new Map<Bucket<R>, Iterator<Entry<R>>>()
          batch(() => {
            const entries = snapshot.map(({ item, index }, position) => {
              let entry = matches[position]
              const bucket = previous.get(item)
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
              if (!entry) {
                const position = reactive(index)
                entry = {
                  content: create(item, position),
                  index: position,
                }
              } else entry.index.value = index
              next.set(item, index, entry)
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
        previous = new IdentityCache<T, R>()
      }
    },
  }
}
