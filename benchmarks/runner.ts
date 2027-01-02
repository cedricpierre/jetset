import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { arch, cpus, platform, tmpdir, totalmem } from 'node:os'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

import { chromium, type Page } from 'playwright'

import type { Framework, Sample } from './browser'
import type { micro } from './micro'
import manifest from './package.json'
import { makeRows, type Scenario, scenarioNames } from './scenarios'

const names: Framework[] = ['jetset', 'react', 'vue', 'solid', 'svelte', 'vanilla']
const { values } = parseArgs({
  options: {
    framework: { type: 'string', default: names.join(',') },
    scenario: { type: 'string', default: scenarioNames.join(',') },
    size: { type: 'string', default: '1000,10000' },
    rounds: { type: 'string', default: '30' },
    warmup: { type: 'string', default: '5' },
    compare: { type: 'string' },
    memory: { type: 'boolean', default: false },
    micro: { type: 'boolean', default: false },
  },
})
function selection<T extends string>(input: string, allowed: readonly T[]): T[] {
  return [
    ...new Set(
      input.split(',').map((name) => {
        const found = allowed.find((value) => value === name)
        if (!found) throw new Error(`Unknown selection: ${name}`)
        return found
      }),
    ),
  ]
}
function integer(input: string, minimum: number) {
  const count = Number(input)
  if (!Number.isSafeInteger(count) || count < minimum) throw new Error(`Invalid number: ${input}`)
  return count
}
const frameworks = selection(values.framework, names)
const scenarios = selection(values.scenario, scenarioNames)
const sizes = [...new Set(values.size.split(',').map((size) => integer(size, 21)))]
const rounds = integer(values.rounds, 1)
const warmup = integer(values.warmup, 0)
const cwd = import.meta.dir
function git(...args: string[]) {
  const command = Bun.spawnSync(['git', ...args], { cwd, stdout: 'pipe', stderr: 'pipe' })
  if (command.exitCode !== 0) throw new Error(command.stderr.toString())
  return command.stdout.toString().trim()
}
const revision = git('rev-parse', 'HEAD')
const dirty = Boolean(git('status', '--porcelain'))
const reference = values.compare
  ? git('rev-parse', '--verify', values.compare + '^{commit}')
  : undefined
const temp = await mkdtemp(join(tmpdir(), 'jetset-bench-'))
const worktree = join(temp, 'reference')

async function build(output: string, source: string) {
  const child = Bun.spawn(['bun', 'run', 'build', '--outDir', output], {
    cwd,
    env: { ...process.env, NODE_ENV: 'production', JETSET_SOURCE: source },
    stdout: 'inherit',
    stderr: 'inherit',
  })
  if ((await child.exited) !== 0) throw new Error('Production build failed')
}

function percentile(samples: number[], p: number) {
  const sorted = samples.slice().sort((a, b) => a - b)
  const index = (sorted.length - 1) * p
  const lower = sorted[Math.floor(index)] ?? 0
  const upper = sorted[Math.ceil(index)] ?? lower
  return lower + (upper - lower) * (index - Math.floor(index))
}

type Result = {
  framework: string
  scenario: Scenario
  size: number
  samples: Sample[]
  medianMs: Sample
  p95Ms: Sample
}
type Memory = { framework: string; size: number; mountedBytes: number; afterClearBytes: number }
const metrics = ['updateMs', 'layoutMs', 'frameMs'] as const
function summarize(samples: Sample[], p: number): Sample {
  return Object.fromEntries(
    metrics.map((key) => [
      key,
      percentile(
        samples.map((sample) => sample[key]),
        p,
      ),
    ]),
  ) as Sample
}

async function measureMemory(page: Page, framework: string, size: number): Promise<Memory> {
  const session = await page.context().newCDPSession(page)
  try {
    async function heap() {
      await session.send('HeapProfiler.collectGarbage')
      const { usedSize } = await session.send('Runtime.getHeapUsage')
      return usedSize
    }
    await page.evaluate(() => window.benchmark.setRows([]))
    const empty = await heap()
    await page.evaluate((rows) => window.benchmark.setRows(rows), makeRows(size))
    const mountedBytes = (await heap()) - empty
    await page.evaluate(() => window.benchmark.setRows([]))
    return { framework, size, mountedBytes, afterClearBytes: (await heap()) - empty }
  } finally {
    await session.detach()
  }
}

