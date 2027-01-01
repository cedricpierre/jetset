import { watch } from 'node:fs'

function build() {
  const result = Bun.spawnSync([process.execPath, 'run', 'build:ui'], {
    stdout: 'inherit',
    stderr: 'inherit',
  })
  if (!result.success) console.error('UI build failed; waiting for the next edit.')
}

// Re-run the build so the snippets and browser bundles come from the same sources.
let pending: ReturnType<typeof setTimeout> | undefined
watch(new URL('../', import.meta.url), { recursive: true }, (_, filename) => {
  if (!filename?.endsWith('.ts') || filename.endsWith('.d.ts')) return
  if (filename.startsWith('tests/')) return
  clearTimeout(pending)
  pending = setTimeout(build, 50)
})
build()
