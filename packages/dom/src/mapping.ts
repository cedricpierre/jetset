import type { Mapped, MappedEntry } from '../../core/src/index.js'
import type { Content, Mounted, MountedRange } from './content.js'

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

// A swap needs one move for adjacent rows and two otherwise. Fragments
// and permutations with any other changed position use the general LIS path.
function swapRows(
  old: readonly MappedEntry<Content>[],
  entries: readonly MappedEntry<Content>[],
  first: number,
  last: number,
  rows: Map<MappedEntry<Content>, MountedRange>,
  parent: Node,
): boolean {
  const a = old[first]
  const b = old[last]
  if (!a || !b || a !== entries[last] || b !== entries[first]) return false
  for (let i = first + 1; i < last; i++) if (old[i] !== entries[i]) return false
  const left = rows.get(a)
  const right = rows.get(b)
  if (!left || !right || left.first !== left.last || right.first !== right.last) return false
  const after = right.last.nextSibling
  parent.insertBefore(right.first, left.first)
  if (last > first + 1) parent.insertBefore(left.first, after)
  return true
}

export function mountMapped(
  mapping: Mapped<Content>,
  parent: Node,
  before: Node | null,
  mount: (content: Content, parent: Node, before: Node | null) => MountedRange,
): Mounted {
  const start = document.createComment('jetset:map')
  const end = document.createComment('jetset:end')
  parent.insertBefore(start, before)
  parent.insertBefore(end, before)
  const rows = new Map<MappedEntry<Content>, MountedRange>()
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
      const old = previous
      const shared = old ? Math.min(old.length, entries.length) : 0
      let prefix = 0
      while (old && prefix < shared && entries[prefix] === old[prefix]) prefix++
      if (old && prefix === shared && old.length === entries.length) return

      // A failed mount invalidates the known order until a full reconciliation succeeds.
      previous = undefined
      if (old) {
        let suffix = 0
        while (
          suffix < shared - prefix &&
          old[old.length - 1 - suffix] === entries[entries.length - 1 - suffix]
        )
          suffix++

        // Append, truncate or remove one contiguous block without scanning DOM siblings.
        if (prefix === old.length || prefix + suffix === entries.length) {
          for (let i = prefix; i < old.length - suffix; i++) {
            const entry = old[i]
            if (!entry) continue
            rows.get(entry)?.dispose()
            rows.delete(entry)
          }
          if (prefix === old.length) {
            for (let i = prefix; i < entries.length; i++) {
              const entry = entries[i]
              if (entry) rows.set(entry, mount(entry.content, parent, end))
            }
          }
          previous = entries
          return
        }
        if (
          old.length === entries.length &&
          swapRows(old, entries, prefix, shared - suffix - 1, rows, parent)
        ) {
          previous = entries
          return
        }
      }
      const stable = stablePositions(entries, old ?? [])
      const retained = new Set(entries)
      for (const [entry, row] of rows) {
        if (retained.has(entry)) continue
        row.dispose()
        rows.delete(entry)
      }
      for (const entry of entries) {
        if (rows.has(entry)) continue
        rows.set(entry, mount(entry.content, parent, end))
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
