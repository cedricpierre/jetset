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
import { isReactiveProxy, untracked } from '../../core/src/reactivity.js'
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
  closed?: boolean
  watchers?: Set<() => void>
}
const widgetWatchers = new WeakMap<WidgetLifecycle, WatchScope>()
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

function stopWidgetWatchers(widget: WidgetLifecycle): void {
  const scope = widgetWatchers.get(widget)
  if (!scope) return
  widgetWatchers.delete(widget)
  scope.closed = true
  if (scope.watchers) for (const stop of scope.watchers) stop()
}

type ClassOwner = {
  count: number
  added: boolean
}
const classOwners = new WeakMap<Element, Map<string, ClassOwner>>()

function isDynamicClass(value: ClassValue): boolean {
  if (typeof value === 'function') return true
  if (!value || typeof value !== 'object') return false
  if (isReactive(value) || isReactiveProxy(value)) return true
  if (Array.isArray(value)) {
    for (const key of Object.keys(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key)
      if (descriptor && ('get' in descriptor || isDynamicClass(descriptor.value))) return true
    }
    return false
  }
  return Object.values(Object.getOwnPropertyDescriptors(value)).some(
    (descriptor) =>
      descriptor.enumerable &&
      ('get' in descriptor ||
        typeof descriptor.value === 'function' ||
        isReactive(descriptor.value)),
  )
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

function addStaticClass(el: Element, name: string): void {
  // A permanent class can be added after a forwarded root's reactive binding.
  const owner = classOwners.get(el)?.get(name)
  if (owner) owner.added = false
  el.classList.add(name)
}

function addStaticClasses(el: Element, value: ClassValue): void {
  if (typeof value === 'string' && !/[\t\n\f\r ]/.test(value)) {
    if (value) addStaticClass(el, value)
  } else visitClasses(value, (name) => addStaticClass(el, name))
}

function classWriter(el: Element): (next?: Set<string>) => void {
  // Only reactive classes require ownership counts on a shared root.
  const classes = classOwners.get(el) ?? new Map<string, ClassOwner>()
  classOwners.set(el, classes)
  let previous: Set<string> | undefined
  return (next) => {
    if (previous)
      for (const name of previous) {
        if (next?.has(name)) continue
        const owner = classes.get(name)
        if (!owner) continue
        owner.count--
        if (owner.count === 0) {
          if (owner.added) el.classList.remove(name)
          classes.delete(name)
        }
      }
    if (next)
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

type Binding<E extends HTMLElement> = {
  key: string | undefined
  start(element: E): (() => void) | undefined
  stop?: (() => void) | undefined
  once?: boolean
}

type MountedChild = Widget | Mounted

function disposeChild(child: MountedChild | undefined): void {
  if (child instanceof Widget) child.unmount()
  else child?.dispose()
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

function flattenItems(content: readonly Content[]): Content[] {
  const items: Content[] = []
  collectItems(content, items, new Set())
  return items
}

function mountItems(items: readonly Content[], parent: Node, before: Node | null): Mounted {
  const children: MountedChild[] = []
  const dispose = () => {
    for (const child of children) disposeChild(child)
  }
  try {
    for (const item of items) children.push(mountContent(item, parent, before))
    return {
      dispose,
    }
  } catch (error) {
    dispose()
    throw error
  }
}

function mountContent(
  content: Content,
  parent: Node,
  before: Node | null,
  mode: 'row',
): MountedRange
function mountContent(
  content: Content,
  parent: Node,
  before: Node | null,
  mode?: boolean,
): MountedChild
function mountContent(
  content: Content,
  parent: Node,
  before: Node | null,
  mode: boolean | 'row' = false,
): MountedChild | MountedRange {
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
          disposeChild(child)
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
    if (mode !== 'row') return content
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
    let child: MountedChild | undefined
    let current: Content
    let textNode: Text | undefined
    let stop: (() => void) | undefined
    function dispose() {
      stop?.()
      disposeChild(child)
      textNode?.remove()
      end?.remove()
    }
    function clearChild() {
      disposeChild(child)
      child = undefined
    }
    function replace() {
      clearChild()
      const next = current
      if (!end) {
        end = document.createComment('jetset:end')
        parent.insertBefore(end, textNode ?? before)
      }
      textNode?.remove()
      textNode = undefined
      if (next == null || typeof next === 'boolean') return
      child = Array.isArray(next) ? mountItems(next, parent, end) : mountContent(next, parent, end)
    }
    try {
      stop = watchEffect(() => {
        const next = typeof content === 'function' ? content() : (content.value as Content)
        if (isText(next)) {
          const text = String(next)
          if (textNode) {
            if (textNode.data !== text) textNode.data = text
            return
          }
          if (child) untracked(clearChild)
          current = undefined
          textNode = document.createTextNode(text)
          parent.insertBefore(textNode, end ?? before)
          if (soleContent && end) {
            end.remove()
            end = undefined
          }
          return
        }
        if (child && next === current && (next instanceof Widget || isMapped(next))) return
        // Read array structure in the effect, but keep child hooks outside it.
        current = Array.isArray(next) ? flattenItems(next) : next
        untracked(replace)
      })
    } catch (error) {
      dispose()
      throw error
    }
    return {
      dispose,
    }
  }
  if (Array.isArray(content)) return mountItems(flattenItems(content), parent, before)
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

type Handler = {
  name: string
  callback: EventListener
  listener: EventListener
}

function isText(content: Content): content is string | number {
  return typeof content === 'string' || typeof content === 'number'
}

/** A persistent native root, or a component forwarding a rendered widget. */
export abstract class Widget<E extends HTMLElement = HTMLElement> {
  private readonly content: Content
  private readonly tagName: string | undefined
  private node: E | undefined
  private mounted = false
  private child: MountedChild | undefined
  private bindings: Binding<E>[] | undefined
  private handlers: Handler[] | undefined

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
    return this.attr('id', value ?? crypto.randomUUID())
  }

  attr(name: string, value: Value<string | number | boolean | null | undefined>): this {
    return this.bind(
      value,
      (el, next) => writeAttribute(el, next, name),
      undefined,
      `attr:${name.toLowerCase()}`,
    )
  }

  data(name: string, value: Value<string | number | boolean | null | undefined>): this {
    return this.attr(`data-${name}`, value)
  }

  style(value: StyleInput): this {
    if (Array.isArray(value)) {
      for (const entry of value) this.style(entry)
    } else {
      for (const [property, declaration] of Object.entries(value))
        this.bind(
          declaration as StyleDeclaration,
          (el, next) => writeStyle(el, next, property),
          undefined,
          `style:${property}`,
        )
    }
    return this
  }

  class(value: ClassValue): this {
    if (!isDynamicClass(value)) return this.bind(value, addStaticClasses)
    let write: ReturnType<typeof classWriter> | undefined
    return this.bind(
      () => {
        const names = new Set<string>()
        visitClasses(value, (name) => names.add(name))
        return names
      },
      (el, names) => {
        write ??= classWriter(el)
        write(names)
      },
      undefined,
      undefined,
      () => {
        write?.()
        write = undefined
      },
    )
  }

  on<K extends keyof HTMLElementEventMap>(
    name: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ): this
  on(name: string, handler: EventListener): this
  on(name: string, handler: EventListener): this {
    if (this.handlers?.some((entry) => entry.name === name && entry.callback === handler))
      return this
    const widget = this
    const listener = function (this: EventTarget, event: Event) {
      widget.inScope(() => handler.call(this, event))
    }
    this.handlers ??= []
    this.handlers.push({
      name,
      callback: handler,
      listener,
    })
    if (this.mounted) {
      if (!widgetWatchers.has(this)) widgetWatchers.set(this, {})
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

  /** Literals need no retained binding when a native element already exists. */
  protected bind<T>(
    value: Value<T>,
    write: (element: E, value: T) => void,
    update?: {
      event: string
      read: (element: E) => NoInfer<T>
      shouldRead?: (element: E) => boolean
    },
    key?: string,
    reset?: () => void,
  ): this {
    if (key !== undefined && this.bindings) {
      const index = this.bindings.findIndex((binding) => binding.key === key)
      if (index >= 0) this.bindings.splice(index, 1)[0]?.stop?.()
      if (!this.bindings.length) this.bindings = undefined
    }

    const literal = typeof value !== 'function' && !isReactive(value)
    const once = literal && this.hasStableRoot
    if (once && this.node) {
      write(this.node, value as T)
      return this
    }

    const binding: Binding<E> = {
      key,
      once,
      start: (el) => {
        if (literal) write(el, value as T)
        const stop = literal ? undefined : watchValue(value, (next) => write(el, next))
        return stop && reset
          ? () => {
              stop()
              reset()
            }
          : (stop ?? reset)
      },
    }
    this.bindings ??= []
    this.bindings.push(binding)
    if (this.mounted) this.activate(binding)
    if (update && isWritableReactive(value))
      this.on(update.event, () => {
        const el = this.element
        if (el && (update.shouldRead?.(el) ?? true)) value.value = update.read(el)
      })
    return this
  }

  private activate(binding: Binding<E>): void {
    const el = this.element
    if (!el || binding.stop) return
    const stop = binding.start(el)
    if (!stop) return
    if (this.mounted && this.bindings?.includes(binding)) binding.stop = stop
    else stop()
  }

  private createElement(): E {
    const el = document.createElement(this.tagName ?? 'div') as E
    if (this.hasStableRoot && isText(this.content))
      el.insertBefore(document.createTextNode(String(this.content)), null)
    return el
  }

  private inScope<T>(callback: () => T): T {
    const previous = activeWatchScope
    activeWatchScope = widgetWatchers.get(this)
    try {
      return callback.call(this)
    } finally {
      activeWatchScope = previous
    }
  }

  mountTo(parent: Node, before: Node | null = null): Node {
    if (this.mounted) throw new Error('Widget is already mounted')
    const native = this.hasStableRoot
    if (!native || this.handlers || this.onMount !== Widget.prototype.onMount)
      widgetWatchers.set(this, {})

    let hookStarted = false
    try {
      const content = native ? this.content : this.inScope(this.render)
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
      if (this.bindings) {
        for (const binding of this.bindings) this.activate(binding)
        if (native && this.mounted && this.bindings?.some((binding) => binding.once)) {
          this.bindings = this.bindings.filter((binding) => !binding.once)
          if (!this.bindings.length) this.bindings = undefined
        }
      }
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
        this.inScope(this.onMount)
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

  clean(): void {
    if (this.bindings)
      for (const binding of this.bindings) {
        const stop = binding.stop
        binding.stop = undefined
        stop?.()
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
