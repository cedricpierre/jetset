import { beforeAll, test } from 'bun:test'
import assert from 'node:assert/strict'
import { reactive } from '@jetset/core'
import { Application, Widget } from '@jetset/dom'
import { Box, Button, Checkbox, Column, Form, Image, Input, Link, Row, Text } from '@jetset/ui'

class NodeMock {
  constructor() {
    this.parentNode = null
    this.childNodes = []
  }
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
    this.localName = tagName
    this.attributes = new Map()
    this.events = new EventTarget()
    this.value = ''
    this.checked = false
    this.classes = new Set()
    this.classList = {
      add: (name) => this.classes.add(name),
      remove: (name) => this.classes.delete(name),
    }
    this.styles = new Map()
    this.style = {
      setProperty: (name, value) => this.styles.set(name, value),
      removeProperty: (name) => this.styles.delete(name),
    }
  }
  setAttribute(name, value) {
    this.attributes.set(name, value)
  }
  removeAttribute(name) {
    this.attributes.delete(name)
  }
  addEventListener(name, fn) {
    this.events.addEventListener(name, fn)
  }
  removeEventListener(name, fn) {
    this.events.removeEventListener(name, fn)
  }
  dispatchEvent(event) {
    return this.events.dispatchEvent(event)
  }
}
class TextMock extends NodeMock {
  constructor(data) {
    super()
    this.data = data
  }
}
class CommentMock extends NodeMock {
  constructor(data) {
    super()
    this.data = data
  }
}
beforeAll(() => {
  globalThis.document = {
    createElement: (name) => new ElementMock(name),
    createTextNode: (data) => new TextMock(data),
    createComment: (data) => new CommentMock(data),
    querySelector: () => null,
  }
})
function textOf(node) {
  return node instanceof TextMock ? node.data : node.childNodes.map(textOf).join('')
}

test('Box, Row and Column map to native div and CSS flex', () => {
  const host = new ElementMock('root')
  const row = new Row([new Text('b')])
  const column = new Column([new Box(new Text('a')), row])
  assert.ok(row instanceof Box && column instanceof Box)
  assert.ok(column instanceof Widget)
  assert.equal(column.element, undefined)
  const app = new Application(column).mount(host)
  const root = host.childNodes[0]
  assert.equal(root, column.element)
  assert.equal(root.tagName, 'div')
  assert.equal(root.styles.get('display'), 'flex')
  assert.equal(root.styles.get('flex-direction'), 'column')
  assert.equal(root.childNodes[1], row.element)
  assert.equal(row.element.styles.get('flex-direction'), 'row')
  assert.equal(row.element.childNodes[0].tagName, 'span')
  app.unmount()
  assert.equal(host.childNodes.length, 0)
})
test('reactive text updates in place', () => {
  const host = new ElementMock('root'),
    value = reactive(1),
    text = new Text(value)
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
  const host = new ElementMock('root'),
    visible = reactive(true)
  let mounts = 0,
    unmounts = 0
  class Conditional extends Widget {
    onMount() {
      mounts++
    }
    onUnmount() {
      unmounts++
    }
  }
  const widget = new Conditional('Hi').when(visible)
  const app = new Application(widget).mount(host)
  const original = widget.element
  visible.value = false
  assert.equal(widget.element, undefined)
  assert.equal(original.parentNode, null)
  visible.value = true
  assert.notEqual(widget.element, original)
  app.unmount()
  visible.value = false
  visible.value = true
  assert.equal(mounts, 2)
  assert.equal(unmounts, 2)
})
test('custom class forwards its root without additional wrapper', () => {
  class Greeting extends Widget {
    render() {
      return new Text('hi')
    }
  }
  const host = new ElementMock('root'),
    greeting = new Greeting().class('hero')
  const app = new Application(greeting).mount(host)
  assert.equal(greeting.element.tagName, 'span')
  assert.ok(greeting.element.classes.has('hero'))
  app.unmount()
})
test('keyed map preserves and reorders DOM nodes', () => {
  const host = new ElementMock('root'),
    ids = reactive([1, 2, 3])
  const list = new Column(() => ids.value.map((id) => new Text(String(id)).key(id)))
  const app = new Application(list).mount(host)
  const nodes = list.element.childNodes.filter((node) => node instanceof ElementMock)
  ids.value = [3, 1, 4]
  const reordered = list.element.childNodes.filter((node) => node instanceof ElementMock)
  assert.equal(reordered[0], nodes[2])
  assert.equal(reordered[1], nodes[0])
  assert.equal(textOf(reordered[2]), '4')
  app.unmount()
})
test('unmount cleans DOM event listeners', () => {
  const host = new ElementMock('root')
  const events = []
  class PrimaryButton extends Button {
    constructor(content) {
      super(content)
      this.class('btn-primary')
    }
  }
  const button = new PrimaryButton('Click').on('click', (event) => events.push(event))
  const app = new Application(button).mount(host)
  const node = button.element
  const click = new Event('click')
  assert.ok(button instanceof Button && button instanceof PrimaryButton)
  assert.ok(node.classes.has('btn-primary'))
  node.dispatchEvent(click)
  app.unmount()
  node.dispatchEvent(new Event('click'))
  assert.deepEqual(events, [click])
  app.mount(host)
  button.element.dispatchEvent(new Event('click'))
  assert.equal(events.length, 2)
  app.unmount()
})

test('typed root forwarding rejects a mismatched native tag and removes it', () => {
  class InvalidButton extends Button {
    render() {
      return new Text('wrong root')
    }
  }
  const host = new ElementMock('root')
  const widget = new InvalidButton()
  assert.throws(() => widget.mountTo(host), /must produce a <button>/)
  assert.equal(widget.element, undefined)
  assert.equal(host.childNodes.length, 0)
})

