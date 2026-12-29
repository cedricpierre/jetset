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
  if (Array.isArray(value)) return value.some(isDynamicClass)
  if (value && typeof value === 'object')
    return Object.values(value).some(
      (condition) => typeof condition === 'function' || isReactive(condition),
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
  name: string,
  value: string | number | boolean | null | undefined,
): void {
  const serialized = value === false || value == null ? null : value === true ? '' : String(value)
  if (el.getAttribute(name) === serialized) return
  if (serialized === null) el.removeAttribute(name)
  else el.setAttribute(name, serialized)
}

function collectStyles(input: StyleInput, declarations: Map<string, StyleDeclaration>): void {
  if (Array.isArray(input)) {
    for (const entry of input) collectStyles(entry, declarations)
    return
  }
  for (const [property, value] of Object.entries(input)) {
    // Keep the last declaration in order, including relative to CSS shorthands.
    declarations.delete(property)
    declarations.set(property, value)
  }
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
  private content: Content
  private tagName: string | undefined
  private classes?: ClassValue[]
  private styles?: StyleInput[]
  private attributes?: Array<
    [
      string,
      Value<string | number | boolean | null | undefined>,
    ]
  >
  private handlers: Map<string, Map<EventListener, EventListener>> | undefined
  private bindings?: Array<() => void>
  private cleanups: Array<() => void> | undefined
  private child: Mounted | undefined
  private rootWidget: Widget | undefined
  private node: E | undefined
  // Native widgets prepare a detached root; public element still means mounted.
  private prepared: E | undefined
  private staticText: Text | undefined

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
    return this.node
  }
  id(value?: Value<string>): this {
    return this.attr('id', value ?? crypto.randomUUID())
  }
  tag(name: WidgetTag<E>): this {
    if (this.node) throw new Error('Cannot change a widget tag after mounting')
    const tag = name.toLowerCase()
    if (this.tagName !== tag) {
      this.tagName = tag
      this.prepareNative()
      if (this.prepared) {
        this.applyStaticAttributes(this.prepared)
        if (this.classes)
          for (const value of this.classes)
            if (typeof value === 'string') addStaticClasses(this.prepared, value)
      }
    }
    return this
  }
  class(value: ClassValue): this {
    this.classes ??= []
    this.classes.push(value)
    if (this.prepared && typeof value === 'string') {
      addStaticClasses(this.prepared, value)
    }
    return this
  }
  style(value: StyleInput): this {
    this.styles ??= []
    this.styles.push(value)
    return this
  }
  attr(name: string, value: Value<string | number | boolean | null | undefined>): this {
    this.attributes ??= []
    this.attributes.push([
      name,
      value,
    ])
    if (this.prepared && canPrepareAttribute(name, value)) {
      writeAttribute(this.prepared, name, value)
    }
    return this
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
    this.node?.removeEventListener(name, listener)
    return this
  }
  onMount(): void {}
  onUnmount(): void {}

  /** Write to the mounted element and optionally update a reactive value on a DOM event. */
  protected bind<T>(
    value: Value<T>,
    write: (element: E, value: T) => void,
    update?: {
      event: string
      read: (element: E) => NoInfer<T>
      shouldRead?: (element: E) => boolean
    },
  ): this {
    this.bindings ??= []
    this.bindings.push(() => {
      const element = this.node
      if (!element) throw new Error('Cannot bind a property before mounting a widget')
      this.applyBinding(value, (next) => write(element, next))
    })

    if (update && isWritableReactive(value)) {
      this.on(update.event, () => {
        const element = this.node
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

  private prepareNative(): void {
    this.prepared = undefined
    this.staticText = undefined
    if (
      this.render !== Widget.prototype.render ||
      typeof document === 'undefined' ||
      this.tagName?.includes('-')
    )
      return
    const el = document.createElement(this.tagName ?? 'div') as E
    if (typeof this.content === 'string' || typeof this.content === 'number') {
      this.staticText = document.createTextNode(String(this.content))
      el.insertBefore(this.staticText, null)
    }
    this.prepared = el
  }

  private applyStaticAttributes(el: E): void {
    if (!this.attributes) return
    for (const [name, value] of this.attributes) {
      if (canPrepareAttribute(name, value)) writeAttribute(el, name, value)
    }
  }

  // The same binding path serves modifiers and protected bind(), with no cleanup
  // or observer allocation for literal values.
  private applyBinding<T>(value: Value<T>, write: (next: T) => void): void {
    this.addCleanup(watchValue(value, write))
  }

  private applyModifiers(el: E, prepared = false): void {
    if (this.classes) {
      let dynamic: ClassValue[] | undefined
      for (const value of this.classes) {
        if (isDynamicClass(value)) {
          dynamic ??= []
          dynamic.push(value)
        } else if (!prepared || typeof value !== 'string') addStaticClasses(el, value)
      }
      if (dynamic) {
        const values = dynamic
        this.applyBinding(() => {
          const names = new Set<string>()
          for (const value of values) visitClasses(value, (name) => names.add(name))
          return names
        }, classWriter(el))
      }
    }
    if (this.styles?.length) {
      let declarations: Iterable<
        [
          string,
          StyleDeclaration,
        ]
      >
      const first = this.styles[0]
      if (this.styles.length === 1 && first && !Array.isArray(first)) {
        declarations = Object.entries(first)
      } else {
        const merged = new Map<string, StyleDeclaration>()
        collectStyles(this.styles, merged)
        declarations = merged
      }
      for (const [property, value] of declarations) {
        this.applyBinding(value, (next) => {
          const serialized = next == null ? '' : String(next)
          if (property.startsWith('--')) {
            if (el.style.getPropertyValue(property) === serialized) return
            if (next == null) el.style.removeProperty(property)
            else el.style.setProperty(property, serialized)
          } else if (Reflect.get(el.style, property) !== serialized) {
            Reflect.set(el.style, property, serialized)
          }
        })
      }
    }
    if (this.attributes) {
      // Preserve modifier order when a reactive and a static attribute overlap.
      const replay =
        !prepared || this.attributes.some(([name, value]) => !canPrepareAttribute(name, value))
      if (replay)
        for (const [name, value] of this.attributes)
          this.applyBinding(value, (next) => writeAttribute(el, name, next))
    }
    if (this.bindings) for (const bind of this.bindings) bind()
    if (this.handlers)
      for (const [name, listeners] of this.handlers) {
        for (const listener of listeners.values()) el.addEventListener(name, listener)
      }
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
    if (!native) {
      this.prepared = undefined
      this.staticText = undefined
    }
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
      this.applyModifiers(this.node)
      this.runInWatchScope(() => this.onMount())
      return this.node
    }
    const prepared = native ? this.prepared : undefined
    this.prepared = undefined
    const el = prepared ?? (document.createElement(this.tagName ?? 'div') as E)
    this.node = el
    parent.insertBefore(el, before)
    this.applyModifiers(el, !!prepared)
    if (typeof content === 'string' || typeof content === 'number') {
      if (!prepared) {
        this.staticText = document.createTextNode(String(content))
        el.insertBefore(this.staticText, null)
      }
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
    if (!this.node) return
    stopWidgetWatchers(this)
    this.onUnmount()
    this.clean()
    if (this.handlers)
      for (const [name, listeners] of this.handlers) {
        for (const listener of listeners.values()) this.node.removeEventListener(name, listener)
      }
    this.child?.dispose()
    this.child = undefined
    this.staticText?.remove()
    this.staticText = undefined
    if (this.rootWidget) {
      this.rootWidget.unmount()
      this.rootWidget = undefined
    } else this.node.remove()
    this.node = undefined
  }
  /** @internal Whether mounting produces one persistent native root. */
  get hasStableRoot(): boolean {
    return this.render === Widget.prototype.render
  }

  /** Mount a widget's native or forwarded root. */
  mountTo(parent: Node, before: Node | null = null): Node {
    if (this.node) throw new Error('Widget is already mounted')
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
