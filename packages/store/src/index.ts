import { batch, createWritable, type Reactive, watch } from '../../core/src/index.js'

export interface StoreStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export interface StorePersistence<T> {
  key: string
  storage: StoreStorage
  /** Validate or migrate the parsed JSON before using it as state. */
  decode?: (value: unknown) => T
  onError?: (error: unknown) => void
}

/** Shared state, optionally restored from and saved to a synchronous storage adapter. */
export class Store<T> {
  readonly state: Reactive<T>
  private stopPersistence: (() => void) | undefined

  constructor(initial: T, persistence?: StorePersistence<T>) {
    let value = initial
    if (persistence) {
      try {
        const saved = persistence.storage.getItem(persistence.key)
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved)
          value = persistence.decode ? persistence.decode(parsed) : (parsed as T)
        }
      } catch (error) {
        persistence.onError?.(error)
      }
    }
    this.state = createWritable(value)
    if (!persistence) return

    // Record the initial snapshot without overwriting stored data during construction.
    let saved: string | undefined
    let initialized = false
    this.stopPersistence = watch(() => {
      const shouldWrite = initialized
      initialized = true
      try {
        const snapshot = JSON.stringify(this.state.value)
        if (snapshot === undefined) throw new TypeError('Store state must serialize to JSON')
        if (shouldWrite && snapshot !== saved)
          persistence.storage.setItem(persistence.key, snapshot)
        saved = snapshot
      } catch (error) {
        persistence.onError?.(error)
      }
    })
  }

  /** Apply related mutations as a single reactive update. */
  update(mutate: (state: T) => void): void {
    batch(() => mutate(this.state.value))
  }

  /** Stop saving changes. The state remains usable as an in-memory store. */
  dispose(): void {
    this.stopPersistence?.()
    this.stopPersistence = undefined
  }
}
