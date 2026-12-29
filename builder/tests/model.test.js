import { test } from 'bun:test'
import assert from 'node:assert/strict'
import {
  countNodes,
  decodeDocument,
  duplicateNode,
  generateCode,
  htmlSource,
  insertNode,
  locate,
  moveNode,
  removeNode,
  shiftNode,
  starterDocument,
} from '../model.js'

test('starter project is a valid, nested design with unique IDs', () => {
  const doc = starterDocument()
  assert.equal(countNodes(doc.root), 24)
  assert.equal(decodeDocument(JSON.parse(JSON.stringify(doc))).nextId, doc.nextId)
  assert.equal(doc.root.type, 'Box')
})

test('insertion appends to a Box and inserts after leaf widgets', () => {
  const doc = starterDocument()
  const originalCount = countNodes(doc.root)
  const box = insertNode(doc, doc.root.id, 'Box')
  const heading = insertNode(doc, box, 'Heading')
  const text = insertNode(doc, heading, 'Text')
  assert.deepEqual(
    locate(doc.root, box).node.children.map((child) => child.id),
    [
      heading,
      text,
    ],
  )
  assert.equal(countNodes(doc.root), originalCount + 3)
})

test('reordering retains the original node identity', () => {
  const doc = starterDocument()
  const first = doc.root.children[0]
  assert.equal(shiftNode(doc, first.id, -1), false)
  assert.equal(shiftNode(doc, first.id, 1), true)
  assert.equal(doc.root.children[1], first)
  assert.equal(shiftNode(doc, doc.root.id, 1), false)
})

test('dragging can reparent or reorder nodes but cannot create cycles', () => {
  const doc = starterDocument()
  const box = insertNode(doc, doc.root.id, 'Box')
  const inner = insertNode(doc, box, 'Box')
  const original = doc.root.children[0]
  assert.equal(moveNode(doc, box, inner), false)
  assert.equal(moveNode(doc, box, box), false)
  assert.equal(moveNode(doc, doc.root.id, inner), false)
  assert.equal(moveNode(doc, original.id, inner), true)
  assert.equal(locate(doc.root, inner).node.children[0], original)
  assert.equal(moveNode(doc, original.id, doc.root.children[0].children[0].id), true)
  assert.equal(decodeDocument(doc), doc)
})

test('duplicate recursively creates new IDs and independent style objects', () => {
  const doc = starterDocument()
  const first = doc.root.children[0]
  const duplicate = duplicateNode(doc, first.id)
  const copy = locate(doc.root, duplicate).node
  assert.notEqual(copy.id, first.id)
  assert.notEqual(copy.children[0].id, first.children[0].id)
  copy.children[0].style.color = 'red'
  assert.notEqual(copy.children[0].style.color, first.children[0].style.color)
  assert.equal(decodeDocument(doc), doc)
  assert.equal(duplicateNode(doc, doc.root.id), undefined)
})

test('deleting a subtree returns its parent and preserves the root', () => {
  const doc = starterDocument()
  const box = doc.root.children[0]
  const expected = countNodes(doc.root) - countNodes(box)
  assert.equal(removeNode(doc, doc.root.id), undefined)
  assert.equal(removeNode(doc, box.id), doc.root.id)
  assert.equal(locate(doc.root, box.id), undefined)
  assert.equal(countNodes(doc.root), expected)
})

test('saved document validation rejects malformed trees, duplicate IDs and invalid types', () => {
  const doc = starterDocument()
  doc.root.children[0].id = doc.root.id
  assert.throws(() => decodeDocument(doc))
  const other = starterDocument()
  other.root.children[0].type = 'Script'
  assert.throws(() => decodeDocument(other))
  assert.throws(() => decodeDocument(null))
  const badStyle = starterDocument()
  badStyle.root.style.padding = 16
  assert.throws(() => decodeDocument(badStyle))
})

test('code export is plain Jetset ESM, safely escapes text, and binds interactive widgets', () => {
  const doc = starterDocument()
  const id = insertNode(doc, doc.root.id, 'Heading')
  const text = '"hello"\n<script> & \\'
  locate(doc.root, id).node.text = text
  const code = generateCode(doc.root)
  assert.ok(code.includes(JSON.stringify(text)))
  assert.ok(code.includes("from '../dist/index.js'"))
  assert.ok(code.includes('reactive(0)'))
  assert.ok(code.includes("reactive('')"))
  assert.ok(code.includes(".on('click',"))
  assert.ok(code.includes(".mount('#app')"))
  assert.ok(htmlSource.includes('src="./app.js"'))
  assert.ok(htmlSource.includes('id="app"'))
  // Parse the generated body without executing it or importing a compiled bundle.
  assert.doesNotThrow(() => new Function(code.replace(/^import .*\n/, '')))
})
