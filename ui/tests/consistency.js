import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { Box, reactive, Widget } from '../../dist/index.js'
import { Alert } from '../components/alert.js'
import { AuthForm } from '../components/auth-form.js'
import { Avatar } from '../components/avatar.js'
import { Badge } from '../components/badge.js'
import { Button } from '../components/button.js'
import { Calendar } from '../components/calendar.js'
import { Carousel } from '../components/carousel.js'
import { CheckboxGroup } from '../components/checkbox-group.js'
import { Checkbox } from '../components/checkbox.js'
import { Drawer } from '../components/drawer.js'
import { FormField } from '../components/field.js'
import { Icon } from '../components/icon.js'
import * as components from '../components/index.js'
import { InputDate } from '../components/input-date.js'
import { InputNumber } from '../components/input-number.js'
import { InputTime } from '../components/input-time.js'
import { TextInput } from '../components/input.js'
import { NavigationMenu } from '../components/navigation-menu.js'
import { interactiveState, mapOption } from '../components/options.js'
import { Pagination } from '../components/pagination.js'
import { PinInput } from '../components/pin-input.js'
import { Popover } from '../components/popover.js'
import { Progress } from '../components/progress.js'
import { Select } from '../components/select.js'
import { Switch } from '../components/switch.js'
import { Tabs } from '../components/tabs.js'
import { Theme } from '../components/theme-component.js'
import { ThemeSwitcher } from '../components/theme-switcher.js'
import { designTokens, ui } from '../components/theme.js'
import { Toggle } from '../components/toggle.js'
import { groups } from '../docs/catalog.js'
import { componentDetails, componentPages, componentPath } from '../docs/component-pages.js'
import { playgroundSource, supplementarySource } from '../docs/example-source.js'
import { examples } from '../docs/examples/index.js'
import { ComponentsIndexPage } from '../docs/pages/components-index.js'
import { Playground } from '../docs/playground.js'
import { highlight } from '../generated/highlight.js'

class TestElement extends EventTarget {
  children = []
  attributes = new Map()
  classes = new Set()
  styles = new Map()
  style = {
    getPropertyValue: (name) => this.styles.get(name) ?? '',
    setProperty: (name, value) => this.styles.set(name, value),
    removeProperty: (name) => this.styles.delete(name),
  }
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

  get open() {
    return this.getAttribute('open') !== null
  }

