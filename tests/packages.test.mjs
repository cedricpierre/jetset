import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import ts from 'typescript'
import * as jetset from '@jetset/jetset'
import * as dom from '@jetset/dom'
import * as ui from '@jetset/ui'

const graph = {
  core: [],
  dom: ['@jetset/core'],
  ui: ['@jetset/core', '@jetset/dom'],
  jetset: ['@jetset/core', '@jetset/dom', '@jetset/ui']
}

test('built packages use only their declared workspace dependencies', () => {
  for (const [name, expected] of Object.entries(graph)) {
    const root = new URL(`../packages/${name}/`, import.meta.url)
    const manifest = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'))
    assert.deepEqual(manifest.dependencies ?? {}, Object.fromEntries(expected.map(dependency => [dependency, 'workspace:*'])))
    const entry = readFileSync(new URL(manifest.exports['.'].default, root), 'utf8')
    const { importedFiles } = ts.preProcessFile(entry)
    assert.deepEqual([...new Set(importedFiles.map(file => file.fileName))].sort(), expected, name)
  }
})

test('the facade re-exports the same native widget classes as dom and ui', () => {
  for (const [name, widget] of Object.entries({ ...dom, ...ui })) assert.equal(jetset[name], widget, name)
})

test('store and router expose no unfinished runtime API', () => {
  for (const name of ['store', 'router']) {
    const manifest = JSON.parse(readFileSync(new URL(`../packages/${name}/package.json`, import.meta.url), 'utf8'))
    assert.deepEqual(manifest.exports, {})
    assert.deepEqual(manifest.dependencies ?? {}, {})
  }
})
