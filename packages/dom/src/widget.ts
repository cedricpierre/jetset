import {
  isMapped,
  isReactive,
  isWritableReactive,
  type Mapped,
  type Reactive,
  type Value,
  type WatchOptions,
  watch as watchEffect,
  watchValue,
} from '../../core/src/index.js'
import { isReactiveProxy } from '../../core/src/reactivity.js'
import { mountMapped } from './mapping.js'

export type { Value } from '../../core/src/index.js'

type ClassCondition = Value<boolean | null | undefined>
type ClassInput =
  | string
  | boolean
  | null
  | undefined
  | readonly ClassValue[]
  | Readonly<Record<string, ClassCondition>>
export type ClassValue = Value<ClassInput>
export type Content =
  | Widget
  | Mapped<Content>
  | string
  | number
  | boolean
  | null
  | undefined
  | Readonly<Reactive<Content>>
  | (() => Content)
  | readonly Content[]
// Use the browser's own declarations for property-name completion without external types.
type CSSProperty = Exclude<
  Extract<
    {
      [K in keyof CSSStyleDeclaration]: CSSStyleDeclaration[K] extends string ? K : never
    }[keyof CSSStyleDeclaration],
    string
  >,
  'cssText'
>
// Non-zero numeric values are restricted to common unitless native properties.
type UnitlessProperty =
  | 'animationIterationCount'
  | 'aspectRatio'
  | 'borderImageOutset'
  | 'borderImageSlice'
  | 'borderImageWidth'
  | 'columnCount'
  | 'fillOpacity'
  | 'flex'
  | 'flexGrow'
  | 'flexShrink'
  | 'fontWeight'
  | 'gridArea'
  | 'gridColumn'
  | 'gridColumnEnd'
  | 'gridColumnStart'
  | 'gridRow'
  | 'gridRowEnd'
  | 'gridRowStart'
  | 'lineHeight'
  | 'opacity'
  | 'order'
  | 'orphans'
  | 'scale'
  | 'stopOpacity'
  | 'strokeDashoffset'
  | 'strokeOpacity'
  | 'strokeWidth'
  | 'tabSize'
  | 'widows'
  | 'zIndex'
  | 'zoom'
export type Style = {
  [K in CSSProperty]?: Value<string | (K extends UnitlessProperty ? number : 0) | null | undefined>
} & {
  [K in `--${string}`]?: Value<string | number | null | undefined>
}
type StyleInput = Style | readonly StyleInput[]
type StyleDeclaration = Value<string | number | null | undefined>
export type Mounted = {
  dispose(): void
}
export type MountedRange = Mounted & {
  readonly first: Node
  readonly last: Node
}
type WidgetTag<E extends HTMLElement> = HTMLElement extends E
  ? string
  : {
      [K in keyof HTMLElementTagNameMap]: HTMLElementTagNameMap[K] extends E ? K : never
    }[keyof HTMLElementTagNameMap]

type WidgetLifecycle = Pick<Widget, 'onMount' | 'onUnmount'>
type WatchScope = {
  watchers?: Set<() => void>
}
const widgetWatchers = new WeakMap<WidgetLifecycle, WatchScope>()
let activeWatchScope:
  | {
      widget: WidgetLifecycle
      scope: WatchScope
    }
  | undefined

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

  const { widget, scope: lifecycle } = scope
  const dispose = () => {
    lifecycle.watchers?.delete(dispose)
    stop()
  }
  // An immediate callback can unmount the widget before watchEffect returns.
  if (widgetWatchers.get(widget) === lifecycle) {
    lifecycle.watchers ??= new Set()
    lifecycle.watchers.add(dispose)
  } else dispose()
  return dispose
}

function stopWidgetWatchers(widget: WidgetLifecycle): void {
  const scope = widgetWatchers.get(widget)
  if (!scope) return
  widgetWatchers.delete(widget)
  if (scope.watchers) for (const stop of scope.watchers) stop()
}

const classOwners = new WeakMap<
  Element,
  Map<
    string,
    {
      count: number
      added: boolean
    }
  >
>()