  set open(value) {
    this.toggleAttribute('open', value)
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
    node.indeterminate = false
    node.dispatchEvent(new Event('change'))
    assert.equal(mixed.value, false)
    assert.equal(node.getAttribute('aria-checked'), null)
    mixed.value = true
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

run('alert status and icon follow its semantic color', () => {
  const color = reactive('info')
  const alert = new Alert('Message', 'Description', {
    color,
  })
  const node = mount(alert)
  try {
    assert.equal(node.getAttribute('role'), 'status')
    assert.ok(node.textContent.startsWith('i'))
    color.value = 'success'
    assert.ok(node.textContent.startsWith('✓'))
    color.value = 'error'
    assert.equal(node.getAttribute('role'), 'alert')
    assert.equal(node.getAttribute('aria-live'), 'assertive')
    assert.ok(node.textContent.startsWith('!'))
  } finally {
    alert.unmount()
  }
})

run('select option disabled state follows its source and multiple is a construction mode', () => {
  const disabled = reactive(false)
  const multiple = reactive(false)
  const select = new Select('fruit', [['Apple', 'apple', disabled]], undefined, {
    multiple,
  })
  const node = mount(select)
  try {
    assert.equal(node.getAttribute('multiple'), null)
    const option = node.children.find((child) => child.localName === 'option')
    assert.ok(option)
    assert.equal(option.getAttribute('disabled'), null)
    disabled.value = true
    assert.equal(option.getAttribute('disabled'), '')
    multiple.value = true
    assert.equal(node.getAttribute('multiple'), null)
  } finally {
    select.unmount()
  }
})

run('tabs and carousel use styled buttons and respect externally controlled state', () => {
  const active = reactive('first')
  const disabled = reactive(false)
  const tabs = new Tabs(
    [
      {
        label: 'First',
        value: 'first',
      },
      {
        label: 'Second',
        value: 'second',
        disabled,
      },
    ],
    active,
  )
  const tablist = mount(tabs)
  try {
    const buttons = tablist.children.filter((child) => child.localName === 'button')
    assert.equal(buttons.length, 2)
    assert.equal(buttons[0].getAttribute('data-variant'), 'ghost')
    assert.equal(buttons[0].getAttribute('aria-selected'), 'true')
    disabled.value = true
    assert.equal(buttons[1].getAttribute('disabled'), '')
    buttons[1].dispatchEvent(new Event('click'))
    assert.equal(active.value, 'first')
    disabled.value = false
    buttons[1].dispatchEvent(new Event('click'))
    assert.equal(active.value, 'second')
    assert.equal(buttons[1].getAttribute('aria-selected'), 'true')
  } finally {
    tabs.unmount()
  }

  const slide = reactive(0)
  const carousel = new Carousel(['First', 'Second'], {
    active: slide,
  })
  const node = mount(carousel)
  try {
    const slides = node.children[0].children
    assert.equal(slides[0].getAttribute('hidden'), null)
    assert.equal(slides[1].getAttribute('hidden'), '')
    slide.value = 1
    assert.equal(slides[0].getAttribute('hidden'), '')
    assert.equal(slides[1].getAttribute('hidden'), null)
    const control = node.children[1].children[0]
    assert.equal(control.getAttribute('data-variant'), 'ghost')
    control.dispatchEvent(new Event('click'))
    assert.equal(slide.value, 0)
  } finally {
    carousel.unmount()
  }
})

run('pagination renders native disabled state and the matching UI recipe', () => {
  const pagination = new Pagination(1, 3)
  const node = mount(pagination)
  try {
    const previous = node.children.find(
      (child) => child.getAttribute('aria-label') === 'Previous page',
    )
    assert.ok(previous)
    assert.equal(previous.getAttribute('disabled'), '')
    assert.ok(previous.classes.has(ui.tw.button.disabled.split(' ')[0]))
  } finally {
    pagination.unmount()
  }
})

run('interactive state preserves caller refs and getters and owns only literals', () => {
  const state = reactive(false)
  const getter = () => state.value
  assert.equal(interactiveState(state), state)
  assert.equal(interactiveState(getter), getter)
  const local = interactiveState(false)
  local.value = true
  assert.equal(local.value, true)
  assert.equal(state.value, false)
})

run('avatar and icon preserve live display options without wrapping literals', () => {
  const name = reactive('Ada Lovelace')
  const color = reactive('success')
  const avatar = new Avatar(name, {
    color,
  })
  const node = mount(avatar)
  try {
    assert.equal(node.textContent, 'AL')
    assert.equal(node.getAttribute('data-color'), 'success')
    name.value = 'Grace Hopper'
    color.value = 'unknown'
    assert.equal(node.textContent, 'GH')
    assert.equal(node.getAttribute('aria-label'), 'Grace Hopper')
    assert.equal(node.getAttribute('data-color'), 'primary')
  } finally {
    avatar.unmount()
  }
  const glyph = reactive('check')
  const icon = new Icon(glyph)
  const iconNode = mount(icon)
  try {
    assert.equal(iconNode.textContent, '✓')
    glyph.value = 'constructor'
    assert.equal(iconNode.textContent, 'constructor')
  } finally {
    icon.unmount()
  }
})

run('form fields have stable unique IDs and keep visually hidden labels accessible', () => {
  const hidden = reactive(true)
  const error = reactive('')
  const first = new TextInput('first', '', {
    invalid: true,
  })
  const second = new TextInput('second', '')
  const firstField = new FormField('Name', first, {
    labelHidden: hidden,
  })
  const secondField = new FormField('Name', second, {
    error,
  })
  const firstNode = mount(firstField)
  const secondNode = mount(secondField)
  try {
    const firstLabel = firstNode.children.find((child) => child.localName === 'label')
    const secondLabel = secondNode.children.find((child) => child.localName === 'label')
    assert.ok(firstLabel)
    assert.ok(secondLabel)
    assert.notEqual(first.element.getAttribute('id'), second.element.getAttribute('id'))
    assert.equal(firstLabel.getAttribute('for'), first.element.getAttribute('id'))
    assert.equal(secondLabel.getAttribute('for'), second.element.getAttribute('id'))
    assert.ok(firstLabel.classes.has('sr-only'))
    hidden.value = false
    assert.ok(!firstLabel.classes.has('sr-only'))
    assert.equal(first.element.getAttribute('aria-invalid'), 'true')
    assert.equal(second.element.getAttribute('aria-invalid'), 'false')
    error.value = 'Required'
    assert.equal(second.element.getAttribute('aria-invalid'), 'true')
    assert.equal(
      second.element.getAttribute('aria-describedby'),
      `${second.element.getAttribute('id')}-message`,
    )
    assert.ok(secondNode.textContent.includes('Required'))
    error.value = ''
    assert.equal(second.element.getAttribute('aria-describedby'), null)
    assert.ok(!secondNode.textContent.includes('Required'))
  } finally {
    firstField.unmount()
    secondField.unmount()
  }
})

run('progress exposes the native value attribute and handles indeterminate transitions', () => {
  const value = reactive(20)
  const pending = reactive(false)
  const max = reactive(100)
  const progress = new Progress(value, {
    max,
    indeterminate: pending,
  })
  const node = mount(progress)
  try {
    assert.equal(node.getAttribute('value'), '20')
    assert.equal(node.getAttribute('max'), '100')
    pending.value = true
    value.value = 50
    assert.equal(node.getAttribute('value'), null)
    pending.value = false
    max.value = 200
    assert.equal(node.getAttribute('value'), '50')
    assert.equal(node.getAttribute('max'), '200')
  } finally {
    progress.unmount()
  }
})

run('native details write back open state only to writable references', () => {
  const open = reactive(false)
  const popover = new Popover('Toggle', 'Content', {
    open,
  })
  const node = mount(popover)
  try {
    assert.equal(node.localName, 'details')
    assert.equal(node.open, false)
    open.value = true
    assert.equal(node.open, true)
    node.open = false
    node.dispatchEvent(new Event('toggle'))
    assert.equal(open.value, false)
  } finally {
    popover.unmount()
  }
})

run('closed drawers are inert and reactive theme recipes remain consistent', () => {
  const open = reactive(false)
  const side = reactive('right')
  const drawer = new Drawer('Content', {
    open,
    side,
  })
  const node = mount(drawer)
  try {
    assert.equal(node.getAttribute('inert'), '')
    assert.ok(node.classes.has('translate-x-full'))
    side.value = 'left'
    assert.ok(node.classes.has('-translate-x-full'))
    open.value = true
    assert.equal(node.getAttribute('inert'), null)
    assert.ok(node.classes.has('translate-x-0'))
    assert.equal(node.getAttribute('aria-hidden'), 'false')
  } finally {
    drawer.unmount()
  }
  const mode = reactive('light')
  const theme = new ThemeSwitcher('Content', mode)
  const themeNode = mount(theme)
  try {
    assert.equal(themeNode.getAttribute('data-theme'), 'light')
    mode.value = 'constructor'
    assert.equal(themeNode.getAttribute('data-theme'), 'dark')
    assert.ok(themeNode.classes.has('dark'))
  } finally {
    theme.unmount()
  }
})

run('checkbox groups reuse writable selection and preserve state on remount', () => {
  const selection = reactive(['Apple'])
  const group = new CheckboxGroup(['Apple', 'Pear'], {
    selected: selection,
  })
  const node = mount(group)
  try {
    const [apple, pear] = node.children.map((row) => row.children[0])
    assert.equal(apple.checked, true)
    assert.equal(pear.checked, false)
    pear.checked = true
    pear.dispatchEvent(new Event('change'))
    assert.deepEqual([...selection.value], ['Apple', 'Pear'])
    selection.value = ['Pear']
    assert.equal(apple.checked, false)
    assert.equal(pear.checked, true)
    group.unmount()
    assert.equal(mount(group), node)
    assert.equal(node.children[0].children[0].checked, false)
    assert.equal(node.children[1].children[0].checked, true)
  } finally {
    group.unmount()
  }
})

run('switch consumes controlled refs and calendar does not mutate a getter', () => {
  const checked = reactive(false)
  const disabled = reactive(false)
  const toggle = new Switch(checked, undefined, {
    disabled,
  })
  const node = mount(toggle)
  try {
    const input = node.children.find((child) => child.localName === 'input')
    assert.ok(input)
    checked.value = true
    assert.equal(input.checked, true)
    input.checked = false
    input.dispatchEvent(new Event('change'))
    assert.equal(checked.value, false)
    disabled.value = true
    assert.equal(input.getAttribute('disabled'), '')
  } finally {
    toggle.unmount()
  }
  const selected = reactive(1)
  let proposed
  const calendar = new Calendar({
    days: 2,
    selected: () => selected.value,
    onSelect: (value) => {
      proposed = value
    },
  })
  const calendarNode = mount(calendar)
  try {
    const buttons = calendarNode.children[1].children
    assert.equal(buttons[0].getAttribute('type'), 'button')
    buttons[1].dispatchEvent(new Event('click'))
    assert.equal(proposed, 2)
    assert.equal(selected.value, 1)
    selected.value = 2
    assert.equal(buttons[1].getAttribute('aria-pressed'), 'true')
  } finally {
    calendar.unmount()
  }
})

run('navigation uses reactive disabled and active values directly', () => {
  const active = reactive('/first')
  const disabled = reactive(false)
  let navigationCount = 0
  const menu = new NavigationMenu(
    [
      {
        label: 'First',
        href: '/first',
        disabled,
      },
      {
        label: 'Second',
        href: '/second',
      },
    ],
    {
      active,
      onNavigate: () => navigationCount++,
    },
  )
  const node = mount(menu)
  try {
    const first = node.children[0]
    const second = node.children[1]
    assert.equal(first.getAttribute('aria-current'), 'page')
    active.value = '/second'
    assert.equal(first.getAttribute('aria-current'), null)
    assert.equal(second.getAttribute('aria-current'), 'page')
    disabled.value = true
    const event = new Event('click', {
      cancelable: true,
    })
    first.dispatchEvent(event)
    assert.equal(event.defaultPrevented, true)
    assert.equal(navigationCount, 0)
  } finally {
    menu.unmount()
  }
})

run('reactive pagination retains page button identity while updating the list', () => {
  const page = reactive(2)
  const total = reactive(10)
  const disabled = reactive(false)
  let selected
  const pagination = new Pagination(
    page,
    total,
    (value) => {
      selected = value
    },
    {
      disabled,
    },
  )
  const node = mount(pagination)
  try {
    const find = (label) =>
      node.children.find((child) => child.getAttribute('aria-label') === label)
    const retained = find('Page 2')
    assert.ok(retained)
    assert.equal(retained.getAttribute('aria-current'), 'page')
    page.value = 3
    assert.equal(find('Page 2'), retained)
    assert.equal(retained.getAttribute('aria-current'), null)
    assert.equal(find('Page 3').getAttribute('aria-current'), 'page')
    find('Next page').dispatchEvent(new Event('click'))
    assert.equal(selected, 4)
    disabled.value = true
    assert.equal(find('Next page').getAttribute('disabled'), '')
    total.value = 2
    assert.equal(find('Page 2').getAttribute('aria-current'), 'page')
    assert.equal(find('Page 3'), undefined)
  } finally {
    pagination.unmount()
  }
})

run('pin input shares field recipes and preserves reactive mask and size options', () => {
  const size = reactive('sm')
  const mask = reactive(false)
  const disabled = reactive(false)
  const pin = new PinInput('code', {
    length: 2,
    size,
    mask,
    disabled,
  })
  const node = mount(pin)
  try {
    assert.equal(node.children.length, 2)
    for (const input of node.children) {
      assert.equal(input.getAttribute('type'), 'text')
      assert.equal(input.getAttribute('data-size'), 'sm')
      assert.equal(input.getAttribute('disabled'), null)
    }
    mask.value = true
    size.value = 'lg'
    disabled.value = true
    for (const input of node.children) {
      assert.equal(input.getAttribute('type'), 'password')
      assert.equal(input.getAttribute('data-size'), 'lg')
      assert.equal(input.getAttribute('disabled'), '')
    }
  } finally {
    pin.unmount()
  }
})

run('component references render and every catalog link has a unique registered page', () => {
  const names = groups.flatMap((group) => group.names)
  const paths = Object.keys(componentPages).map(componentPath)
  assert.equal(new Set(paths).size, paths.length)
  assert.deepEqual(Object.keys(componentPages).sort(), [...names].sort())
  assert.deepEqual(Object.keys(examples).sort(), [...names].sort())
  assert.deepEqual(
    Object.keys(components)
      .filter(
        (name) =>
          !['Error', 'TextInput', 'UIButton', 'designTokens', 'ui'].includes(name),
      )
      .sort(),
    [...names].sort(),
  )
  const catalog = new ComponentsIndexPage()
  // The fake DOM does not simulate browser option mutations. Native behavior is
  // covered separately; this test only mounts and unmounts documentation pages.
  const originalObserver = globalThis.MutationObserver
  globalThis.MutationObserver = class {
    observe() {}
    disconnect() {}
  }
  try {
    const node = mount(catalog)
    const descendants = (element) => [element, ...element.children.flatMap(descendants)]
    const links = descendants(node).filter((element) => element.localName === 'a')
    assert.deepEqual(
      links.map((link) => link.getAttribute('href')).sort(),
      paths.map((path) => `#${path}`).sort(),
    )
    catalog.unmount()
    for (const [name, Page] of Object.entries(componentPages)) {
      assert.ok(names.includes(name), `Missing catalog entry: ${name}`)
      const page = new Page()
      try {
        const rendered = mount(page)
        assert.ok(rendered.textContent.includes(name))
        assert.ok(rendered.textContent.includes('Usage'))
        assert.ok(rendered.textContent.includes('API'))
        assert.equal(
          descendants(rendered).filter(
            (element) => element.getAttribute('data-playground-preview') !== null,
          ).length,
          1,
        )
        assert.ok(componentDetails[name].playground.signature.startsWith(`${name}(`))
      } finally {
        page.unmount()
      }
    }
  } finally {
    catalog.unmount()
    if (originalObserver === undefined) delete globalThis.MutationObserver
    else globalThis.MutationObserver = originalObserver
  }
})

run(
  'playground controls change live refs, generate matching code and reset without replacing the button',
  () => {
    const OriginalObserver = globalThis.MutationObserver
    globalThis.MutationObserver = class {
      observe() {}
      disconnect() {}
    }
    const playground = new Playground(examples.Button)
    try {
      const node = mount(playground)
      const descendants = (element) => [element, ...element.children.flatMap(descendants)]
      const find = (predicate) => descendants(node).find(predicate)
      const button = find(
        (element) =>
          element.localName === 'button' && element.getAttribute('data-color') === 'primary',
      )
      assert.ok(button)
      const colorControl = find(
        (element) => element.getAttribute('data-playground-control') === 'color',
      )
      assert.ok(colorControl)
      colorControl.value = JSON.stringify('error')
      colorControl.dispatchEvent(new Event('change'))
      assert.equal(playground.state.color.value, 'error')
      assert.equal(button.getAttribute('data-color'), 'error')
      assert.ok(descendants(node).includes(button))
      assert.ok(playgroundSource(examples.Button, playground.state).includes('reactive("error")'))
      playground.state.disabled.value = true
      assert.equal(button.getAttribute('disabled'), '')
      playground.reset()
      assert.equal(button.getAttribute('data-color'), 'primary')
      assert.equal(button.getAttribute('disabled'), null)
      assert.ok(descendants(node).includes(button))
    } finally {
      playground.unmount()
      if (OriginalObserver === undefined) delete globalThis.MutationObserver
      else globalThis.MutationObserver = OriginalObserver
    }
  },
)

run('all playground and supplementary snippets use direct, runnable constructors', () => {
  class Application {
    constructor(content) {
      assert.ok(content instanceof Widget)
    }

    mount(selector) {
      assert.equal(selector, '#app')
    }
  }

  const core = { Application, Box, reactive }
  const ui = components
  const check = (source) => {
    assert.ok(!source.includes('const create ='))
    assert.ok(!source.includes('installTheme'))
    assert.ok(!source.includes('create(props)'))
    assert.ok(!source.includes('import * as UI'))
    assert.ok(source.includes('const example = new '))
    const names = []
    const values = []
    const body = source.replace(/^import \{ ([^}]+) \} from '([^']+)'$/gm, (_, imports, path) => {
      const exports = path === '@jetset/jetset' ? core : ui
      for (const name of imports.split(', ')) {
        assert.ok(Object.hasOwn(exports, name), `Missing import: ${name}`)
        names.push(name)
        values.push(exports[name])
      }
      return ''
    })
    // Execute the displayed construction body with the real exports, but
    // replace application mounting for this simulated DOM.
    new Function(...names, body)(...values)
  }
  for (const example of Object.values(examples)) {
    const state = new Playground(example).state
    check(playgroundSource(example, state))
  }
  for (const details of Object.values(componentDetails)) {
    for (const { title, create, imports } of details.examples ?? []) {
      if (title !== 'Usage') check(supplementarySource(create, imports))
    }
  }
  const splitter = new Playground(examples.Splitter)
  const source = playgroundSource(examples.Splitter, splitter.state)
  assert.ok(source.includes('const orientation = reactive("horizontal")'))
  assert.match(
    source.replace(/\s+/g, ''),
    /newSplitter\(newCard\(start\),newCard\(end\),\{orientation(?::orientation)?,?\}\)/,
  )
  const calendar = new Playground(examples.Calendar)
  calendar.state.days.value = 28
  const structural = playgroundSource(examples.Calendar, calendar.state)
  assert.ok(structural.includes('days: 28,'))
  assert.ok(!structural.includes('reactive(28)'))
})

