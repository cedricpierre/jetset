import type { Value } from '../../core/src/index.js'
import { writeAttribute } from './attributes.js'
import { BoundElement } from './binding.js'
import { addStaticClasses, type ClassValue, dynamicClasses, isDynamicClass } from './classes.js'
import { type Content, createRenderer, isText, type MountedChild } from './content.js'
import { writeDataset } from './dataset.js'
import { ensureScope, inScope, stopWidgetWatchers } from './scope.js'
import { type StyleDeclaration, type StyleInput, writeStyle } from './style.js'

export type { Value } from '../../core/src/index.js'
export type { ClassValue } from './classes.js'
export type { Content, Mounted, MountedRange } from './content.js'
export { watch } from './scope.js'
export type { Style } from './style.js'

type WidgetTag<E extends HTMLElement> = HTMLElement extends E
  ? string
  : {
      [K in keyof HTMLElementTagNameMap]: HTMLElementTagNameMap[K] extends E ? K : never
    }[keyof HTMLElementTagNameMap]

let nextFallbackId = 0

type Handler = {
  name: string
  callback: EventListener
  listener: EventListener
}

/** A persistent native root, or a component forwarding a rendered widget. */
export abstract class Widget<E extends HTMLElement = HTMLElement> extends BoundElement<E> {
  private readonly content: Content
  private readonly tagName: string | undefined
  private mounted = false
  private child: MountedChild | undefined
  private handlers: Handler[] | undefined

  constructor(
    ...args: HTMLElement extends E
      ? [content?: Content, tagName?: WidgetTag<E>]
      : [content: Content, tagName: WidgetTag<E>]
  )
  constructor(content?: Content, tagName?: string) {
    super()
    this.content = content
    this.tagName = tagName?.toLowerCase()
    if (this.hasStableRoot && typeof document !== 'undefined') this.node = this.createElement()
  }

  render(): Content {
    return this.content
  }

  get element(): E | undefined {
    return this.mounted ? this.node : undefined
  }

  /** @internal Native roots keep their identity across mounts. */
  get hasStableRoot(): boolean {
    return this.render === Widget.prototype.render
  }

  id(value?: Value<string>): this {
    return this.attr(
      'id',
      value ?? globalThis.crypto?.randomUUID?.() ?? `jetset-id-${++nextFallbackId}`,
    )
  }

  attr(name: string, value: Value<string | number | boolean | null | undefined>): this {
    return this.bind(value, {
      key: `attr:${name.toLowerCase()}`,
      write: (el, next) => writeAttribute(el, next, name),
    })
  }

  data(name: string, value: Value<string | number | boolean | null | undefined>): this {
    return this.bind(value, {
      key: `data:${name}`,
      write: (el, next) => writeDataset(el, next, name),
      reset: (el) => writeDataset(el, undefined, name),
    })
  }

  style(value: StyleInput): this {
    if (Array.isArray(value)) {
      for (const entry of value) this.style(entry)
    } else {
      for (const [property, declaration] of Object.entries(value))
        this.bind(declaration as StyleDeclaration, {
          key: `style:${property}`,
          write: (el, next) => writeStyle(el, next, property),
        })
    }
    return this
  }

  class(value: ClassValue): this {
    if (!isDynamicClass(value)) return this.bind(value, addStaticClasses)
    const binding = dynamicClasses(value)
    return this.bind(binding.source, binding)
  }

  on<K extends keyof HTMLElementEventMap>(
    name: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ): this
  on(name: string, handler: EventListener): this
  on(name: string, handler: EventListener): this {
    if (this.handlers?.some((entry) => entry.name === name && entry.callback === handler))
      return this
    // The native event listener has its own this; preserve the widget scope separately.
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const widget = this
    const listener = function (this: EventTarget, event: Event) {
      inScope(widget, () => handler.call(this, event))
    }
    this.handlers ??= []
    this.handlers.push({
      name,
      callback: handler,
      listener,
    })
    if (this.mounted) {
      ensureScope(this)
      this.node?.addEventListener(name, listener)
    }
    return this
  }

  off<K extends keyof HTMLElementEventMap>(
    name: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ): this
  off(name: string, handler: EventListener): this
  off(name: string, handler: EventListener): this {
    const index =
      this.handlers?.findIndex((entry) => entry.name === name && entry.callback === handler) ?? -1
    if (index < 0 || !this.handlers) return this
    const [entry] = this.handlers.splice(index, 1)
    if (entry) this.element?.removeEventListener(name, entry.listener)
    if (!this.handlers.length) this.handlers = undefined
    return this
  }

  onMount(): void {}
  onUnmount(): void {}

  private createElement(): E {
    const el = document.createElement(this.tagName ?? 'div') as E
    if (this.hasStableRoot && isText(this.content))
      el.insertBefore(document.createTextNode(String(this.content)), null)
    return el
  }

  mountTo(parent: Node, before: Node | null = null): Node {
    if (this.mounted) throw new Error('Widget is already mounted')
    const native = this.hasStableRoot
    if (!native || this.handlers || this.onMount !== Widget.prototype.onMount) ensureScope(this)

    let hookStarted = false
    try {
      const content = native ? this.content : inScope(this, this.render)
      const forwarded = !native && content instanceof Widget
      if (forwarded) {
        content.mountTo(parent, before)
        this.child = content
        const el = content.element
        if (!el || (this.tagName !== undefined && el.localName !== this.tagName))
          throw new Error(
            this.tagName === undefined
              ? 'A custom widget root must produce an element'
              : `A custom widget root must produce a <${this.tagName}> element`,
          )
        this.node = el as E
      } else {
        this.node = (native && this.node) || this.createElement()
      }
      const el = this.node
      this.mounted = true
      if (!forwarded) parent.insertBefore(el, before)
      this.activateBindings()
      if (!this.mounted) return el
      if (this.handlers)
        for (const { name, listener } of this.handlers) el.addEventListener(name, listener)
      if (
        !forwarded &&
        !(native && isText(content)) &&
        content != null &&
        typeof content !== 'boolean' &&
        !(Array.isArray(content) && content.length === 0)
      ) {
        const child = mountContent(content, el, null, true)
        if (this.mounted) this.child = child
        else disposeChild(child)
      }
      if (this.mounted && this.onMount !== Widget.prototype.onMount) {
        hookStarted = true
        inScope(this, this.onMount)
      }
      return el
    } catch (error) {
      try {
        if (hookStarted && this.mounted) this.unmount()
        else this.release()
      } catch {
        // Preserve the original mounting error.
      }
      throw error
    }
  }

  unmount(): void {
    if (!this.mounted) return
    stopWidgetWatchers(this)
    try {
      this.onUnmount()
    } finally {
      this.release()
    }
  }

  private release(): void {
    stopWidgetWatchers(this)
    const el = this.node
    try {
      this.clean()
      if (el && this.handlers)
        for (const { name, listener } of this.handlers) el.removeEventListener(name, listener)
      disposeChild(this.child)
    } finally {
      this.child = undefined
      if (el?.parentNode) el.remove()
      this.mounted = false
      if (!this.hasStableRoot) this.node = undefined
    }
  }
}

const { mountContent, disposeChild } = createRenderer(Widget)
