import { watch } from './index.js'

/** One occurrence of an item, with a stable result for as long as it remains present. */
export interface Repeated<R> {
  readonly content: R
}

/** Maintains a projection of a collection by item identity, independently of rendering. */
export class Repeater<T, R> {
  readonly subscribe: (update: (entries: readonly Repeated<R>[]) => void) => () => void

  constructor(items: readonly T[] | (() => readonly T[]), create: (item: T) => R) {
    this.subscribe = (update) => {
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
    }
  }
}