const results: Result[] = []
const memory: Memory[] = []
const microResults: {
  framework: string
  size: number
  phase: string
  samples: number[]
  medianMs: number
  p95Ms: number
}[] = []
let worktreeAdded = false
try {
  await build(join(temp, 'current'), resolve(cwd, '../packages/index.ts'))
  if (reference) {
    git('worktree', 'add', '--detach', worktree, reference)
    worktreeAdded = true
    await build(join(temp, 'baseline'), join(worktree, 'packages/index.ts'))
  }
  const server = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    async fetch(request) {
      const url = new URL(request.url)
      const parts = url.pathname.split('/').filter(Boolean)
      const variant = parts.shift()
      if (variant !== 'current' && variant !== 'baseline')
        return new Response('Not found', { status: 404 })
      const directory = join(temp, variant)
      const path = resolve(directory, parts.join('/') || 'index.html')
      if (!path.startsWith(directory + '/')) return new Response('Not found', { status: 404 })
      const file = Bun.file(path)
      return (await file.exists()) ? new Response(file) : new Response('Not found', { status: 404 })
    },
  })
  try {
    const browser = await chromium.launch({
      headless: true,
      ...(Bun.env.CHROMIUM_PATH ? { executablePath: Bun.env.CHROMIUM_PATH } : {}),
    })
    try {
      const entries: { name: string; page: Page }[] = []
      const targets = frameworks.map((name) => ({ name, framework: name, variant: 'current' }))
      if (reference)
        targets.push({ name: 'jetset' as Framework, framework: 'jetset', variant: 'baseline' })
      for (const target of targets) {
        const label = target.variant === 'baseline' ? `jetset@${values.compare}` : target.name
        const page = await browser.newPage({
          viewport: { width: 1280, height: 800 },
          deviceScaleFactor: 1,
        })
        await page.goto(
          `http://127.0.0.1:${server.port}/${target.variant}/index.html?framework=${target.framework}`,
        )
        await page.waitForFunction(() => Boolean(window.benchmark))
        entries.push({ name: label, page })
      }
      for (const size of sizes) {
        for (const name of scenarios) {
          const samples = entries.map((): Sample[] => [])
          for (let round = 0; round < rounds + warmup; round++) {
            for (let i = 0; i < entries.length; i++) {
              const index = (i + round) % entries.length
              const entry = entries[index]
              if (!entry) continue
              await entry.page.bringToFront()
              const sample = await entry.page.evaluate(
                ({ name, size }) => window.benchmark.sample(name, size),
                { name, size },
              )
              if (round >= warmup) samples[index]?.push(sample)
            }
          }
          for (const [index, entry] of entries.entries()) {
            const measured = samples[index] ?? []
            const result = {
              framework: entry.name,
              scenario: name,
              size,
              samples: measured,
              medianMs: summarize(measured, 0.5),
              p95Ms: summarize(measured, 0.95),
            }
            results.push(result)
            console.log(size, name, entry.name, result.medianMs.layoutMs.toFixed(2) + ' ms')
          }
        }
        if (values.micro) {
          const jetset = entries.filter(
            (entry) => entry.name === 'jetset' || entry.name.startsWith('jetset@'),
          )
          const batches = jetset.map((): ReturnType<typeof micro>[] => [])
          for (let round = 0; round < rounds + warmup; round++) {
            for (let i = 0; i < jetset.length; i++) {
              const index = (i + round) % jetset.length
              const entry = jetset[index]
              if (!entry) continue
              await entry.page.bringToFront()
              const sample = await entry.page.evaluate((size) => window.benchmark.micro(size), size)
              if (round >= warmup) batches[index]?.push(sample)
            }
          }
          for (const [index, entry] of jetset.entries()) {
            const batch = batches[index] ?? []
            for (const phase of Object.keys(batch[0] ?? {}) as (keyof ReturnType<typeof micro>)[]) {
              const samples = batch.map((sample) => sample[phase])
              microResults.push({
                framework: entry.name,
                size,
                phase,
                samples,
                medianMs: percentile(samples, 0.5),
                p95Ms: percentile(samples, 0.95),
              })
            }
          }
        }
        if (values.memory) {
          for (const entry of entries) {
            await entry.page.bringToFront()
            memory.push(await measureMemory(entry.page, entry.name, size))
          }
        }
      }
      const report = {
        timestamp: new Date().toISOString(),
        revision,
        dirty,
        reference,
        rounds,
        warmup,
        browser: browser.version(),
        os: platform(),
        architecture: arch(),
        cpu: cpus()[0]?.model,
        logicalCpus: cpus().length,
        ramBytes: totalmem(),
        dependencies: manifest.dependencies,
        results,
        memory,
        micro: microResults,
      }
      const directory = join(cwd, 'results', report.timestamp.replace(/[:.]/g, '-'))
      await mkdir(directory, { recursive: true })
      await Bun.write(join(directory, 'results.json'), JSON.stringify(report, null, 2))
      const template = await Bun.file(join(cwd, 'report.html')).text()
      await Bun.write(
        join(directory, 'index.html'),
        template.replace('<!--RESULTS-->', JSON.stringify(report).replaceAll('<', '\\u003c')),
      )
      console.log('Report:', join(directory, 'index.html'))
    } finally {
      await browser.close()
    }
  } finally {
    server.stop(true)
  }
} finally {
  if (worktreeAdded) git('worktree', 'remove', '--force', worktree)
  await rm(temp, { recursive: true, force: true })
}
