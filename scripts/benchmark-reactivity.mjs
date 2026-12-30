// Run with two full Jetset browser bundles, as for benchmark-widget.mjs.
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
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
    const samples = [
      [],
      [],
    ]
    for (let i = -6; i < 24; i++) {
      for (const j of i % 2
        ? [
            1,
            0,
          ]
        : [
            0,
            1,
          ]) {
        const { Box, Text, reactive } = versions[j]
        const value = reactive('a')
        const root = new Box(
          Array.from(
            {
              length: 3000,
            },
            () => new Text(value),
          ),
        )
        root.mountTo(document.body)
        const start = performance.now()
        for (let n = 0; n < 10; n++) value.value = String(n)
        const elapsed = performance.now() - start
        if (root.element.textContent !== '9'.repeat(3000)) throw new Error('Incorrect text')
        root.unmount()
        if (document.body.childNodes.length) throw new Error('Incomplete teardown')
        if (i >= 0) samples[j].push(elapsed)
      }
    }
    return samples.map((values) => {
      values.sort((a, b) => a - b)
      return (values[11] + values[12]) / 2
    })
  }, urls)
  console.log(
    JSON.stringify({
      baselineMs: results[0],
      candidateMs: results[1],
    }),
  )
} finally {
  await browser.close()
}