function isDynamicClass(value: ClassValue): boolean {
  if (typeof value === 'function' || isReactive(value) || isReactiveProxy(value)) return true
  if (Array.isArray(value)) {
    for (const key of Object.keys(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key)
      if (descriptor && ('get' in descriptor || isDynamicClass(descriptor.value))) return true
    }
    return false
  }
  if (value && typeof value === 'object')
    return Object.values(Object.getOwnPropertyDescriptors(value)).some(
      (descriptor) =>
        descriptor.enumerable &&
        ('get' in descriptor ||
          typeof descriptor.value === 'function' ||
          isReactive(descriptor.value)),
    )
  return false
}

function visitClasses(value: ClassValue, add: (name: string) => void): void {
  if (typeof value === 'string') {
    for (const name of value.split(/[\t\n\f\r ]+/)) {
      if (name) add(name)
    }
  } else if (isReactive(value)) {
    visitClasses(value.value as ClassInput, add)
  } else if (typeof value === 'function') {
    visitClasses(value(), add)
  } else if (Array.isArray(value)) {
    for (const entry of value) visitClasses(entry, add)
  } else if (value && typeof value === 'object') {
    for (const [name, condition] of Object.entries(
      value as Readonly<Record<string, ClassCondition>>,
    )) {
      const enabled = isReactive(condition)
        ? condition.value
        : typeof condition === 'function'
          ? condition()
          : condition
      if (enabled) visitClasses(name, add)
    }
  }
}

function addStaticClasses(el: Element, value: ClassValue): void {
  const owners = classOwners.get(el)
  visitClasses(value, (name) => {
    // A permanent class can be added after a forwarded root's reactive binding.
    const owner = owners?.get(name)
    if (owner) owner.added = false
    el.classList.add(name)
  })
}

function classWriter(el: Element): (next: Set<string>) => void {
  // Only reactive classes require ownership counts on a shared root.
  const classes =
    classOwners.get(el) ??
    new Map<
      string,
      {
        count: number
        added: boolean
      }
    >()
  classOwners.set(el, classes)
  let previous: Set<string> | undefined
  return (next) => {
    if (previous)
      for (const name of previous) {
        if (next.has(name)) continue
        const owner = classes.get(name)
        if (!owner) continue
        owner.count--
        if (owner.count === 0) {
          if (owner.added) el.classList.remove(name)
          classes.delete(name)
        }
      }
    for (const name of next) {
      if (previous?.has(name)) continue
      const owner = classes.get(name)
      if (owner) owner.count++
      else {
        const added = !el.classList.contains(name)
        if (added) el.classList.add(name)
        classes.set(name, {
          count: 1,
          added,
        })
      }
    }
    previous = next
  }
}

// Avoid triggering resource loads or form/custom-element side effects before mount.
function canPrepareAttribute(
  name: string,
  value: Value<string | number | boolean | null | undefined>,
): value is string | number | boolean | null | undefined {
  return (
    (name === 'id' ||
      name === 'title' ||
      name === 'role' ||
      name.startsWith('data-') ||
      name.startsWith('aria-')) &&
    !isReactive(value) &&
    typeof value !== 'function'
  )
}

function writeAttribute(
  el: Element,
  value: string | number | boolean | null | undefined,
  name: string,
): void {
  const serialized = value === false || value == null ? null : value === true ? '' : String(value)
  if (el.getAttribute(name) === serialized) return
  if (serialized === null) el.removeAttribute(name)
  else el.setAttribute(name, serialized)
}

function writeStyle(
  el: HTMLElement,
  value: string | number | null | undefined,
  property: string,
): void {
  const serialized = value == null ? '' : String(value)
  if (property.startsWith('--')) {
    if (el.style.getPropertyValue(property) === serialized) return
    if (value == null) el.style.removeProperty(property)
    else el.style.setProperty(property, serialized)
  } else if (Reflect.get(el.style, property) !== serialized) {
    Reflect.set(el.style, property, serialized)
  }
}

