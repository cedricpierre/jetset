// Run with two browser bundles: node scripts/benchmark-widget.mjs baseline.js candidate.js
// Requires Playwright (npm install --no-save playwright) and Chromium.
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const paths = process.argv.slice(2)
if (paths.length !== 2) throw new Error('Provide baseline and candidate browser bundles')
const urls = await Promise.all(
  paths.map(
    async (path) => `data:text/javascript;base64,${(await readFile(path)).toString('base64')}`,
  ),
)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  headless: true,
  args: [
    '--no-sandbox',
  ],
})
try {
  const page = await browser.newPage()
  const results = await page.evaluate(async (urls) => {
    const versions = await Promise.all(urls.map((url) => import(url)))
    const scenarios = [
      'static',
      'decorated',
      'nested',
      'reactive-keyed',
      'conditional',
      'conditional-hidden',
      'composite',
    ]
    const count = 3000
    const iterations = 24
    const warmups = 6
    const median = (values) => {
      const sorted = [
        ...values,
      ].sort((a, b) => a - b)
      return (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    }
    const run = (lib, scenario) => {
      const { Box, Text, Widget, reactive } = lib
      class Composite extends Widget {
        constructor(label) {
          super()
          this.label = label
        }
        render() {
          return new Text(this.label).class('item')
        }
      }
      const host = document.createElement('main')
      document.body.appendChild(host)
      const start = performance.now()
      let root
      if (scenario === 'reactive-keyed') {
        const records = reactive(
          Array.from(
            {
              length: count,
            },
            (_, id) => ({
              id,
              name: String(id),
            }),
          ),
        )
        root = new Box(records.map((row) => new Text(row.name).class('item'), 'id'))
      } else {
        const visible = scenario.startsWith('conditional')
          ? reactive(scenario === 'conditional')
          : undefined
        root = new Box(
          Array.from(
            {
              length: count,
            },
            (_, i) => {
              if (scenario === 'composite') return new Composite(String(i)).class('wrapper')
              const label = new Text(String(i))
              if (scenario === 'decorated')
                return label.class('item title').attr('title', String(i)).data('id', i)
              if (scenario === 'nested')
                return new Box([
                  label,
                  new Text('value'),
                ]).class('row')
              if (visible) return label.when(visible)
              return label
            },
          ),
        )
      }
      const constructed = performance.now()
      root.mountTo(host)
      const mounted = performance.now()
      // Force layout separately; the primary comparison is construction + DOM mount.
      const height = host.offsetHeight
      const laidOut = performance.now()
      const spans = host.querySelectorAll('span').length
      if (
        spans !==
          (scenario === 'conditional-hidden' ? 0 : count * (scenario === 'nested' ? 2 : 1)) ||
        (scenario !== 'conditional-hidden' && !height)
      ) {
        throw new Error(`Invalid output for ${scenario}: ${spans} spans`)
      }
      root.unmount()
      if (host.childNodes.length) throw new Error('Unmount left DOM nodes behind')
      host.remove()
      return [
        constructed - start,
        mounted - constructed,
        mounted - start,
        laidOut - start,
      ]
    }
    const results = []
    for (const scenario of scenarios) {
      const samples = [
        [],
        [],
      ]
      for (let i = -warmups; i < iterations; i++) {
        const order =
          i % 2 === 0
            ? [
                0,
                1,
              ]
            : [
                1,
                0,
              ]
        for (const version of order) {
          const sample = run(versions[version], scenario)
          if (i >= 0) samples[version].push(sample)
        }
      }
      results.push({
        scenario,
        count,
        baseline: [
          0,
          1,
          2,
          3,
        ].map((metric) => median(samples[0].map((row) => row[metric]))),
        candidate: [
          0,
          1,
          2,
          3,
        ].map((metric) => median(samples[1].map((row) => row[metric]))),
      })
    }
    return {
      userAgent: navigator.userAgent,
      count,
      warmups,
      iterations,
      metrics: [
        'construct',
        'mount',
        'total',
        'totalWithLayout',
      ],
      results,
    }
  }, urls)
  console.log(JSON.stringify(results, null, 2))
} finally {
  await browser.close()
}
