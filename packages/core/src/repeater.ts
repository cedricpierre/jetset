import { watch } from './index.js'

/** One occurrence of an item, with a stable result for as long as it remains present. */
export interface Repeated<R> {
  readonly content: R
}

const repeaterBrand = Symbol('repeater')

export interface Repeater<R> {
  readonly [repeaterBrand]: true
  readonly subscribe: (update: (entries: readonly Repeated<R>[]) => void) => () => void
}

export function isRepeater(value: unknown): value is Repeater<unknown> {
  return typeof value === 'object' && value !== null && repeaterBrand in value
}

/** Maintains a projection of a collection by item identity, independently of rendering. */
export function repeater<T, R>(
  items: readonly T[] | (() => readonly T[]),
  create: (item: T) => R,
): Repeater<R> {
  return {
    [repeaterBrand]: true,
    subscribe(update) {
      let previous = new Map<T, Repeated<R>[]>()
      const stop = watch(
        () => {
          const values = typeof items === 'function' ? items() : items
          return values.filter(() => true)
        },
        (values) => {
          const next = new Map<T, Repeated<R>[]>()
          const entries = values.map((item) => {
            const occurrences = next.get(item) ?? []
            const entry = previous.get(item)?.[occurrences.length] ?? {
              content: create(item),
            }
            occurrences.push(entry)
            next.set(item, occurrences)
            return entry
          })
          update(entries)
          previous = next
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