test('reactive native modifiers update in place without rendering again and stop on unmount', () => {
  const loading = reactive(false)
  const placeholder = reactive('Email address')
  let renders = 0
  let reads = 0
  class EmailField extends Input {
    render() {
      renders++
      return super.render()
    }
  }
  const input = new EmailField()
    .type('email')
    .placeholder(placeholder)
    .autocomplete('email')
    .required()
    .name('email')
    .disabled(() => {
      reads++
      return loading.value
    })
  const host = new ElementMock('root')
  input.mountTo(host)
  const node = input.element
  assert.equal(node.tagName, 'input')
  assert.equal(node.attributes.get('type'), 'email')
  assert.equal(node.attributes.get('autocomplete'), 'email')
  assert.ok(node.attributes.has('required'))
  assert.ok(!node.attributes.has('disabled'))
  loading.value = true
  placeholder.value = 'Work email'
  assert.ok(node.attributes.has('disabled'))
  assert.equal(node.attributes.get('placeholder'), 'Work email')
  assert.equal(input.element, node)
  assert.equal(renders, 1)
  assert.equal(reads, 2)
  input.unmount()
  loading.value = false
  placeholder.value = 'New email'
  assert.equal(reads, 2)
  assert.equal(node.attributes.get('placeholder'), 'Work email')
  input.mountTo(host)
  assert.notEqual(input.element, node)
  assert.equal(input.element.attributes.get('placeholder'), 'New email')
  assert.ok(!input.element.attributes.has('disabled'))
  input.unmount()
})

test('native form, button, link and image modifiers set the corresponding attributes', () => {
  const loading = reactive(true)
  const button = new Button('Go').type('submit').name('submit').value('go').disabled(loading)
  const image = new Image('/avatar.png').alt('Profile picture').loading('lazy')
  const link = new Link(image).href('/profile').target('_blank').rel('noopener')
  const form = new Form([link, button])
    .action('/login')
    .method('post')
    .autocomplete('off')
    .noValidate()
  form.mountTo(new ElementMock('root'))
  assert.equal(form.element.tagName, 'form')
  assert.equal(form.element.attributes.get('method'), 'post')
  assert.equal(form.element.attributes.get('action'), '/login')
  assert.equal(form.element.attributes.get('autocomplete'), 'off')
  assert.ok(form.element.attributes.has('novalidate'))
  assert.equal(button.element.attributes.get('type'), 'submit')
  assert.ok(button.element.attributes.has('disabled'))
  loading.value = false
  assert.ok(!button.element.attributes.has('disabled'))
  assert.equal(link.element.tagName, 'a')
  assert.equal(link.element.attributes.get('href'), '/profile')
  assert.equal(image.element.tagName, 'img')
  assert.equal(image.element.attributes.get('alt'), 'Profile picture')
  assert.equal(image.element.attributes.get('src'), '/avatar.png')
  form.unmount()
})

test('Input binds both ways, cleans up on unmount and reads current state on remount', () => {
  const state = reactive('initial')
  const input = new Input(state)
  const host = new ElementMock('root')
  input.mountTo(host)
  const node = input.element
  assert.equal(node.value, 'initial')
  state.value = 'external'
  assert.equal(node.value, 'external')
  node.value = 'typed'
  node.dispatchEvent(new Event('input'))
  assert.equal(state.value, 'typed')
  input.unmount()
  state.value = 'while unmounted'
  assert.equal(node.value, 'typed')
  node.value = 'stale event'
  node.dispatchEvent(new Event('input'))
  assert.equal(state.value, 'while unmounted')
  input.mountTo(host)
  assert.equal(input.element.value, 'while unmounted')
  input.unmount()
})

test('Input static values and expressions do not write reactive state', () => {
  const state = reactive('expression')
  const input = new Input(() => state.value)
  const literal = new Input('literal')
  const box = new Box([input, literal]).when(true)
  box.mountTo(new ElementMock('root'))
  assert.equal(input.element.value, 'expression')
  assert.equal(literal.element.value, 'literal')
  input.element.value = 'typed'
  input.element.dispatchEvent(new Event('input'))
  assert.equal(state.value, 'expression')
  state.value = 'updated'
  assert.equal(input.element.value, 'updated')
  box.unmount()
})

test('Checkbox synchronizes its checked property and cleans up its change handler', () => {
  const state = reactive(true)
  const checkbox = new Checkbox(state).name('remember').value('yes').required()
  checkbox.mountTo(new ElementMock('root'))
  const node = checkbox.element
  assert.equal(node.attributes.get('type'), 'checkbox')
  assert.equal(node.checked, true)
  state.value = false
  assert.equal(node.checked, false)
  node.checked = true
  node.dispatchEvent(new Event('change'))
  assert.equal(state.value, true)
  checkbox.unmount()
  state.value = false
  assert.equal(node.checked, true)
  node.dispatchEvent(new Event('change'))
  assert.equal(state.value, false)
})

test('keyed conditional widgets keep their elements with their anchors during reorder', () => {
  const ids = reactive([1, 2])
  const visible = reactive(true)
  const list = new Row(() => ids.value.map((id) => new Text(id).key(id).when(visible)))
  list.mountTo(new ElementMock('root'))
  const elements = () => list.element.childNodes.filter((node) => node instanceof ElementMock)
  const [first, second] = elements()
  ids.value = [2, 1]
  assert.deepEqual(elements(), [second, first])
  visible.value = false
  assert.equal(elements().length, 0)
  visible.value = true
  assert.deepEqual(elements().map(textOf), ['2', '1'])
  list.unmount()
})
