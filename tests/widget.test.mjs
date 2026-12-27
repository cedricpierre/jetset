import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { reactive } from '@jetset/core'
import { Application, Widget, reactive as jetsetReactive, Box, Column, Row, Text, Button } from '@jetset/jetset'

class NodeMock {
  constructor() { this.parentNode = null; this.childNodes = [] }
  insertBefore(child, reference) {
    if (child.parentNode) child.remove()
    const position = reference == null ? this.childNodes.length : this.childNodes.indexOf(reference)
    if (position < 0) throw new Error('Invalid anchor')
    this.childNodes.splice(position, 0, child)
    child.parentNode = this
    return child
  }
  remove() {
    if (!this.parentNode) return
    const index = this.parentNode.childNodes.indexOf(this)
    this.parentNode.childNodes.splice(index, 1)
    this.parentNode = null
  }
}
class ElementMock extends NodeMock {
  constructor(tagName) {
    super()
    this.tagName = tagName
    this.attributes = new Map()
    this.events = new Map()
    this.classes = new Set()
    this.classList = { add: name => this.classes.add(name), remove: name => this.classes.delete(name) }
    this.styles = new Map()
    this.style = { setProperty: (name, value) => this.styles.set(name, value), removeProperty: name => this.styles.delete(name) }
  }
  setAttribute(name, value) { this.attributes.set(name, value) }
  removeAttribute(name) { this.attributes.delete(name) }
  addEventListener(name, fn) { this.events.set(name, fn) }
  removeEventListener(name, fn) { if (this.events.get(name) === fn) this.events.delete(name) }
  dispatch(name) { this.events.get(name)?.({ type: name }) }
}
class TextMock extends NodeMock { constructor(data) { super(); this.data = data } }
class CommentMock extends NodeMock { constructor(data) { super(); this.data = data } }
before(() => {
  globalThis.document = {
    createElement: name => new ElementMock(name),
    createTextNode: data => new TextMock(data),
    createComment: data => new CommentMock(data),
    querySelector: () => null
  }
})
function textOf(node) { return node instanceof TextMock ? node.data : node.childNodes.map(textOf).join('') }

test('the facade exposes the same reactivity instance as core', () => {
  assert.equal(jetsetReactive, reactive)
})

test('Box, Row and Column map to native div and CSS flex', () => {
  const host = new ElementMock('root')
  const app = new Application(Column([Box(Text('a')), Row([Text('b')])])).mount(host)
  const root = host.childNodes[0]
  assert.equal(root.tagName, 'div')
  assert.equal(root.styles.get('display'), 'flex')
  assert.equal(root.styles.get('flex-direction'), 'column')
  assert.equal(root.childNodes[1].styles.get('flex-direction'), 'row')
  app.unmount()
  assert.equal(host.childNodes.length, 0)
})
test('reactive text updates in place', () => {
  const host = new ElementMock('root'), value = reactive(1), text = Text(value)
  const app = new Application(text).mount(host)
  const original = text.element
  value.value = 2
  assert.equal(text.element, original)
  assert.equal(textOf(original), '2')
  app.unmount()
  value.value = 3
  assert.equal(host.childNodes.length, 0)
})
test('when genuinely unmounts and can remount', () => {
  const host = new ElementMock('root'), visible = reactive(true)
  let mounts = 0, unmounts = 0
  class Conditional extends Widget {
    onMount() { mounts++ }
    onUnmount() { unmounts++ }
  }
  const widget = new Conditional('Hi').when(visible)
  const app = new Application(widget).mount(host)
  visible.value = false
  visible.value = true
  app.unmount()
  assert.equal(mounts, 2)
  assert.equal(unmounts, 2)
})
test('custom class forwards its root without additional wrapper', () => {
  class Greeting extends Widget { render() { return Text('hi') } }
  const host = new ElementMock('root'), greeting = new Greeting().class('hero')
  const app = new Application(greeting).mount(host)
  assert.equal(greeting.element.tagName, 'span')
  assert.ok(greeting.element.classes.has('hero'))
  app.unmount()
})
test('keyed map preserves and reorders DOM nodes', () => {
  const host = new ElementMock('root'), ids = reactive([1, 2, 3])
  const list = Column(() => ids.value.map(id => Text(String(id)).key(id)))
  const app = new Application(list).mount(host)
  const nodes = list.element.childNodes.filter(node => node instanceof ElementMock)
  ids.value = [3, 1, 4]
  const reordered = list.element.childNodes.filter(node => node instanceof ElementMock)
  assert.equal(reordered[0], nodes[2])
  assert.equal(reordered[1], nodes[0])
  assert.equal(textOf(reordered[2]), '4')
  app.unmount()
})
test('unmount cleans DOM event listeners', () => {
  const host = new ElementMock('root')
  let hits = 0
  const button = Button('Click').on('click', () => hits++)
  const app = new Application(button).mount(host)
  const node = button.element
  node.dispatch('click')
  app.unmount()
  node.dispatch('click')
  assert.equal(hits, 1)
})
