import { expect, test } from 'bun:test'

import { scenario, scenarioNames } from './scenarios'

test('all workloads produce deterministic unique keys and share unchanged rows', () => {
  for (const name of scenarioNames) {
    const { before, after } = scenario(name, 1000)
    expect(scenario(name, 1000)).toEqual({ before, after })
    const old = new Map(before.map((row) => [row.id, row]))
    expect(new Set(after.map((row) => row.id)).size).toBe(after.length)
    for (const row of after) {
      const previous = old.get(row.id)
      if (previous?.label === row.label) expect(row).toBe(previous)
    }
  }
})

test('updates change exactly the intended number of labels without changing keys', () => {
  for (const [name, count] of [
    ['update-one', 1],
    ['update-10-percent', 100],
  ] as const) {
    const { before, after } = scenario(name, 1000)
    expect(after.map((row) => row.id)).toEqual(before.map((row) => row.id))
    expect(after.filter((row, i) => row.label !== before[i]?.label)).toHaveLength(count)
  }
})

test('structural operations produce the requested changes', () => {
  expect(scenario('create', 1000).before).toHaveLength(0)
  expect(scenario('clear', 1000).after).toHaveLength(0)
  expect(scenario('append', 1000).after).toHaveLength(2000)
  expect(scenario('remove-middle', 1000).after).toHaveLength(999)
  const { before, after } = scenario('swap', 1000)
  expect(after.filter((row, i) => row !== before[i])).toHaveLength(2)
  expect(scenario('replace', 1000).after[0]?.id).toBe(1000)
  expect(scenario('rotate', 1000).after[0]?.id).toBe(20)
})