// Binding order preserves class/style/attribute/property precedence on the same DOM root.
const BindingOrder = {
  Class: 0,
  Style: 1,
  Attribute: 2,
  Property: 3,
} as const
type BindingOrder = (typeof BindingOrder)[keyof typeof BindingOrder]
type BindingOptions = {
  order: BindingOrder
  key?: string
  replace?: boolean
  eager?: 'once' | 'replay' | undefined
  merge?: (previous: unknown, next: unknown) => unknown
}
type BindingMode = 'prepare' | 'mount' | 'prepared'
const classBinding: BindingOptions = {
  order: BindingOrder.Class,
}
const fixedClassBinding: BindingOptions = {
  order: BindingOrder.Class,
  eager: 'once',
  merge: (previous, next) => `${previous} ${next}`,
}
// One erased descriptor per binding; bind() checks the value/writer types together.
type Binding = {
  value: unknown
  write: (element: HTMLElement, value: unknown, key: string) => void
  options: BindingOptions | undefined
}
function bindingOrder(binding: Binding): BindingOrder {
  return binding.options?.order ?? BindingOrder.Property
}

function collectItems(content: Content, items: Content[], widgets: Set<Widget>): void {
  if (Array.isArray(content) && !isReactive(content)) {
    for (const item of content) collectItems(item, items, widgets)
    return
  }
  if (content instanceof Widget) {
    if (widgets.has(content)) throw new Error('Duplicate widget instance in list')
    widgets.add(content)
  }
  items.push(content)
}

function mountContent(
  content: Content,
  parent: Node,
  before: Node | null,
  mode: 'row',
): MountedRange
function mountContent(content: Content, parent: Node, before: Node | null, mode?: boolean): Mounted
function mountContent(
  content: Content,
  parent: Node,
  before: Node | null,
  mode: boolean | 'row' = false,
): Mounted | MountedRange {
  const soleContent = mode === true
  if (
    mode === 'row' &&
    !(content instanceof Widget && content.hasStableRoot) &&
    typeof content !== 'string' &&
    typeof content !== 'number'
  ) {
    const first = document.createComment('jetset:item')
    const last = document.createComment('jetset:end')
    parent.insertBefore(first, before)
    parent.insertBefore(last, before)
    try {
      const child = mountContent(content, parent, last)
      return {
        first,
        last,
        dispose() {
          child.dispose()
          first.remove()
          last.remove()
        },
      } satisfies MountedRange
    } catch (error) {
      first.remove()
      last.remove()
      throw error
    }
  }
  if (content instanceof Widget) {
    const node = content.mountTo(parent, before)
    return {
      first: node,
      last: node,
      dispose: () => content.unmount(),
    } satisfies MountedRange
  }
  if (isMapped(content)) return mountMapped(content, parent, before, mountContent)
  if (isReactive(content) || typeof content === 'function') {
    // When the expression is the sole content of a widget (e.g. Text), a
    // persistent text node is enough. Fragments retain a trailing insertion anchor.
    let end = soleContent ? undefined : document.createComment('jetset:end')
    if (end) parent.insertBefore(end, before)
    let child: Mounted | undefined
    let current: Content
    let textNode: Text | undefined
    let stop: (() => void) | undefined
    function dispose() {
      stop?.()
      child?.dispose()
      textNode?.remove()
      end?.remove()
    }
    try {
      stop = watchValue(content as Value<Content>, (next) => {
        if (child && next === current && (next instanceof Widget || isMapped(next))) return
        current = next
        if (typeof next === 'string' || typeof next === 'number') {
          child?.dispose()
          child = undefined
          const text = String(next)
          if (textNode) {
            if (textNode.data !== text) textNode.data = text
          } else {
            textNode = document.createTextNode(text)
            parent.insertBefore(textNode, end ?? before)
          }
          if (soleContent && end) {
            end.remove()
            end = undefined
          }
          return
        }
        if (!end) {
          // Promote a text-only expression to an anchored fragment at its
          // current position, rather than relying on an old insertion point.
          end = document.createComment('jetset:end')
          parent.insertBefore(end, textNode ?? before)
        }
        textNode?.remove()
        textNode = undefined
        child?.dispose()
        child = undefined
        child = mountContent(next, parent, end)
      })
    } catch (error) {
      dispose()
      throw error
    }
    return {
      dispose,
    }
  }
  if (Array.isArray(content)) {
    const items: Content[] = []
    collectItems(content, items, new Set())
    const children = items.map((item) => mountContent(item, parent, before))
    return {
      dispose: () => {
        for (const item of children) item.dispose()
      },
    }
  }
  if (content === null || content === undefined || typeof content === 'boolean')
    return {
      dispose: () => {},
    }
  const text = document.createTextNode(String(content))
  parent.insertBefore(text, before)
  return {
    first: text,
    last: text,
    dispose: () => text.remove(),
  } satisfies MountedRange
}

