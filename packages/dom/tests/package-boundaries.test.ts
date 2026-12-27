import { test } from 'bun:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import ts from 'typescript'

const graph = {
  core: [],
  dom: ['@jetset/core'],
  ui: ['@jetset/core', '@jetset/dom'],
}

test('built packages use only their declared workspace dependencies', () => {
  for (const [name, expected] of Object.entries(graph)) {
    const root = new URL(`../../../packages/${name}/`, import.meta.url)
    const manifest = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'))
    assert.deepEqual(
      manifest.dependencies ?? {},
      Object.fromEntries(expected.map((dependency) => [dependency, 'workspace:*'])),
    )
    const dist = new URL('./', new URL(manifest.exports['.'].default, root))
    const dependencies = new Set()
    for (const file of readdirSync(dist, { recursive: true, withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith('.js')) continue
      const module = pathToFileURL(join(file.parentPath, file.name))
      const { importedFiles } = ts.preProcessFile(readFileSync(module, 'utf8'))
      for (const { fileName } of importedFiles) {
        if (fileName.startsWith('./') || fileName.startsWith('../')) {
          assert.ok(
            new URL(fileName, module).href.startsWith(dist.href),
            `${name}: ${fileName} escapes dist`,
          )
        } else {
          dependencies.add(fileName)
        }
      }
    }
    assert.deepEqual([...dependencies].sort(), expected, name)
  }
})

test('store and router expose no unfinished runtime API', () => {
  for (const name of ['store', 'router']) {
    const manifest = JSON.parse(
      readFileSync(new URL(`../../../packages/${name}/package.json`, import.meta.url), 'utf8'),
    )
    assert.deepEqual(manifest.exports, {})
    assert.deepEqual(manifest.dependencies ?? {}, {})
  }
})
