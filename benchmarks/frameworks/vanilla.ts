import type { Adapter, Row } from '../contract'

export function mount(root: HTMLElement): Adapter {
  const list = document.createElement('div')
  root.append(list)
  const nodes = new Map<number, { element: HTMLElement; label: HTMLElement }>()
  return {
    setRows(rows: Row[]) {
      const retained = new Set(rows.map((row) => row.id))
      for (const [id, node] of nodes) {
        if (!retained.has(id)) {
          node.element.remove()
          nodes.delete(id)
        }
      }
      let next: HTMLElement | null = null
      for (let i = rows.length - 1; i >= 0; i--) {
        const row = rows[i]
        if (!row) continue
        let node = nodes.get(row.id)
        if (!node) {
          const element = document.createElement('div')
          const id = document.createElement('span')
          const label = document.createElement('span')
          id.textContent = String(row.id)
          element.append(id, label)
          node = { element, label }
          nodes.set(row.id, node)
        }
        if (node.label.textContent !== row.label) node.label.textContent = row.label
        if (node.element.parentNode !== list || node.element.nextSibling !== next)
          list.insertBefore(node.element, next)
        next = node.element
      }
    },
  }
}
