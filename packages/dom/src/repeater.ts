import type { Repeated, Repeater } from '../../core/src/index.js'
import type { Content, Mounted } from './widget.js'

function range(start: Node, end: Node): Node[] {
  const nodes: Node[] = []
  for (let node: Node | null = start; node; node = node.nextSibling) {
    nodes.push(node)
    if (node === end) break
  }
  return nodes
}

export function mountRepeater(
  repeater: Repeater<unknown, Content>,
  parent: Node,
  before: Node | null,
  mount: (content: Content, parent: Node, before: Node | null) => Mounted,
): Mounted {
  const start = document.createComment('jetset:repeat')
  const end = document.createComment('jetset:end')
  parent.insertBefore(start, before)
  parent.insertBefore(end, before)
  const rows = new Map<
    Repeated<Content>,
    Mounted & {
      readonly nodes: Node[]
    }
  >()
  let stop: (() => void) | undefined
  function dispose() {
    stop?.()
    for (const row of rows.values()) row.dispose()
    rows.clear()
    start.remove()
    end.remove()
  }
  try {
    stop = repeater.subscribe((entries) => {
      const retained = new Set(entries)
      for (const [entry, row] of rows) {
        if (retained.has(entry)) continue
        row.dispose()
        rows.delete(entry)
      }
      for (const entry of entries) {
        if (rows.has(entry)) continue
        const first = document.createComment('jetset:item')
        const last = document.createComment('jetset:end')
        parent.insertBefore(first, end)
        parent.insertBefore(last, end)
        try {
          const child = mount(entry.content, parent, last)
          rows.set(entry, {
            get nodes() {
              return range(first, last)
            },
            dispose() {
              child.dispose()
              first.remove()
              last.remove()
            },
          })
        } catch (error) {
          first.remove()
          last.remove()
          throw error
        }
      }
      let next: Node = end
      for (const entry of [
        ...entries,
      ].reverse()) {
        const row = rows.get(entry)
        if (!row) continue
        for (const node of row.nodes.reverse()) {
          if (node.nextSibling !== next) parent.insertBefore(node, next)
          next = node
        }
      }
    })
  } catch (error) {
    dispose()
    throw error
  }
  return {
    dispose,
  }
}