/** Persistent widget with native DOM ownership and explicit lifecycle. */
export abstract class Widget<E extends HTMLElement = HTMLElement> {
  private readonly content: Content
  private tagName: string | undefined
  private handlers: Map<string, Map<EventListener, EventListener>> | undefined
  private bindings?: Binding[]
  private cleanups: Array<() => void> | undefined
  private child: Mounted | undefined
  private rootWidget: Widget | undefined
  private node: E | undefined
  private mounted = false

  constructor(
    ...[content, tagName]: HTMLElement extends E
      ? [
          content?: Content,
          tagName?: WidgetTag<E>,
        ]
      : [
          content: Content,
          tagName: WidgetTag<E>,
        ]
  ) {
    if (new.target === Widget)
      throw new TypeError('Widget is abstract; use a concrete widget class')
    this.content = content

    if (tagName !== undefined) this.tag(tagName)
    else this.prepareNative()
  }
  /** Override to compose widgets; the returned root has no additional wrapper. */
  render(): Content {
    return this.content
  }
  get element(): E | undefined {
    return this.mounted ? this.node : undefined
  }
  id(value?: Value<string>): this {
    return this.attr('id', value ?? crypto.randomUUID())
  }
  tag(name: WidgetTag<E>): this {
    if (this.mounted) throw new Error('Cannot change a widget tag after mounting')
    const tag = name.toLowerCase()
    if (this.tagName !== tag) {
      this.tagName = tag
      this.prepareNative()
    }
    return this
  }
  class(value: ClassValue): this {
    if (!isDynamicClass(value))
      return this.bind(
        value,
        addStaticClasses,
        undefined,
        typeof value === 'string' ? fixedClassBinding : classBinding,
      )

    let write: ((names: Set<string>) => void) | undefined
    return this.bind(
      () => {
        const names = new Set<string>()
        visitClasses(value, (name) => names.add(name))
        return names
      },
      (el, names) => {
        if (!write) {
          write = classWriter(el)
          this.addCleanup(() => {
            write = undefined
          })
        }
        write(names)
      },
      undefined,
      classBinding,
    )
  }
  style(value: StyleInput): this {
    if (Array.isArray(value)) {
      for (const entry of value) this.style(entry)
    } else {
      for (const [property, declaration] of Object.entries(value)) {
        this.bind(declaration as StyleDeclaration, writeStyle, undefined, {
          order: BindingOrder.Style,
          key: property,
          replace: true,
        })
      }
    }
    return this
  }
  attr(name: string, value: Value<string | number | boolean | null | undefined>): this {
    let eager: BindingOptions['eager']
    if (canPrepareAttribute(name, value)) {
      // A prepared static attribute must replay only if an earlier binding can
      // overwrite the same attribute while mounting.
      const overlapping = this.bindings?.some(
        (binding) =>
          binding.options?.order === BindingOrder.Attribute &&
          binding.options.key?.toLowerCase() === name.toLowerCase() &&
          binding.options.eager !== 'once',
      )
      eager = overlapping ? 'replay' : 'once'
    }
    return this.bind(value, writeAttribute, undefined, {
      order: BindingOrder.Attribute,
      key: name,
      eager,
    })
  }

