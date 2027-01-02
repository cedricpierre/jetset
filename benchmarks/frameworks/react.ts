import { createElement, memo, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

import type { Adapter, Row } from '../contract'

const Item = memo(({ row }: { row: Row }) =>
  createElement(
    'div',
    null,
    createElement('span', null, row.id),
    createElement('span', null, row.label),
  ),
)

export function mount(root: HTMLElement): Adapter {
  let setter: (rows: Row[]) => void = () => {
    throw new Error('React root not ready')
  }
  function App() {
    const [rows, setRows] = useState<Row[]>([])
    setter = setRows
    return createElement(
      'div',
      null,
      rows.map((row) => createElement(Item, { key: row.id, row })),
    )
  }
  const app = createRoot(root)
  flushSync(() => app.render(createElement(App)))
  return {
    setRows: (rows) => {
      flushSync(() => setter(rows))
    },
  }
}
