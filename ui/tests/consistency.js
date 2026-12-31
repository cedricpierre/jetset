import assert from 'node:assert/strict'
import { reactive } from '../../dist/index.js'
import { AuthForm } from '../components/auth-form.js'
import { Badge } from '../components/badge.js'
import { Button } from '../components/button.js'
import { Checkbox } from '../components/checkbox.js'
import { TextInput } from '../components/input.js'
import { InputDate } from '../components/input-date.js'
import { InputNumber } from '../components/input-number.js'
import { InputTime } from '../components/input-time.js'
import { mapOption } from '../components/options.js'
import { ui } from '../components/theme.js'
import { Toggle } from '../components/toggle.js'

class TestElement extends EventTarget {
  children = []
  attributes = new Map()
  classes = new Set()
  parentNode = null
  data = ''
  value = ''
  checked = false
  indeterminate = false
  classList = {
    add: (name) => this.classes.add(name),
    remove: (name) => this.classes.delete(name),
    contains: (name) => this.classes.has(name),
  }

  constructor(localName) {
    super()
    this.localName = localName
  }

  get ownerDocument() {
    return document
  }

  get firstChild() {
    return this.children[0] ?? null
  }

  get nextSibling() {
    return this.parentNode?.children[this.parentNode.children.indexOf(this) + 1] ?? null
  }

  get type() {
    return this.getAttribute('type') ?? 'text'
  }

  get textContent() {
    return this.data + this.children.map((child) => child.textContent).join('')
  }

  set textContent(value) {
    this.data = String(value)
    this.children = []
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null
  }

  setAttribute(name, value) {
    this.attributes.set(name, value)
  }

  removeAttribute(name) {
    this.attributes.delete(name)
  }

  toggleAttribute(name, force) {
    if (force && this.getAttribute(name) === null) this.setAttribute(name, '')
    if (!force) this.removeAttribute(name)
    return force
  }

  insertBefore(child, before) {
    child.remove()
    const index = before ? this.children.indexOf(before) : this.children.length
    if (index < 0) throw new Error('Missing insertion point')
    this.children.splice(index, 0, child)
    child.parentNode = this
  }

  remove() {
    if (!this.parentNode) return
    const siblings = this.parentNode.children
    siblings.splice(siblings.indexOf(this), 1)
    this.parentNode = null
  }
}

Object.defineProperty(globalThis, 'document', {
  configurable: true,
  value: {
    createElement: (tag) => new TestElement(tag),
    createComment: () => new TestElement('#comment'),
    createTextNode: (text) =>
      Object.assign(new TestElement('#text'), {
        data: text,
      }),
  },
})

const root = new TestElement('main')
function mount(widget) {
  widget.mountTo(root)
  assert.ok(widget.element)
  return widget.element
}

function run(name, check) {
  try {
    check()
    console.log(`PASS: ${name}`)
  } finally {
    assert.equal(root.children.length, 0, 'Widgets must be unmounted')
  }
}

run('literals remain literals and refs/getters remain live', () => {
  const size = reactive('sm')
  assert.equal(
    mapOption('md', (value) => value.toUpperCase()),
    'MD',
  )
  const dynamic = mapOption(size, (value) => value.toUpperCase())
  assert.equal(dynamic(), 'SM')
  size.value = 'lg'
  assert.equal(dynamic(), 'LG')
  assert.equal(
    mapOption(
      () => size.value,
      (value) => value,
    )(),
    'lg',
  )
})

run('button recipes fall back and reactive loading/disabled preserve native identity', () => {
  const variant = reactive('unknown')
  const disabled = reactive(false)
  const loading = reactive(false)
  const button = new Button('Save', {
    color: 'constructor',
    variant,
    size: 'unknown',
    disabled,
    loading,
  })
  const node = mount(button)
  try {
    assert.equal(node.localName, 'button')
    assert.equal(node.getAttribute('data-color'), 'primary')
    assert.equal(node.getAttribute('data-variant'), 'solid')
    assert.equal(node.getAttribute('data-size'), 'md')
    assert.equal(node.getAttribute('disabled'), null)
    variant.value = 'outline'
    assert.equal(node.getAttribute('data-variant'), 'outline')
    assert.ok(node.classes.has('border-primary/50'))
    assert.ok(!node.classes.has('bg-primary'))
    loading.value = true
    assert.equal(node.getAttribute('aria-busy'), 'true')
    assert.equal(node.getAttribute('disabled'), '')
    disabled.value = true
    loading.value = false
    assert.equal(node.getAttribute('disabled'), '')
    disabled.value = false
    assert.equal(node.getAttribute('disabled'), null)
    button.unmount()
    assert.equal(mount(button), node)
  } finally {
    button.unmount()
  }
})

