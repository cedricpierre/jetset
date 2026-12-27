import { isReactive, type Reactive, watch } from '../../core/src/index.js'

export type Value<T> = T | Reactive<T> | (() => T)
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
  | string
  | number
  | boolean
  | null
  | undefined
  | Reactive<Content>
  | (() => Content)
  | readonly Content[]
type CSSValue = Value<string | number | null | undefined>
type CSSProperty = {
  [K in keyof CSSStyleDeclaration]: K extends string
    ? CSSStyleDeclaration[K] extends string
      ? K
      : never
    : never
}[keyof CSSStyleDeclaration]
type KebabCase<S extends string> = S extends `${infer First}${infer Rest}`
  ? `${First extends Lowercase<First> ? First : `-${Lowercase<First>}`}${KebabCase<Rest>}`
  : S
type CSSName<S extends string> = S extends `webkit${string}` ? `-${KebabCase<S>}` : KebabCase<S>
type StyleProperty = Exclude<CSSProperty, 'cssText' | 'cssFloat'>
export type Style = Partial<
  Record<StyleProperty | CSSName<StyleProperty> | 'cssFloat' | 'float' | `--${string}`, CSSValue>
>
type Key = string | number
type Mounted = {
  nodes: Node[]
  dispose(): void
}
type WidgetTag<E extends HTMLElement> = HTMLElement extends E
  ? string
  : {
      [K in keyof HTMLElementTagNameMap]: HTMLElementTagNameMap[K] extends E ? K : never
    }[keyof HTMLElementTagNameMap]

