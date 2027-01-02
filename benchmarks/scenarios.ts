import type { Row } from './contract'

export function makeRows(length: number, offset = 0): Row[] {
  return Array.from({ length }, (_, i) => ({ id: i + offset, label: `Row ${i + offset}` }))
}

function shuffle(rows: Row[]): Row[] {
  const next = rows.slice()
  let seed = 42
  for (let i = next.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = seed % (i + 1)
    const a = next[i]
    const b = next[j]
    if (a && b) {
      next[i] = b
      next[j] = a
    }
  }
  return next
}

export const scenarioNames = [
  'create',
  'replace',
  'update-one',
  'update-10-percent',
  'append',
  'remove-middle',
  'swap',
  'shuffle',
  'rotate',
  'clear',
] as const
export type Scenario = (typeof scenarioNames)[number]

export function scenario(name: Scenario, size: number): { before: Row[]; after: Row[] } {
  const base = makeRows(size)
  let after: Row[]
  switch (name) {
    case 'create':
      return { before: [], after: base }
    case 'replace':
      after = makeRows(size, size)
      break
    case 'update-one':
      after = base.map((row, i) =>
        i === Math.floor(size / 2) ? { ...row, label: row.label + ' updated' } : row,
      )
      break
    case 'update-10-percent':
      after = base.map((row, i) => (i % 10 === 0 ? { ...row, label: row.label + ' updated' } : row))
      break
    case 'append':
      after = [...base, ...makeRows(1000, size)]
      break
    case 'remove-middle':
      after = base.filter((_, i) => i !== Math.floor(size / 2))
      break
    case 'swap': {
      after = base.slice()
      const a = after[1]
      const b = after[size - 2]
      if (a && b) {
        after[1] = b
        after[size - 2] = a
      }
      break
    }
    case 'shuffle':
      after = shuffle(base)
      break
    case 'rotate':
      after = [...base.slice(20), ...base.slice(0, 20)]
      break
    case 'clear':
      after = []
      break
  }
  return { before: base, after }
}