run('badge dot follows the normalized reactive color', () => {
  const color = reactive('success')
  const badge = new Badge('Ready', {
    color,
    dot: true,
  })
  const node = mount(badge)
  try {
    const dot = node.children.find((child) => child.classes.has('rounded-full'))
    assert.ok(dot)
    assert.ok(dot.classes.has('bg-success'))
    color.value = 'warning'
    assert.ok(dot.classes.has('bg-warning'))
    assert.ok(!dot.classes.has('bg-success'))
    color.value = 'unknown'
    assert.equal(node.getAttribute('data-color'), 'neutral')
    assert.ok(dot.classes.has('bg-text'))
  } finally {
    badge.unmount()
  }
})

run('specialized fields reuse common styling and accept reactive options', () => {
  const size = reactive('lg')
  const disabled = reactive(false)
  const min = reactive(0)
  const fields = [
    new TextInput('name', '', {
      size,
      disabled,
    }),
    new InputDate('date', '', {
      size,
      disabled,
    }),
    new InputNumber('number', '0', {
      size,
      disabled,
      min,
    }),
    new InputTime('time', '', {
      size,
      disabled,
    }),
  ]
  for (const field of fields) {
    const node = mount(field)
    try {
      assert.equal(node.getAttribute('data-size'), 'lg')
      assert.equal(node.getAttribute('disabled'), null)
      size.value = 'unknown'
      assert.equal(node.getAttribute('data-size'), 'md')
      assert.ok(node.classes.has('min-h-10'))
      disabled.value = true
      assert.equal(node.getAttribute('disabled'), '')
      if (node.type === 'number') {
        assert.equal(node.getAttribute('min'), '0')
        min.value = 5
        assert.equal(node.getAttribute('min'), '5')
      }
      size.value = 'lg'
      disabled.value = false
    } finally {
      field.unmount()
    }
  }
})

run('checkbox indeterminate updates the native property and ARIA together', () => {
  const mixed = reactive(false)
  const checked = reactive(false)
  const checkbox = new Checkbox(checked, {
    indeterminate: mixed,
  })
  const node = mount(checkbox)
  try {
    assert.equal(node.indeterminate, false)
    mixed.value = true
    assert.equal(node.indeterminate, true)
    assert.equal(node.getAttribute('aria-checked'), 'mixed')
    node.checked = true
    node.dispatchEvent(new Event('change'))
    assert.equal(checked.value, true)
    checkbox.unmount()
    mixed.value = false
    assert.equal(node.indeterminate, true)
    assert.equal(mount(checkbox), node)
    assert.equal(node.indeterminate, false)
    assert.equal(node.getAttribute('aria-checked'), null)
  } finally {
    checkbox.unmount()
  }
})

run('toggle uses UI recipes and emits intent without mutating a derived ref', () => {
  const pressed = reactive(false)
  const disabled = reactive(false)
  let proposed
  const toggle = new Toggle('Toggle', {
    pressed: reactive(() => pressed.value),
    disabled,
    onChange: (value) => {
      proposed = value
    },
  })
  const node = mount(toggle)
  try {
    assert.equal(node.getAttribute('data-variant'), 'soft')
    node.dispatchEvent(new Event('click'))
    assert.equal(proposed, true)
    assert.equal(pressed.value, false)
    pressed.value = true
    assert.equal(node.getAttribute('aria-pressed'), 'true')
    disabled.value = true
    assert.equal(node.getAttribute('disabled'), '')
    assert.ok(node.classes.has(ui.tw.button.disabled.split(' ')[0]))
  } finally {
    toggle.unmount()
  }
})

run('auth form uses native submit instead of a button click callback', () => {
  let submissions = 0
  const form = new AuthForm(() => submissions++)
  const node = mount(form)
  try {
    const button = node.children.find((child) => child.localName === 'button')
    assert.ok(button)
    assert.equal(button.getAttribute('type'), 'submit')
    button.dispatchEvent(new Event('click'))
    assert.equal(submissions, 0)
    node.dispatchEvent(new Event('submit'))
    assert.equal(submissions, 1)
  } finally {
    form.unmount()
  }
})