function dynamic<T>(value: Value<T>, apply: (next: T) => void): (() => void) | undefined {
  if (isReactive(value)) return watch(() => apply(value.value as T))
  if (typeof value === 'function') return watch(() => apply((value as () => T)()))
  apply(value as T)
  return undefined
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

function collectClasses(value: ClassValue, names: Set<string>): void {
  if (typeof value === 'string') {
    for (const name of value.split(/[\t\n\f\r ]+/)) {
      if (name) names.add(name)
    }
  } else if (isReactive(value)) {
    collectClasses(value.value as ClassInput, names)
  } else if (typeof value === 'function') {
    collectClasses(value(), names)
  } else if (Array.isArray(value)) {
    for (const entry of value) collectClasses(entry, names)
  } else if (value && typeof value === 'object') {
    for (const [name, condition] of Object.entries(
      value as Readonly<Record<string, ClassCondition>>,
    )) {
      const enabled = isReactive(condition)
        ? condition.value
        : typeof condition === 'function'
          ? condition()
          : condition
      if (enabled) collectClasses(name, names)
    }
  }
}

function watchClasses(el: Element, values: readonly ClassValue[]): () => void {
  // A composing widget and its forwarded root can both own the same class.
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
  let previous = new Set<string>()
  return watch(() => {
    const next = new Set<string>()
    for (const value of values) collectClasses(value, next)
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
      if (previous.has(name)) continue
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
  })
}
function keyedWidgets(content: Content): Map<Key, Widget> | undefined {
  if (!Array.isArray(content) || !content.length) return undefined
  const items = new Map<Key, Widget>()
  for (const item of content) {
    if (!(item instanceof Widget)) return undefined
    const key = item.keyValue
    if (key === undefined || items.has(key)) return undefined
    items.set(key, item)
  }
  return items
}

function mountContent(content: Content, parent: Node, before: Node | null): Mounted {
  if (content instanceof Widget) {
    const node = content.mountTo(parent, before)
    return {
      get nodes() {
        const element = content.element
        return element && element !== node
          ? [
              element,
              node,
            ]
          : [
              node,
            ]
      },
      dispose: () => content.unmount(),
    }
  }
  if (isReactive(content) || typeof content === 'function') {
    const start = document.createComment('jetset:start')
    const end = document.createComment('jetset:end')
    parent.insertBefore(start, before)
    parent.insertBefore(end, before)
    let mounted: Mounted | undefined
    let textNode: Text | undefined
    let keyed = new Map<Key, Mounted>()
    const stop = dynamic(content as Value<Content>, (next) => {
      if (typeof next === 'string' || typeof next === 'number') {
        if (keyed.size) {
          for (const item of keyed.values()) item.dispose()
          keyed.clear()
        }
        if (mounted) {
          mounted.dispose()
          mounted = undefined
        }
        const text = String(next)
        if (textNode) {
          textNode.data = text
        } else {
          textNode = document.createTextNode(text)
          parent.insertBefore(textNode, end)
        }
        return
      }
      if (textNode) {
        textNode.remove()
        textNode = undefined
      }
      const items = keyedWidgets(next)
      if (items) {
        mounted?.dispose()
        mounted = undefined
        const replacement = new Map<Key, Mounted>()
        for (const [key, item] of items) {
          replacement.set(key, keyed.get(key) ?? mountContent(item, parent, end))
        }
        for (const [key, item] of keyed) if (!replacement.has(key)) item.dispose()

        // Walk from the end so each node has a stable insertion point.
        const nodes = [
          ...replacement.values(),
        ].flatMap((item) => item.nodes)
        let nextSibling: Node = end
        for (const node of nodes.reverse()) {
          if (node.nextSibling !== nextSibling) parent.insertBefore(node, nextSibling)
          nextSibling = node
        }
        keyed = replacement
        return
      }
      if (keyed.size) {
        for (const item of keyed.values()) item.dispose()
        keyed.clear()
      }
      mounted?.dispose()
      mounted = mountContent(next, parent, end)
    })
    return {
      nodes: [
        start,
        end,
      ],
      dispose: () => {
        stop?.()
        mounted?.dispose()
        for (const item of keyed.values()) item.dispose()
        textNode?.remove()
        start.remove()
        end.remove()
      },
    }
  }
  if (Array.isArray(content)) {
    const children = content.map((item) => mountContent(item, parent, before))
    return {
      get nodes() {
        return children.flatMap((item) => item.nodes)
      },
      dispose: () => {
        for (const item of children) item.dispose()
      },
    }
  }
  if (content === null || content === undefined || typeof content === 'boolean')
    return {
      nodes: [],
      dispose: () => {},
    }
  const text = document.createTextNode(String(content))
  parent.insertBefore(text, before)
  return {
    nodes: [
      text,
    ],
    dispose: () => text.remove(),
  }
}

const UNITLESS = new Set([
  'opacity',
  'z-index',
  'font-weight',
  'line-height',
  'flex',
  'flex-grow',
  'flex-shrink',
  'order',
  'zoom',
  'grid-row',
  'grid-row-start',
  'grid-row-end',
  'grid-column',
  'grid-column-start',
  'grid-column-end',
  'aspect-ratio',
  'column-count',
  'fill-opacity',
  'flood-opacity',
  'stop-opacity',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-miterlimit',
  'stroke-opacity',
  'stroke-width',
  'tab-size',
  '-webkit-line-clamp',
])
function cssName(name: string): string {
  if (name.startsWith('--')) return name
  if (name === 'cssFloat') return 'float'
  const kebab = name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
  return kebab.startsWith('webkit-') ? `-${kebab}` : kebab
}

/** Persistent widget with native DOM ownership and explicit lifecycle. */
export abstract class Widget<E extends HTMLElement = HTMLElement> {
  private content: Content
  private tagName: string | undefined
  private classes: ClassValue[] = []
  private styles: Style[] = []
  private attributes: Array<
    [
      string,
      Value<string | number | boolean | null | undefined>,
    ]
  > = []
  private handlers = new Map<string, Set<EventListener>>()
  private bindings: Array<() => (() => void) | undefined> = []
  private condition: Value<boolean> | undefined
  private cleanups: Array<() => void> = []
  private child: Mounted | undefined
  private rootWidget: Widget | undefined
  private node: E | undefined
  private anchor: Comment | undefined
  private stopCondition: (() => void) | undefined
  private identity: Key | undefined

  constructor(
    ...[content = [], tagName]: HTMLElement extends E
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
  }
  /** Override to compose widgets; the returned root has no additional wrapper. */
  render(): Content {
    return this.content
  }
  get element(): E | undefined {
    return this.node
  }
  get keyValue(): Key | undefined {
    return this.identity
  }

  id(value?: Value<string>): this {
    return this.attr('id', value ?? crypto.randomUUID())
  }
  key(value: Key): this {
    this.identity = value
    return this
  }
  tag(name: WidgetTag<E>): this {
    if (this.node || this.anchor) throw new Error('Cannot change a widget tag after mounting')
    this.tagName = name.toLowerCase()
    return this
  }
  class(value: ClassValue): this {
    this.classes.push(value)
    return this
  }
  style(value: Style): this {
    this.styles.push(value)
    return this
  }
  attr(name: string, value: Value<string | number | boolean | null | undefined>): this {
    this.attributes.push([
      name,
      value,
    ])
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
    let listeners = this.handlers.get(name)
    if (!listeners) {
      listeners = new Set<EventListener>()
      this.handlers.set(name, listeners)
    }
    listeners.add(handler)
    return this
  }
  /** Remove a listener from the current element and future mounts. */
  off<K extends keyof HTMLElementEventMap>(
    name: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ): this
  off(name: string, handler: EventListener): this
  off(name: string, handler: EventListener): this {
    const listeners = this.handlers.get(name)
    if (!listeners?.delete(handler)) return this
    if (!listeners.size) this.handlers.delete(name)
    this.node?.removeEventListener(name, handler)
    return this
  }
  when(condition: Value<boolean>): this {
    this.condition = condition
    return this
  }
  onMount(): void {}
  onUnmount(): void {}

  /** Apply a native property binding for the lifetime of the mounted element. */
  protected bind<T>(value: Value<T>, apply: (element: E, value: T) => void): this
  protected bind<K extends keyof E & string>(
    value: Value<E[K]>,
    property: K,
    event: string,
    options?: {
      skipEqual?: boolean
    },
  ): this
  protected bind<T>(
    value: Value<T>,
    binding: {
      read: (element: E) => T
      write: (element: E, value: T) => void
    },
    event: string,
  ): this
  protected bind<T, K extends keyof E & string>(
    value: Value<T>,
    binding:
      | K
      | ((element: E, value: T) => void)
      | {
          read: (element: E) => T
          write: (element: E, value: T) => void
        },
    event?: string,
    options?: {
      skipEqual?: boolean
    },
  ): this {
    this.bindings.push(() => {
      // Bindings start after mountElement assigns the native node.
      const element = this.node
      if (!element) throw new Error('Cannot bind a property before mounting a widget')
      if (typeof binding === 'function') return dynamic(value, (next) => binding(element, next))
      if (typeof binding === 'object') return dynamic(value, (next) => binding.write(element, next))
      return dynamic(value, (next) => {
        if (!options?.skipEqual || element[binding] !== next) element[binding] = next as E[K]
      })
    })

    if (event !== undefined && typeof binding !== 'function' && isReactive(value)) {
      this.on(event, () => {
        const element = this.node
        if (element) {
          value.value =
            typeof binding === 'string' ? (element[binding] as T) : binding.read(element)
        }
      })
    }
    return this
  }

  private addCleanup(cleanup: (() => void) | undefined): void {
    if (cleanup) this.cleanups.push(cleanup)
  }

  private applyModifiers(el: E): void {
    if (this.classes.length) this.addCleanup(watchClasses(el, this.classes.slice()))
    for (const styles of this.styles) {
      for (const [property, value] of Object.entries(styles)) {
        const name = cssName(property)
        const unitless = name.startsWith('--') || UNITLESS.has(name)
        this.addCleanup(
          dynamic(value, (next) => {
            if (next === undefined || next === null) el.style.removeProperty(name)
            else {
              const cssValue =
                typeof next === 'number' && next !== 0 && !unitless ? `${next}px` : String(next)
              el.style.setProperty(name, cssValue)
            }
          }),
        )
      }
    }
    for (const [name, value] of this.attributes) {
      this.addCleanup(
        dynamic(value, (next) => {
          if (next === false || next === null || next === undefined) el.removeAttribute(name)
          else if (next === true) el.setAttribute(name, '')
          else el.setAttribute(name, String(next))
        }),
      )
    }
    for (const bind of this.bindings) this.addCleanup(bind())
    for (const [name, listeners] of this.handlers) {
      for (const listener of listeners) el.addEventListener(name, listener)
    }
  }
  private mountElement(parent: Node, before: Node | null): E {
    const content = this.render()
    if (this.render !== Widget.prototype.render && content instanceof Widget) {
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
      this.onMount()
      return this.node
    }
    const el = document.createElement(this.tagName ?? 'div') as E
    this.node = el
    parent.insertBefore(el, before)
    this.applyModifiers(el)
    this.child = mountContent(content, el, null)
    this.onMount()
    return el
  }
  private unmountElement(): void {
    if (!this.node) return
    this.onUnmount()
    for (const cleanup of this.cleanups.splice(0)) cleanup()
    for (const [name, listeners] of this.handlers) {
      for (const listener of listeners) this.node.removeEventListener(name, listener)
    }
    this.child?.dispose()
    this.child = undefined
    if (this.rootWidget) {
      this.rootWidget.unmount()
      this.rootWidget = undefined
    } else this.node.remove()
    this.node = undefined
  }
  /** Mount a widget. Conditions have a stable anchor and truly unmount their element. */
  mountTo(parent: Node, before: Node | null = null): Node {
    if (this.node || this.anchor) throw new Error('Widget is already mounted')
    if (this.condition === undefined) return this.mountElement(parent, before)
    const anchor = document.createComment('jetset:when')
    this.anchor = anchor
    parent.insertBefore(anchor, before)
    this.stopCondition = dynamic(this.condition, (visible) => {
      if (visible && !this.node) this.mountElement(parent, anchor)
      if (!visible && this.node) this.unmountElement()
    })
    return anchor
  }
  unmount(): void {
    this.stopCondition?.()
    this.stopCondition = undefined
    this.unmountElement()
    for (const cleanup of this.cleanups.splice(0)) cleanup()
    this.anchor?.remove()
    this.anchor = undefined
  }
}
