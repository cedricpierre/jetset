import { createApp, h, nextTick, shallowRef } from 'vue'

import type { Adapter, Row } from '../contract'
import List from './VueList.vue'

export function mount(root: HTMLElement): Adapter {
  const rows = shallowRef<Row[]>([])
  createApp({
    setup: () => () => h(List, { rows: rows.value }),
  }).mount(root)
  return {
    setRows: async (next) => {
      rows.value = next
      await nextTick()
    },
  }
}
