export type Row = Readonly<{ id: number; label: string }>
export type Adapter = {
  setRows(rows: Row[]): void | Promise<void>
}
