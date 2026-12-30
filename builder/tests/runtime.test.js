import { test } from 'bun:test'
import assert from 'node:assert/strict'
import * as jetset from '../../packages/index.ts'
import { addComponent, insertProjectNode, starterProject } from '../project.js'
import { mountProject } from '../runtime.js'

class NodeDouble extends EventTarget {
  children = []
  attributes = new Map()
  parentNode = null
  data = ''
  value = ''
  style = {}
  classList = {
    contains: (name) => this.classes.has(name),
    add: (name) => this.classes.add(name),
    remove: (name) => this.classes.delete(name),
  }
  classes = new Set()
  constructor(localName) {
    super()
    this.localName = localName
  }
  get ownerDocument() {
    return globalThis.document
  }
  get nextSibling() {
    return this.parentNode?.children[this.parentNode.children.indexOf(this) + 1] ?? null
  }
  get firstChild() {
    return this.children[0] ?? null
  }
  get textContent() {
    return this.data + this.children.map((node) => node.textContent).join('')
  }
  get href() {
    return this.attributes.get('href') ?? ''
  }
  get target() {
    return this.attributes.get('target') ?? ''
  }
  get type() {
    return this.attributes.get('type') ?? 'text'
  }
  setAttribute(name, value) {
    this.attributes.set(name, value)
  }
  getAttribute(name) {
    return this.attributes.get(name) ?? null
  }
  hasAttribute(name) {
    return this.attributes.has(name)
  }
  removeAttribute(name) {
    this.attributes.delete(name)
  }
  insertBefore(child, before) {
    child.remove()
    const index = before ? this.children.indexOf(before) : this.children.length
    if (index < 0) throw new Error('Insertion point missing')
    this.children.splice(index, 0, child)
    child.parentNode = this
  }
  remove() {
    if (!this.parentNode) return
    this.parentNode.children.splice(this.parentNode.children.indexOf(this), 1)
    this.parentNode = null
  }
}
function descendants(node) {
  return [
    node,
    ...node.children.flatMap(descendants),
  ]
}
test('runtime preview uses native nested router links and independent reusable instances', () => {
  const priorWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const priorDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')
  const root = new NodeDouble('main')
  const browser = Object.assign(new EventTarget(), {
    location: {
      href: 'https://test.example/preview/',
    },
    history: {
      pushState(_state, _unused, href) {
        browser.location.href = href
      },
      replaceState(_state, _unused, href) {
        browser.location.href = href
      },
    },
  })
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: browser,
  })
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      defaultView: browser,
      querySelector: (selector) => (selector === '#app' ? root : null),
      createElement: (tag) => new NodeDouble(tag),
      createComment: () => new NodeDouble('#comment'),
      createTextNode: (text) =>
        Object.assign(new NodeDouble('#text'), {
          data: text,
        }),
    },
  })
  let session
  try {
    const doc = starterProject()
    const component = addComponent(doc, 'IndependentCounter')
    insertProjectNode(doc, component.id, component.root.id, 'Counter')
    insertProjectNode(doc, 'layout', doc.root.id, 'WidgetInstance', component.id)
    insertProjectNode(doc, 'layout', doc.root.id, 'WidgetInstance', component.id)
    session = mountProject(doc, jetset, {
      mode: 'hash',
      basePath: '/preview/',
      destination: {
        name: 'home',
      },
    })
    const find = (tag, text) =>
      descendants(root).find((node) => node.localName === tag && node.textContent === text)
    const header = find('span', 'FIELDNOTE.')
    assert.ok(header)
    function clickLink(label) {
      const link = find('a', label)
      assert.ok(link)
      const event = new Event('click', {
        cancelable: true,
      })
      Object.defineProperty(event, 'button', {
        value: 0,
      })
      link.dispatchEvent(event)
      assert.ok(event.defaultPrevented)
    }
    clickLink('Projects')
    assert.equal(session.router.current.value.name, 'projects')
    clickLink('Open project 1')
    assert.equal(session.router.current.value.name, 'project-detail')
    assert.equal(session.router.current.value.params.id, '1')
    assert.ok(find('span', '1'))
    assert.ok(descendants(root).includes(header))
    const counters = descendants(root).filter(
      (node) => node.localName === 'button' && node.textContent === 'Count · 0',
    )
    assert.equal(counters.length, 2)
    counters[0].dispatchEvent(new Event('click'))
    assert.equal(counters[0].textContent, 'Count · 1')
    assert.equal(counters[1].textContent, 'Count · 0')
    clickLink('Back to projects')
    assert.equal(session.router.current.value.name, 'projects')
    assert.equal(find('span', '1'), undefined)
  } finally {
    session?.dispose()
    if (priorWindow) Object.defineProperty(globalThis, 'window', priorWindow)
    else Reflect.deleteProperty(globalThis, 'window')
    if (priorDocument) Object.defineProperty(globalThis, 'document', priorDocument)
    else Reflect.deleteProperty(globalThis, 'document')
  }
})
