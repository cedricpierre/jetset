/** @jsxImportSource solid-js */
import { For } from 'solid-js'
import { createStore, reconcile } from 'solid-js/store'
import { render } from 'solid-js/web'

import type { Adapter, Row } from '../contract'

export function mount(root: HTMLElement): Adapter {
  const [state, setState] = createStore<{ rows: Row[] }>({ rows: [] })
  render(
    () => (
      <div>
        <For each={state.rows}>
          {(row) => (
            <div>
              <span>{row.id}</span>
              <span>{row.label}</span>
            </div>
          )}
        </For>
      </div>
    ),
    root,
  )
  return {
    setRows: (rows) => {
      setState('rows', reconcile(rows, { key: 'id' }))
    },
  }
}
