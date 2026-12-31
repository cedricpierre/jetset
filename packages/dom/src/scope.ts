import { type Reactive, watch as watchEffect, type WatchOptions } from '../../core/src/index.js'

type WatchScope = {
  closed?: boolean
  watchers?: Set<() => void>
}
const widgetWatchers = new WeakMap<object, WatchScope>()
let activeWatchScope: WatchScope | undefined

/** Watch a reactive value, with automatic disposal inside managed widget callbacks. */
export const watch: typeof watchEffect = <T>(
  source: (() => void) | Readonly<Reactive<T>> | (() => T),
  callback?: (value: T, previous: T | undefined) => void,
  options?: WatchOptions,
): (() => void) => {
  const scope = activeWatchScope
  const stop = callback
    ? watchEffect(source as Readonly<Reactive<T>> | (() => T), callback, options)
    : watchEffect(source as () => void)
  if (!scope) return stop

  const dispose = () => {
    scope.watchers?.delete(dispose)
    stop()
  }
  if (scope.closed) dispose()
  else {
    scope.watchers ??= new Set()
    scope.watchers.add(dispose)
  }
  return dispose
}

export function stopWidgetWatchers(widget: object): void {
  const scope = widgetWatchers.get(widget)
  if (!scope) return
  widgetWatchers.delete(widget)
  scope.closed = true
  if (scope.watchers) for (const stop of scope.watchers) stop()
}

export function ensureScope(widget: object): void {
  if (!widgetWatchers.has(widget)) widgetWatchers.set(widget, {})
}

export function inScope<T>(widget: object, callback: () => T): T {
  const previous = activeWatchScope
  activeWatchScope = widgetWatchers.get(widget)
  try {
    return callback.call(widget)
  } finally {
    activeWatchScope = previous
  }
}
