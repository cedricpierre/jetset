import { Box, reactive, Text } from 'jetset-benchmark-source'

import type { Adapter, Row } from '../contract'

export function mount(root: HTMLElement): Adapter {
  const rows = reactive<Row[]>([])
  new Box(rows.map((row) => new Box([new Text(row.id), new Text(row.label)]), 'id')).mountTo(root)
  return {
    setRows: (next) => {
      rows.value = next
    },
  }
}