  data(name: string, value: Value<string | number | boolean | null | undefined>): this {
    return this.attr(`data-${name}`, value)
  }
  on<K extends keyof HTMLElementEventMap>(
    name: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ): this
  on(name: string, handler: EventListener): this
  on(name: string, handler: EventListener): this {
    this.handlers ??= new Map()
    const handlers = this.handlers
    let listeners = handlers.get(name)
    if (!listeners) {
      listeners = new Map<EventListener, EventListener>()
      handlers.set(name, listeners)
    }
    if (!listeners.has(handler)) {
      const widget = this
      listeners.set(handler, function (this: EventTarget, event: Event) {
        widget.runInWatchScope(() => handler.call(this, event))
      })
    }
    return this
  }
  /** Remove a listener from the current element and future mounts. */
  off<K extends keyof HTMLElementEventMap>(
    name: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ): this
  off(name: string, handler: EventListener): this
  off(name: string, handler: EventListener): this {
    const listeners = this.handlers?.get(name)
    const listener = listeners?.get(handler)
    if (!listeners || !listener) return this
    listeners.delete(handler)
    if (!listeners.size) {
      this.handlers?.delete(name)
      if (!this.handlers?.size) this.handlers = undefined
    }
    this.element?.removeEventListener(name, listener)
    return this
  }
  onMount(): void {}
  onUnmount(): void {}

  /** Register a DOM binding and optionally write back to a reactive value on an event. */
  protected bind<T>(
    value: Value<T>,
    write: (element: E, value: T, key: string) => void,
    update?: {
      event: string
      read: (element: E) => NoInfer<T>
      shouldRead?: (element: E) => boolean
    },
    options?: BindingOptions,
  ): this {
    const order = options?.order ?? BindingOrder.Property
    const bindings = this.bindings
    const writer = write as Binding['write']
    if (!bindings)
      this.bindings = [
        {
          value,
          write: writer,
          options,
        },
      ]
    else {
      // Keep only the winning style declaration, in declaration order.
      if (options?.replace && options.key !== undefined) {
        const previous = bindings.findIndex(
          (entry) => bindingOrder(entry) === order && entry.options?.key === options.key,
        )
        if (previous !== -1) bindings.splice(previous, 1)
      }
      let index = bindings.length
      while (index > 0) {
        const entry = bindings[index - 1]
        if (!entry || bindingOrder(entry) <= order) break
        index--
      }
      const previous = bindings[index - 1]
      if (options?.merge && previous?.options === options && previous.write === writer) {
        previous.value = options.merge(previous.value, value)
      } else {
        const binding: Binding = {
          value,
          write: writer,
          options,
        }
        if (index === bindings.length) bindings.push(binding)
        else bindings.splice(index, 0, binding)
      }
    }
    if (!this.mounted && this.node && options?.eager)
      write(this.node, value as T, options.key ?? '')

    if (update && isWritableReactive(value)) {
      this.on(update.event, () => {
        const element = this.element
        if (element && (update.shouldRead?.(element) ?? true)) value.value = update.read(element)
      })
    }
    return this
  }

  private addCleanup(cleanup: (() => void) | undefined): void {
    if (cleanup) {
      this.cleanups ??= []
      this.cleanups.push(cleanup)
    }
  }

  private runBinding(binding: Binding, mode: BindingMode): void {
    const element = this.node
    if (!element) return
    const { value, write, options } = binding
    const key = options?.key ?? ''
    if (mode === 'prepare') {
      if (options?.eager) write(element, value, key)
      return
    }
    if (mode === 'prepared' && options?.eager === 'once') return
    if (typeof value === 'function' || isReactive(value))
      this.addCleanup(watchValue(value, (next) => write(element, next, key)))
    else write(element, value, key)
  }

  private prepareNative(): void {
    this.node = undefined
    if (
      this.render !== Widget.prototype.render ||
      typeof document === 'undefined' ||
      this.tagName?.includes('-')
    )
      return
    const el = document.createElement(this.tagName ?? 'div') as E
    if (typeof this.content === 'string' || typeof this.content === 'number')
      el.insertBefore(document.createTextNode(String(this.content)), null)
    this.node = el
    if (this.bindings) for (const binding of this.bindings) this.runBinding(binding, 'prepare')
  }

