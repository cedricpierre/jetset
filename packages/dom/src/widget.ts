import { isReactive, type Reactive, watch } from '../../core/src/index.js'

export type Value<T> = T | Reactive<T> | (() => T)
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
export type Style = Partial<Record<Extract<keyof CSSStyleDeclaration, string>, CSSValue>> &
  Partial<Record<`--${string}`, CSSValue>>
type Key = string | number
type Mounted = { nodes: Node[]; dispose(): void }
type WidgetTag<E extends HTMLElement> = HTMLElement extends E
  ? string
  : {
      [K in keyof HTMLElementTagNameMap]: HTMLElementTagNameMap[K] extends E ? K : never
    }[keyof HTMLElementTagNameMap]

function dynamic<T>(value: Value<T>, apply: (next: T) => void): () => void {
  if (isReactive(value)) return watch(() => apply(value.value as T))
  if (typeof value === 'function') return watch(() => apply((value as () => T)()))
  apply(value as T)
  return () => {}
}
function insert(parent: Node, child: Node, before: Node | null): void {
  parent.insertBefore(child, before)
}
function keyedWidgets(content: Content): Widget[] | undefined {
  if (!Array.isArray(content) || !content.length) return undefined
  const items: Widget[] = []
  const keys = new Set<Key>()
  for (const item of content) {
    if (!(item instanceof Widget) || item.keyValue === undefined || keys.has(item.keyValue))
      return undefined
    keys.add(item.keyValue)
    items.push(item)
  }
  return items
}

function mountContent(content: Content, parent: Node, before: Node | null): Mounted {
  if (content instanceof Widget) {
    const node = content.mountTo(parent, before)
    return {
      get nodes() {
        const element = content.element
        return element && element !== node ? [element, node] : [node]
      },
      dispose: () => content.unmount(),
    }
  }
  if (isReactive(content) || typeof content === 'function') {
    const start = document.createComment('jetset:start')
    const end = document.createComment('jetset:end')
    insert(parent, start, before)
    insert(parent, end, before)
    let mounted: Mounted | undefined
    let textNode: Text | undefined
    let keyed = new Map<Key, { widget: Widget; mounted: Mounted }>()
    const stop = dynamic(content as Value<Content>, (next) => {
      if (typeof next === 'string' || typeof next === 'number') {
        if (keyed.size) {
          for (const item of keyed.values()) item.mounted.dispose()
          keyed.clear()
        }
        if (mounted) {
          mounted.dispose()
          mounted = undefined
        }
        if (!textNode) {
          textNode = document.createTextNode('')
          insert(parent, textNode, end)
        }
        textNode.data = String(next)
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
        const existing = keyed
        const replacement = new Map<Key, { widget: Widget; mounted: Mounted }>()
        for (const item of items) {
          const key = item.keyValue
          if (key === undefined) continue
          const previous = existing.get(key)
          const record = previous ?? { widget: item, mounted: mountContent(item, parent, end) }
          replacement.set(key, record)
          for (const node of record.mounted.nodes) insert(parent, node, end)
        }
        for (const [key, record] of existing) if (!replacement.has(key)) record.mounted.dispose()
        keyed = replacement
        return
      }
      if (keyed.size) {
        for (const record of keyed.values()) record.mounted.dispose()
        keyed.clear()
      }
      mounted?.dispose()
      mounted = mountContent(next, parent, end)
    })
    return {
      nodes: [start, end],
      dispose: () => {
        stop()
        mounted?.dispose()
        for (const record of keyed.values()) record.mounted.dispose()
        textNode?.remove()
        start.remove()
        end.remove()
      },
    }
  }
  if (Array.isArray(content)) {
    const children = content.map((item) => mountContent(item, parent, before))
    return {
      nodes: children.flatMap((item) => item.nodes),
      dispose: () => {
        for (const item of children) item.dispose()
      },
    }
  }
  if (content === null || content === undefined || typeof content === 'boolean')
    return { nodes: [], dispose: () => {} }
  const text = document.createTextNode(String(content))
  insert(parent, text, before)
  return { nodes: [text], dispose: () => text.remove() }
}

const UNITLESS = new Set([
  'opacity',
  'zIndex',
  'fontWeight',
  'lineHeight',
  'flex',
  'flexGrow',
  'flexShrink',
  'order',
  'zoom',
  'gridRow',
  'gridColumn',
])
function cssName(name: string): string {
  return name.startsWith('--') ? name : name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
}

/** Persistent widget with native DOM ownership and explicit lifecycle. */
export abstract class Widget<E extends HTMLElement = HTMLElement> {
  private content: Content
  private tagName: string | undefined
  private classes: Value<string>[] = []
  private styles: Style[] = []
  private attributes: Array<[string, Value<string | number | boolean | null | undefined>]> = []
  private handlers: Array<[string, EventListener]> = []
  private bindings: Array<() => () => void> = []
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
      ? [content?: Content, tagName?: WidgetTag<E>]
      : [content: Content, tagName: WidgetTag<E>]
  ) {
    if (new.target === Widget) throw new TypeError('Widget is abstract; use a concrete widget class')
    this.content = content
    this.tagName = tagName?.toLowerCase()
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
      console.log(value)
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
  class(value: Value<string>): this {
    this.classes.push(value)
    return this
  }
  style(value: Style): this {
    this.styles.push(value)
    return this
  }
  attr(name: string, value: Value<string | number | boolean | null | undefined>): this {
    this.attributes.push([name, value])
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
    this.handlers.push([name, handler])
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
    options?: { skipEqual?: boolean },
  ): this
  protected bind<T>(
    value: Value<T>,
    binding: { read: (element: E) => T; write: (element: E, value: T) => void },
    event: string,
  ): this
  protected bind<T, K extends keyof E & string>(
    value: Value<T>,
    binding:
      | K
      | ((element: E, value: T) => void)
      | { read: (element: E) => T; write: (element: E, value: T) => void },
    event?: string,
    options?: { skipEqual?: boolean },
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

  private applyModifiers(el: E): void {
    for (const value of this.classes) {
      let previous: string[] = []
      this.cleanups.push(
        dynamic(value, (next) => {
          for (const name of previous) el.classList.remove(name)
          previous = next.split(/\s+/).filter(Boolean)
          for (const name of previous) el.classList.add(name)
        }),
      )
    }
    for (const styles of this.styles) {
      for (const [property, value] of Object.entries(styles)) {
        this.cleanups.push(
          dynamic(value, (next) => {
            const name = cssName(property)
            if (next === undefined || next === null) el.style.removeProperty(name)
            else
              el.style.setProperty(
                name,
                typeof next === 'number' && next !== 0 && !UNITLESS.has(property)
                  ? `${next}px`
                  : String(next),
              )
          }),
        )
      }
    }
    for (const [name, value] of this.attributes) {
      this.cleanups.push(
        dynamic(value, (next) => {
          if (next === false || next === null || next === undefined) el.removeAttribute(name)
          else if (next === true) el.setAttribute(name, '')
          else el.setAttribute(name, String(next))
        }),
      )
    }
    for (const bind of this.bindings) this.cleanups.push(bind())
    for (const [name, handler] of this.handlers) {
      el.addEventListener(name, handler)
      this.cleanups.push(() => el.removeEventListener(name, handler))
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
    insert(parent, el, before)
    this.applyModifiers(el)
    this.child = mountContent(content, el, null)
    this.onMount()
    return el
  }
  private unmountElement(): void {
    if (!this.node) return
    this.onUnmount()
    for (const cleanup of this.cleanups.splice(0)) cleanup()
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
    insert(parent, anchor, before)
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

