import { isReactive, isWritableReactive, toValue, type Value, watch } from '../../core/src/index.js'
import { ensureScope, inScope } from './scope.js'

export type Binding<E extends HTMLElement> = {
  key: string | undefined
  start(element: E, owner: object): (() => void) | undefined
  stop?: (() => void) | undefined
  once?: boolean
}

export type Update<E, T> = {
  event: string
  read: (element: E) => NoInfer<T>
  shouldRead?: (element: E) => boolean
}
export type Write<E, T> = (element: E, value: T) => void
export type BindingOptions<E, T> = {
  write: Write<E, T>
  key?: string | undefined
  reset?: ((element: E) => void) | undefined
  update?: Update<E, T> | undefined
}

function createBinding<E extends HTMLElement, T>(
  value: Value<T>,
  options: BindingOptions<E, T>,
  literal: boolean,
  once: boolean,
): Binding<E> {
  const { key, write, reset, update } = options
  return {
    key,
    once,
    start(el, owner) {
      if (literal) write(el, value as T)
      const stop = literal ? undefined : watch(() => write(el, toValue(value)))
      if (update && isWritableReactive(value)) {
        ensureScope(owner)
        const read = () => {
          if (update.shouldRead?.(el) ?? true) value.value = update.read(el)
        }
        const listener = () => inScope(owner, read)
        el.addEventListener(update.event, listener)
        return () => {
          el.removeEventListener(update.event, listener)
          stop?.()
          reset?.(el)
        }
      }
      if (!reset) return stop
      return () => {
        stop?.()
        reset(el)
      }
    },
  }
}

/** Bindings are allocated lazily and follow the lifetime of the mounted element. */
export abstract class BoundElement<E extends HTMLElement> {
  abstract get element(): E | undefined
  abstract get hasStableRoot(): boolean
  protected node: E | undefined
  private bindings: Binding<E>[] | undefined

  /** Literals need no retained binding when a native element already exists. */
  protected bind<T>(
    value: Value<T>,
    config: BindingOptions<E, T> | Write<E, T>,
    update?: Update<E, T>,
    key?: string,
    reset?: (element: E) => void,
  ): this {
    const options =
      typeof config === 'function'
        ? {
            write: config,
            update,
            key,
            reset,
          }
        : config
    if (options.key !== undefined && this.bindings) {
      const index = this.bindings.findIndex((binding) => binding.key === options.key)
      if (index >= 0) this.bindings.splice(index, 1)[0]?.stop?.()
      if (!this.bindings.length) this.bindings = undefined
    }

    const literal = typeof value !== 'function' && !isReactive(value)
    const once = literal && this.hasStableRoot
    if (once && this.node) {
      options.write(this.node, value as T)
      return this
    }

    const binding = createBinding(value, options, literal, once)
    if (this.bindings) this.bindings.push(binding)
    else this.bindings = [binding]
    if (this.element) this.activate(binding)
    return this
  }

  private activate(binding: Binding<E>): void {
    const el = this.element
    if (!el || binding.stop) return
    const stop = binding.start(el, this)
    if (!stop) return
    if (this.element && this.bindings?.includes(binding)) binding.stop = stop
    else stop()
  }

  protected activateBindings(): void {
    if (this.bindings) {
      for (const binding of this.bindings) this.activate(binding)
      if (this.hasStableRoot && this.element && this.bindings?.some((binding) => binding.once)) {
        this.bindings = this.bindings.filter((binding) => !binding.once)
        if (!this.bindings.length) this.bindings = undefined
      }
    }
  }

  clean(): void {
    if (this.bindings)
      for (const binding of this.bindings) {
        const stop = binding.stop
        binding.stop = undefined
        stop?.()
      }
  }
}
