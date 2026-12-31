import { copyFileSync, cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const fromRoot = (path) => fileURLToPath(new URL(path, root))
const output = fromRoot('pages-dist')
const bundle = fromRoot('dist/index.js')
if (!existsSync(bundle)) throw new Error('Build Jetset before assembling the Pages site.')
for (const asset of ['highlight.js', 'tailwind.js']) {
  if (!existsSync(fromRoot(`ui/generated/${asset}`)))
    throw new Error('Run bun run build:ui before assembling the Pages site.')
}

rmSync(output, {
  recursive: true,
  force: true,
})
mkdirSync(output, {
  recursive: true,
})
cpSync(fromRoot('site'), output, {
  recursive: true,
})
cpSync(fromRoot('ui'), fromRoot('pages-dist/ui'), {
  recursive: true,
  filter: (source) => source !== fromRoot('ui/tests'),
})
mkdirSync(fromRoot('pages-dist/dist'))
copyFileSync(bundle, fromRoot('pages-dist/dist/index.js'))
if (existsSync(fromRoot('dist/index.js.map'))) {
  copyFileSync(fromRoot('dist/index.js.map'), fromRoot('pages-dist/dist/index.js.map'))
}
console.log('GitHub Pages site assembled in pages-dist')
