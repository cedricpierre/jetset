import { copyFileSync } from 'node:fs'

copyFileSync(
  new URL('../node_modules/@tailwindcss/browser/dist/index.global.js', import.meta.url),
  new URL('../ui/generated/tailwind.js', import.meta.url),
)

// Keep third-party license notices alongside the docs-only browser assets.
for (const [source, name] of [
  ['@tailwindcss/browser/LICENSE', 'tailwind-LICENSE.txt'],
  ['highlight.js/LICENSE', 'highlight-LICENSE.txt'],
]) {
  copyFileSync(
    new URL(`../node_modules/${source}`, import.meta.url),
    new URL(`../ui/generated/${name}`, import.meta.url),
  )
}