  private mountBindings(el: E, prepared = false): void {
    if (this.bindings)
      for (const binding of this.bindings) this.runBinding(binding, prepared ? 'prepared' : 'mount')
    if (this.handlers)
      for (const [name, listeners] of this.handlers)
        for (const listener of listeners.values()) el.addEventListener(name, listener)
  }
  private mountElement(parent: Node, before: Node | null): E {
    // Default render/onMount cannot register lifecycle watchers; event handlers can.
    if (
      this.render === Widget.prototype.render &&
      this.onMount === Widget.prototype.onMount &&
      !this.handlers
    ) {
      return this.mountRenderedContent(parent, before)
    }
    const scope: WatchScope = {}
    widgetWatchers.set(this, scope)
    try {
      return this.mountRenderedContent(parent, before)
    } catch (error) {
      if (widgetWatchers.get(this) === scope) stopWidgetWatchers(this)
      throw error
    }
  }
  private mountRenderedContent(parent: Node, before: Node | null): E {
    const native = this.render === Widget.prototype.render
    const content = native ? this.content : this.runInWatchScope(() => this.render())
    if (!native) this.node = undefined
    if (!native && content instanceof Widget) {
      content.mountTo(parent, before)
      const el = content.element
      if (!el || (this.tagName !== undefined && el.localName !== this.tagName)) {
        content.unmount()
        throw new Error(
          this.tagName === undefined
            ? 'A custom widget root must produce an element'
            : `A custom widget root must produce a <${this.tagName}> element`,
        )
      }
      this.rootWidget = content
      this.node = el as E
      this.mounted = true
      this.mountBindings(this.node)
      this.runInWatchScope(() => this.onMount())
      return this.node
    }
    const prepared = native && this.node !== undefined
    const el = this.node ?? (document.createElement(this.tagName ?? 'div') as E)
    this.node = el
    this.mounted = true
    parent.insertBefore(el, before)
    this.mountBindings(el, prepared)
    if (native && (typeof content === 'string' || typeof content === 'number')) {
      if (!prepared) el.insertBefore(document.createTextNode(String(content)), null)
    } else if (
      content != null &&
      typeof content !== 'boolean' &&
      !(Array.isArray(content) && content.length === 0)
    ) {
      this.child = mountContent(content, el, null, true)
    }
    if (this.onMount !== Widget.prototype.onMount) this.runInWatchScope(() => this.onMount())
    return el
  }
  private runInWatchScope<T>(callback: () => T): T {
    const previous = activeWatchScope
    const scope = widgetWatchers.get(this)
    activeWatchScope = scope
      ? {
          widget: this,
          scope,
        }
      : undefined
    try {
      return callback()
    } finally {
      activeWatchScope = previous
    }
  }
  private unmountElement(): void {
    if (!this.mounted || !this.node) return
    stopWidgetWatchers(this)
    this.onUnmount()
    this.clean()
    if (this.handlers)
      for (const [name, listeners] of this.handlers) {
        for (const listener of listeners.values()) this.node.removeEventListener(name, listener)
      }
    this.child?.dispose()
    this.child = undefined
    if (
      this.render === Widget.prototype.render &&
      (typeof this.content === 'string' || typeof this.content === 'number')
    )
      this.node.firstChild?.remove()
    if (this.rootWidget) {
      this.rootWidget.unmount()
      this.rootWidget = undefined
    } else this.node.remove()
    this.node = undefined
    this.mounted = false
  }
  /** @internal Whether mounting produces one persistent native root. */
  get hasStableRoot(): boolean {
    return this.render === Widget.prototype.render
  }

  /** Mount a widget's native or forwarded root. */
  mountTo(parent: Node, before: Node | null = null): Node {
    if (this.mounted) throw new Error('Widget is already mounted')
    return this.mountElement(parent, before)
  }
  unmount(): void {
    this.unmountElement()
    this.clean()
  }

  clean() {
    const cleanups = this.cleanups
    this.cleanups = undefined
    if (!cleanups) return
    for (const cleanup of cleanups) {
      cleanup()
    }
  }
}
