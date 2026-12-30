import {
  isMapped,
  isReactive,
  type Mapped,
  type Reactive,
  watch as watchEffect,
} from '../../core/src/index.js'
import { untracked } from '../../core/src/reactivity.js'
import { mountMapped } from './mapping.js'
import type { Widget } from './widget.js'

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
export type Mounted = {
  dispose(): void
}
export type MountedRange = Mounted & {
  readonly first: Node
  readonly last: Node
}

export type MountedChild = Widget | Mounted

export function isText(content: Content): content is string | number {
  return typeof content === 'string' || typeof content === 'number'
}

// Supply the constructor once to keep the runtime dependency one-way.
export function createRenderer(WidgetClass: typeof Widget) {
  function disposeChild(child: MountedChild | undefined): void {
    if (child instanceof WidgetClass) child.unmount()
    else child?.dispose()
  }

  function collectItems(content: Content, items: Content[], widgets: Set<Widget>): void {
    if (Array.isArray(content) && !isReactive(content)) {
      for (const item of content) collectItems(item, items, widgets)
      return
    }
    if (content instanceof WidgetClass) {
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

  function mountText(content: string | number, parent: Node, before: Node | null): MountedRange {
    const text = document.createTextNode(String(content))
    parent.insertBefore(text, before)
    return {
      first: text,
      last: text,
      dispose: () => text.remove(),
    }
  }

  function mountRow(content: Content, parent: Node, before: Node | null): MountedRange {
    if (isText(content)) return mountText(content, parent, before)
    if (content instanceof WidgetClass && content.hasStableRoot) {
      const node = content.mountTo(parent, before)
      return {
        first: node,
        last: node,
        dispose: () => content.unmount(),
      }
    }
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
      }
    } catch (error) {
      first.remove()
      last.remove()
      throw error
    }
  }

  function mountReactive(
    content: Readonly<Reactive<Content>> | (() => Content),
    parent: Node,
    before: Node | null,
    soleContent: boolean,
  ): Mounted {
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
        if (child && next === current && (next instanceof WidgetClass || isMapped(next))) return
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

  const empty: Mounted = {
    dispose() {},
  }

  function mountContent(
    content: Content,
    parent: Node,
    before: Node | null,
    soleContent = false,
  ): MountedChild {
    if (content == null || typeof content === 'boolean') return empty
    if (isText(content)) return mountText(content, parent, before)
    if (content instanceof WidgetClass) {
      content.mountTo(parent, before)
      return content
    }
    if (isMapped(content)) return mountMapped(content, parent, before, mountRow)
    if (isReactive(content) || typeof content === 'function')
      return mountReactive(content, parent, before, soleContent)
    return mountItems(flattenItems(content), parent, before)
  }

  return {
    mountContent,
    disposeChild,
  }
}
