import { mount as mountComponent, tick } from 'svelte'

import type { Adapter } from '../contract'
import List from './List.svelte'

export function mount(root: HTMLElement): Adapter {
  const app = mountComponent(List, { target: root })
  return {
    setRows: async (rows) => {
      app.setRows(rows)
      await tick()
    },
  }
}
