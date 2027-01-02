import type { Adapter, Row } from './contract'
import { type Scenario, scenario } from './scenarios'

const frameworks = {
  jetset: () => import('./frameworks/jetset'),
  react: () => import('./frameworks/react'),
  vue: () => import('./frameworks/vue'),
  solid: () => import('./frameworks/solid'),
  svelte: () => import('./frameworks/svelte'),
  vanilla: () => import('./frameworks/vanilla'),
}
export type Framework = keyof typeof frameworks
export type Sample = { updateMs: number; layoutMs: number; frameMs: number }

const container = document.querySelector<HTMLElement>('#app')
if (!container) throw new Error('Missing benchmark container')
const root = container
const name = new URLSearchParams(location.search).get('framework') ?? 'jetset'
if (!Object.hasOwn(frameworks, name)) throw new Error('Unknown framework')
const adapter: Adapter = (await frameworks[name as Framework]()).mount(root)

function rows() {
  return Array.from(root.querySelectorAll<HTMLElement>(':scope > div > div'))
}

function verify(expected: Row[], previous = new Map<number, HTMLElement>()) {
  const actual = rows()
  if (actual.length !== expected.length) throw new Error('Wrong row count')
  for (const [index, row] of expected.entries()) {
    const node = actual[index]
    if (
      !node ||
      node.children.length !== 2 ||
      node.children[0]?.textContent !== String(row.id) ||
      node.children[1]?.textContent !== row.label
    ) {
      throw new Error(`Invalid row at ${index}`)
    }
    if (previous.has(row.id) && previous.get(row.id) !== node)
      throw new Error(`Lost row identity: ${row.id}`)
  }
}

const frame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve))

const benchmark = {
  async micro(size: number) {
    if (name !== 'jetset') throw new Error('Microbenchmarks require Jetset')
    return (await import('./micro')).micro(size)
  },
  async setRows(next: Row[]) {
    await adapter.setRows(next)
    verify(next)
    await frame()
    await frame()
  },
  async sample(name: Scenario, size: number): Promise<Sample> {
    const { before, after } = scenario(name, size)
    await adapter.setRows([])
    await adapter.setRows(before)
    verify(before)
    const original = new Map<number, HTMLElement>()
    rows().forEach((node, index) => {
      const row = before[index]
      if (row) original.set(row.id, node)
    })
    await frame()
    await frame()
    const start = performance.now()
    await adapter.setRows(after)
    const updated = performance.now()
    // Force style and layout for all frameworks before recording the second metric.
    root.getBoundingClientRect()
    const laidOut = performance.now()
    await frame()
    await frame()
    const painted = performance.now()
    verify(after, original)
    return { updateMs: updated - start, layoutMs: laidOut - start, frameMs: painted - start }
  },
}
declare global {
  interface Window {
    benchmark: typeof benchmark
  }
}
window.benchmark = benchmark
