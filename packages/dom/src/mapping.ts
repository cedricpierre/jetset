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

// Each subscription owns its entries. Keep the dense DOM position separate
// from the reactive source index, which can include holes.
const rowPosition = Symbol('rowPosition')
type RowEntry = MappedEntry<Content> & { [rowPosition]?: number }

function createBuffers(capacity: number) {
  return {
    indices: new Int32Array(capacity),
    tails: new Uint32Array(capacity),
    predecessors: new Int32Array(capacity),
    stable: new Uint8Array(capacity),
  }
}

/** Mark a longest increasing subsequence and count entries shared by both orders. */
function markStablePositions(
  entries: readonly RowEntry[],
  previous: readonly RowEntry[],
  { indices, tails, predecessors, stable }: ReturnType<typeof createBuffers>,
): number {
  previous.forEach((entry, index) => {
    entry[rowPosition] = index
  })
  stable.fill(0, 0, entries.length)
  let retained = 0
  let length = 0
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index]
    if (!entry) continue
    const oldIndex = entry[rowPosition]
    // Reuse the slot for membership checks once the old position has been read.
    entry[rowPosition] = index
    if (oldIndex === undefined || previous[oldIndex] !== entry) continue
    retained++
    indices[index] = oldIndex
    // Find the first subsequence tail not smaller than this old index.
    let low = 0
    let high = length
    const last = tails[length - 1]
    if (last !== undefined && (indices[last] ?? -1) < oldIndex) low = high
    while (low < high) {
      const middle = (low + high) >>> 1
      const position = tails[middle]
      if (position !== undefined && (indices[position] ?? -1) < oldIndex) low = middle + 1
      else high = middle
    }
    predecessors[index] = tails[low - 1] ?? -1
    tails[low] = index
    if (low === length) length++
  }
  for (let index = tails[length - 1] ?? -1; index >= 0; index = predecessors[index] ?? -1) {
    stable[index] = 1
  }
  return retained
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
  const rows = new Map<RowEntry, MountedRange>()
  let previous: readonly MappedEntry<Content>[] | undefined = []
  let buffers: ReturnType<typeof createBuffers> | undefined
  let stop: (() => void) | undefined
  function dispose() {
    stop?.()
    for (const row of rows.values()) row.dispose()
    rows.clear()
    buffers = undefined
    previous = []
    start.remove()
    end.remove()
  }
  try {
    stop = mapping.subscribe((entries) => {
      const old = previous
      if (old === entries) return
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
      if (!buffers || buffers.stable.length < entries.length) {
        const capacity = Math.ceil((buffers?.stable.length ?? 0) * 1.5)
        buffers = createBuffers(Math.max(capacity, entries.length))
      }
      const retained = markStablePositions(entries, old ?? [], buffers)
      const { stable } = buffers
      if (retained < rows.size) {
        for (const [entry, row] of rows) {
          const index = entry[rowPosition]
          if (index !== undefined && entries[index] === entry) continue
          row.dispose()
          rows.delete(entry)
        }
      }
      if (retained < entries.length) {
        for (const entry of entries) {
          if (rows.has(entry)) continue
          rows.set(entry, mount(entry.content, parent, end))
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
        if (!stable[index] && row.last.nextSibling !== next) {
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
