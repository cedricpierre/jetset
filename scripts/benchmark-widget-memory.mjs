// Run with browser bundles: node scripts/benchmark-widget-memory.mjs main.js phase1.js candidate.js
// Requires Playwright and Chromium, as in benchmark-widget.mjs.
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const paths = process.argv.slice(2)
if (!paths.length) throw new Error('Provide at least one browser bundle')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  headless: true,
  args: [
    '--no-sandbox',
  ],
})
try {
  const results = {}
  for (const path of paths) {
    const url = `data:text/javascript;base64,${(await readFile(path)).toString('base64')}`
    const samples = []
    for (let i = 0; i < 5; i++) {
      const page = await browser.newPage()
      try {
        const cdp = await page.context().newCDPSession(page)
        await page.evaluate(async (url) => {
          window.lib = await import(url)
        }, url)
        await cdp.send('HeapProfiler.collectGarbage')
        const before = (await cdp.send('Runtime.getHeapUsage')).usedSize
        await page.evaluate(() => {
          const { Box, Text } = window.lib
          window.root = new Box(
            Array.from(
              {
                length: 10000,
              },
              (_, i) =>
                new Text(String(i))
                  .class('col-md-1')
                  .class('row')
                  .class('item')
                  .class('text')
                  .class('fixed'),
            ),
          )
          window.root.mountTo(document.body)
          if (document.querySelectorAll('span').length !== 10000) throw new Error('Invalid mount')
        })
        await cdp.send('HeapProfiler.collectGarbage')
        const after = (await cdp.send('Runtime.getHeapUsage')).usedSize
        samples.push((after - before) / 1e6)
        await page.evaluate(() => {
          window.root.unmount()
          window.root = null
        })
      } finally {
        await page.close()
      }
    }
    results[path] = samples.sort((a, b) => a - b)[2]
  }
  console.log(
    JSON.stringify(
      {
        metric: 'retained JavaScript heap delta (MB)',
        medianOf: 5,
        results,
      },
      null,
      2,
    ),
  )
} finally {
  await browser.close()
}
