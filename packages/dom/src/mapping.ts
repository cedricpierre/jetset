import type { Mapped, MappedEntry } from '../../core/src/index.js'
import type { Content, Mounted } from './widget.js'

type Row = Mounted & {
  readonly first: Node
  readonly last: Node
}

function range(start: Node, end: Node): Node[] {
  const nodes: Node[] = []
  for (let node: Node | null = start; node; node = node.nextSibling) {
    nodes.push(node)
    if (node === end) break
  }
  return nodes
}

/** Positions of retained entries in a longest increasing subsequence of their old indices. */
function stablePositions(
  entries: readonly MappedEntry<Content>[],
  previous: readonly MappedEntry<Content>[],
): Set<number> {
  const positions = new Map<MappedEntry<Content>, number>()
  previous.forEach((entry, index) => {
    positions.set(entry, index)
  })
  const indices = entries.map((entry) => positions.get(entry) ?? -1)
  const tails: number[] = []
  const predecessors: (number | undefined)[] = []
  for (const [index, oldIndex] of indices.entries()) {
    if (oldIndex < 0) continue
    // Find the first subsequence tail not smaller than this old index.
    let low = 0
    let high = tails.length
    const last = tails[high - 1]
    if (last !== undefined && (indices[last] ?? -1) < oldIndex) {
      // Common append-only/in-order case: no binary search needed.
      low = high
    }
    while (low < high) {
      const middle = (low + high) >>> 1
      const position = tails[middle]
      if (position !== undefined && (indices[position] ?? -1) < oldIndex) low = middle + 1
      else high = middle
    }
    predecessors[index] = tails[low - 1]
    tails[low] = index
  }
  const stable = new Set<number>()
  for (let index = tails[tails.length - 1]; index !== undefined; index = predecessors[index]) {
    stable.add(index)
  }
  return stable
}

export function mountMapped(
  mapping: Mapped<Content>,
  parent: Node,
  before: Node | null,
  mount: (content: Content, parent: Node, before: Node | null) => Mounted,
  mountSingle: (content: Content, parent: Node, before: Node | null) => Row | undefined,
): Mounted {
  const start = document.createComment('jetset:map')
  const end = document.createComment('jetset:end')
  parent.insertBefore(start, before)
  parent.insertBefore(end, before)
  const rows = new Map<MappedEntry<Content>, Row>()
  let previous: readonly MappedEntry<Content>[] | undefined = []
  let stop: (() => void) | undefined
  function dispose() {
    stop?.()
    for (const row of rows.values()) row.dispose()
    rows.clear()
    previous = []
    start.remove()
    end.remove()
  }
  try {
    stop = mapping.subscribe((entries) => {
      // Rebound plain records update their bindings independently. Do not touch
      // DOM ranges when the entry identities and their order are unchanged.
      if (
        previous &&
        previous.length === entries.length &&
        entries.every((entry, index) => entry === previous?.[index])
      ) {
        return
      }
      const stable = stablePositions(entries, previous ?? [])
      const retained = new Set(entries)
      // Only a completed reconciliation establishes the next known order.
      previous = undefined
      for (const [entry, row] of rows) {
        if (retained.has(entry)) continue
        row.dispose()
        rows.delete(entry)
      }
      for (const entry of entries) {
        if (rows.has(entry)) continue
        const single = mountSingle(entry.content, parent, end)
        if (single) {
          rows.set(entry, single)
          continue
        }
        const first = document.createComment('jetset:item')
        const last = document.createComment('jetset:end')
        parent.insertBefore(first, end)
        parent.insertBefore(last, end)
        try {
          const child = mount(entry.content, parent, last)
          rows.set(entry, {
            first,
            last,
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
      for (let index = entries.length - 1; index >= 0; index--) {
        const entry = entries[index]
        if (!entry) continue
        const row = rows.get(entry)
        if (!row) continue
        // Keep the longest already-ordered subsequence in place. Move other
        // ranges only if their trailing anchor is not already in position.
        if (!stable.has(index) && row.last.nextSibling !== next) {
          if (row.first === row.last) parent.insertBefore(row.first, next)
          else {
            for (const node of range(row.first, row.last).reverse()) {
              if (node.nextSibling !== next) parent.insertBefore(node, next)
              next = node
            }
          }
        }
        next = row.first
      }
      previous = entries
    })
  } catch (error) {
    dispose()
    throw error
  }
  return {
    dispose,
  }
}