run('CSS owns the default theme and scoped primary overrides remain reactive', () => {
  const css = readFileSync(new URL('../theme.css', import.meta.url), 'utf8')
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.ok(html.includes('href="./theme.css"'))
  assert.ok(html.includes('@theme inline'))
  assert.ok(!Object.hasOwn(components, 'installTheme'))
  for (const group of Object.values(designTokens)) {
    for (const token of Object.values(group)) {
      const match = token.match(/^var\((--[^)]+)\)$/)
      assert.ok(match, `Expected CSS variable reference: ${token}`)
      assert.ok(css.includes(`${match[1]}:`), `Missing CSS token: ${token}`)
    }
  }

  const theme = new Theme('Content')
  const defaultNode = mount(theme)
  try {
    assert.equal(defaultNode.style.getPropertyValue('--ui-color-primary'), '')
  } finally {
    theme.unmount()
  }
  const primary = reactive('#60a5fa')
  const scoped = new Theme('Content', { primary })
  const node = mount(scoped)
  try {
    assert.equal(node.style.getPropertyValue('--ui-color-primary'), '#60a5fa')
    primary.value = '#f59e0b'
    assert.equal(node.style.getPropertyValue('--ui-color-primary'), '#f59e0b')
    primary.value = null
    assert.equal(node.style.getPropertyValue('--ui-color-primary'), '')
  } finally {
    scoped.unmount()
  }
})

run('highlight.js escapes source and returns syntax markup', () => {
  const source = 'const text = "<img onerror=alert(1)>"'
  const html = highlight(source)
  assert.ok(html.includes('hljs-keyword'))
  assert.ok(html.includes('&lt;img'))
  assert.ok(!html.includes('<img'))
})
