import { afterEach, beforeEach, expect, test } from 'bun:test'

import { Box, Input, type Reactive, reactive, watch, when, Widget } from '../../index.js'

class TestElement extends EventTarget {
  title = ''
  id = ''
  value = ''
  readonly attributes = new Map<string, string>()
  readonly dataset = {} as Record<string, string>
  readonly classes = new Set<string>()
  readonly customProperties = new Map<string, string>()
  readonly classList = {
    add: (name: string) => this.classes.add(name),
    remove: (name: string) => this.classes.delete(name),
    contains: (name: string) => this.classes.has(name),
  }
  readonly style = {
    borderWidth: '',
    gap: '',
    lineHeight: '',
    margin: '',
    getPropertyValue: (name: string) => this.customProperties.get(name) ?? '',
    setProperty: (name: string, value: string) => this.customProperties.set(name, value),
    removeProperty: (name: string) => this.customProperties.delete(name),
  }

  constructor(readonly localName: string) {
    super()
  }

  setAttribute(name: string, value: string): void {
    this.attributes.set(name.toLowerCase(), value)
  }

  getAttribute(name: string): string | null {
    return this.attributes.get(name.toLowerCase()) ?? null
  }

  removeAttribute(name: string): void {
    this.attributes.delete(name.toLowerCase())
  }

  toggleAttribute(name: string, force: boolean): boolean {
    if (force && this.getAttribute(name) === null) this.setAttribute(name, '')
    if (!force && this.getAttribute(name) !== null) this.removeAttribute(name)
    return force
  }

  insertBefore(): void {}
  remove(): void {}
}

const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'document')
const parent = new TestElement('main') as unknown as Node
let element: TestElement

beforeEach(() => {
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      createComment: () => new TestElement('#comment'),
      createElement: (tag: string) => {
        element = new TestElement(tag)
        return element
      },
    },
  })
})

afterEach(() => {
  if (documentDescriptor) Object.defineProperty(globalThis, 'document', documentDescriptor)
  else Reflect.deleteProperty(globalThis, 'document')
})

test('adds all classes from an array of space-separated strings', () => {
  const paragraph = 'text-slate-700 dark:text-slate-300'
  const widget = new Box(undefined, 'p').class(['mt-2', paragraph])
  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  expect(Array.from(element.classes)).toEqual(['mt-2', 'text-slate-700', 'dark:text-slate-300'])
  widget.unmount()
})

test('reacts to nested class inputs and keeps classes shared with the forwarded root', () => {
  const active = reactive(true)
  const extra = reactive(['extra'])
  const root = new Box().class('shared root')
  class Wrapper extends Widget {
    override render() {
      return root
    }
  }
  const widget = new Wrapper()
    .class([
      'base',
      extra,
      () => active.value && 'shared selected',
      {
        selected: active,
      },
    ])
    .class(() => active.value && 'base')
  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  expect([...element.classes].sort()).toEqual(['base', 'extra', 'root', 'selected', 'shared'])

  extra.value.push('added')
  expect(element.classes.has('added')).toBe(true)
  active.value = false
  extra.value = []
  expect([...element.classes].sort()).toEqual(['base', 'root', 'shared'])

  widget.unmount()
  active.value = true
  expect(element.classes.has('selected')).toBe(false)
  widget.mountTo(parent)
  expect(element.classes.has('selected')).toBe(true)
  widget.unmount()
})

test('binds an input to a nested field through object replacements', () => {
  const profile = reactive({
    address: {
      city: 'Paris',
    },
  })
  const city = profile.address.city
  const input = new Input('city', city)
    .attr('autocomplete', 'address-level2')
    .attr('required', true)
  input.mountTo(parent)
  const element = input.element as unknown as TestElement
  expect(element.value).toBe('Paris')

  profile.value = {
    address: {
      city: 'Lyon',
    },
  }
  expect(profile.address.city).toBe(city)
  expect(element.value).toBe('Lyon')

  profile.address.value = {
    city: 'Lille',
  }
  expect(element.value).toBe('Lille')

  element.value = 'Nantes'
  element.dispatchEvent(new Event('input'))
  expect(profile.value.address.city).toBe('Nantes')
  input.unmount()
})

test('applies explicit CSS units, unitless values and reactive removal', () => {
  new Box().style({
    // @ts-expect-error Unknown native CSS property.
    backgroundColour: 'red',
  })
  new Box().style({
    // @ts-expect-error DOM methods are not CSS properties.
    setProperty: 'invalid',
  })
  new Box().style({
    // @ts-expect-error Whole declarations are not individual CSS properties.
    cssText: 'color: red',
  })
  new Box().style({
    // @ts-expect-error Lengths other than zero need a unit.
    gap: 16,
  })
  new Box().style({
    // @ts-expect-error The same rule applies to computed values.
    gap: () => 16,
  })

  const width = reactive<string | null>('8px')
  const scale = reactive<number | undefined>(2)
  const widget = new Box().style({
    borderWidth: width,
    gap: '0.5rem',
    lineHeight: 1.5,
    '--scale': scale,
    margin: 0,
  })
  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  expect(element.style.borderWidth).toBe('8px')
  expect(element.style.gap).toBe('0.5rem')
  expect(element.style.lineHeight).toBe('1.5')
  expect(element.style.margin).toBe('0')
  expect(element.customProperties.get('--scale')).toBe('2')
  width.value = null
  scale.value = undefined
  expect(element.style.borderWidth).toBe('')
  expect(element.customProperties.has('--scale')).toBe(false)
  widget.unmount()
})

test('combines style arrays and chained styles in declaration order', () => {
  const baseGap = reactive('4px')
  const gap = reactive<string | null>('8px')
  const widget = new Box()
    .style([
      {
        gap: baseGap,
        margin: '2px',
      },
      [
        {
          gap,
          '--scale': 2,
        },
      ],
    ])
    .style({
      margin: '6px',
    })
  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  expect(element.style.margin).toBe('6px')
  expect(element.style.gap).toBe('8px')
  expect(element.customProperties.get('--scale')).toBe('2')

  baseGap.value = '10px'
  expect(element.style.gap).toBe('8px')
  gap.value = '12px'
  expect(element.style.gap).toBe('12px')
  gap.value = null
  expect(element.style.gap).toBe('')

  widget.unmount()
  gap.value = '16px'
  expect(element.style.gap).toBe('')
})

test('binds a forwarded root in both directions and cleans up on conditional unmount', () => {
  const title = reactive('Initial')
  const visible = reactive(false)
  const root = new Box()
  class BoundWidget extends Widget {
    constructor() {
      super([], 'div')
      this.bind(
        title,
        (el, next) => {
          el.title = next
        },
        {
          event: 'input',
          read: (el) => el.title,
        },
      )
    }

    override render() {
      return root
    }
  }

  const widget = new BoundWidget()
  const host = new Box(when(visible, widget))
  host.mountTo(parent)
  expect(widget.element).toBeUndefined()
  visible.value = true
  const first = widget.element as unknown as TestElement
  const rootElement = root.element
  if (!rootElement) throw new Error('Expected mounted root')
  expect(widget.element).toBe(rootElement)
  expect(first.title).toBe('Initial')

  title.value = 'From state'
  expect(first.title).toBe('From state')
  first.title = 'From DOM'
  first.dispatchEvent(new Event('change'))
  expect(title.value).toBe('From state')
  first.dispatchEvent(new Event('input'))
  expect(title.value).toBe('From DOM')

  visible.value = false
  expect(widget.element).toBeUndefined()
  expect(root.element).toBeUndefined()
  title.value = 'While hidden'
  expect(first.title).toBe('From DOM')

  first.title = 'Detached edit'
  first.dispatchEvent(new Event('input'))
  expect(title.value).toBe('While hidden')

  visible.value = true
  expect(widget.element).toBe(first as unknown as HTMLElement)
  expect(first.title).toBe('While hidden')
  first.title = 'New DOM'
  first.dispatchEvent(new Event('input'))
  expect(title.value).toBe('New DOM')

  host.unmount()
  visible.value = false
  visible.value = true
  expect(widget.element).toBeUndefined()
})

test('uses static and getter bindings to write without reading events back', () => {
  const id = reactive('first')
  let reads = 0
  class DisplayWidget extends Widget {
    constructor() {
      super()
      this.bind('Static', (el, next) => {
        el.title = next
      })
      this.bind(
        () => id.value,
        (el, next) => {
          el.id = next
        },
        {
          event: 'change',
          read: (el) => {
            reads++
            return el.id
          },
        },
      )
    }
  }

  const widget = new DisplayWidget()
  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  expect(element.title).toBe('Static')
  expect(element.id).toBe('first')
  element.id = 'external'
  element.dispatchEvent(new Event('change'))
  expect(reads).toBe(0)
  expect(id.value).toBe('first')
  id.value = 'second'
  expect(element.id).toBe('second')
  widget.unmount()
  id.value = 'third'
  expect(element.id).toBe('second')
})

test('test dataset', () => {
  const state = reactive<string | number | boolean | null | undefined>(true)
  const widget = new Box().data('count', 0)

  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  expect(element.dataset.count).toBe('0')
  expect(element.dataset.count).toBeString()

  widget.data('count', 10)
  expect(element.dataset.count).toBe('10')
  expect(element.dataset.count).toBeString()

  widget.data('count', state)
  expect(element.dataset.count).toBe('true')
  expect(element.dataset.count).toBeString()
  state.value = false
  expect(element.dataset.count).toBe('false')
  expect(element.dataset.count).toBeString()

  state.value = 0
  expect(element.dataset.count).toBe('0')
  expect(element.dataset.count).toBeString()
  state.value++
  expect(element.dataset.count).toBe('1')
  expect(element.dataset.count).toBeString()
  state.value = undefined
  expect(element.dataset.count).toBeUndefined()

  state.value = 'hello'
  expect(element.dataset.count).toBe('hello')

  state.value = null
  expect(element.dataset.count).toBe('null')
  state.value = false
  expect(element.dataset.count).toBe('false')

  widget.unmount()
  expect(widget.element).toBeUndefined()
  expect(element.dataset.count).toBeUndefined()
})

test('uses HTML boolean presence and preserves ordinary attribute serialization', () => {
  const flag = reactive(false)
  const input = new Input('search')
    .attr('disabled', flag)
    .attr('required', flag)
    .attr('readonly', flag)
  const literal = [
    'aria-expanded',
    'aria-hidden',
    'draggable',
    'contenteditable',
    'data-active',
    'title',
  ]
  for (const name of literal) input.attr(name, flag)
  input.mountTo(parent)
  for (const next of [false, true, false]) {
    flag.value = next
    for (const name of ['disabled', 'required', 'readonly'])
      expect(element.getAttribute(name)).toBe(next ? '' : null)
    for (const name of literal) expect(element.getAttribute(name)).toBe(String(next))
  }
  input.attr('aria-expanded', null).attr('title', undefined)
  flag.value = true
  expect(element.getAttribute('aria-expanded')).toBeNull()
  expect(element.getAttribute('title')).toBeNull()
  input.unmount()
})

test('replacing a two-way binding releases its listener and watcher', () => {
  class Editor extends Widget {
    connect(source: Reactive<string>) {
      return this.bind(source, {
        key: 'title',
        write: (el, next) => {
          el.title = next
        },
        update: {
          event: 'input',
          read: (el) => el.title,
        },
      })
    }
  }
  const old = reactive('first')
  const current = reactive('second')
  const widget = new Editor().connect(old)
  widget.mountTo(parent)
  widget.connect(current)
  old.value = 'stale'
  expect(element.title).toBe('second')
  element.title = 'edited'
  element.dispatchEvent(new Event('input'))
  expect(old.value).toBe('stale')
  expect(current.value).toBe('edited')
  widget.unmount()
  element.title = 'detached'
  element.dispatchEvent(new Event('input'))
  expect(current.value).toBe('edited')
})

test('updates attributes and removes event handlers from current and future mounts', () => {
  const state = reactive<string | number | boolean | null | undefined>(true)
  let clicks = 0
  const click = () => clicks++
  const widget = new Box().attr('hidden', state).data('count', 0).on('click', click)
  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  expect(element.attributes.get('hidden')).toBe('true')
  expect(element.dataset.count).toBe('0')
  state.value = false
  expect(element.attributes.get('hidden')).toBe('false')
  state.value = 'until-found'
  expect(element.attributes.get('hidden')).toBe('until-found')
  state.value = null
  expect(element.attributes.has('hidden')).toBe(false)

  element.dispatchEvent(new Event('click'))
  widget.off('click', click)
  element.dispatchEvent(new Event('click'))
  widget.unmount()
  state.value = true
  expect(element.attributes.has('hidden')).toBe(false)
  widget.mountTo(parent)
  expect(element.attributes.get('hidden')).toBe('true')
  element.dispatchEvent(new Event('click'))
  expect(clicks).toBe(1)
  widget.unmount()
})

test('stops watchers created in render and event handlers when the widget unmounts', () => {
  const value = reactive(0)
  let renderValue = 0
  let clickValue = 0
  class WatchedBox extends Box {
    override render() {
      watch(value, (next) => {
        renderValue = next
      })
      return super.render()
    }
  }
  const widget = new WatchedBox().on('click', () => {
    watch(value, (next) => {
      clickValue = next
    })
  })
  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  element.dispatchEvent(new Event('click'))
  value.value = 1
  expect(renderValue).toBe(1)
  expect(clickValue).toBe(1)

  widget.unmount()
  value.value = 2
  expect(renderValue).toBe(1)
  expect(clickValue).toBe(1)
})

test('manually stopped widget watchers stay stopped after unmount and remount', () => {
  const count = reactive(0)
  const seen: number[] = []
  let stop: (() => void) | undefined
  class WatchedBox extends Box {
    override onMount() {
      stop = watch(() => {
        seen.push(count.value)
      })
    }
  }

  const widget = new WatchedBox()
  try {
    widget.mountTo(parent)
    count.value = 1
    stop?.()
    count.value = 2
    widget.unmount()
    widget.mountTo(parent)
    count.value = 3
    widget.unmount()
    count.value = 4
    expect(seen).toEqual([0, 1, 2, 3])
  } finally {
    widget.unmount()
  }
})

test('disposes an immediate watcher that unmounts its own widget during registration', () => {
  const count = reactive(0)
  let calls = 0

  class WatchedBox extends Box {
    override onMount() {
      watch(
        count,
        () => {
          calls++
          this.unmount()
        },
        {
          immediate: true,
        },
      )
    }
  }

  const widget = new WatchedBox()
  try {
    widget.mountTo(parent)
    expect(widget.element).toBeUndefined()
    expect(calls).toBe(1)
    count.value++
    expect(calls).toBe(1)
  } finally {
    widget.unmount()
  }
})

test('binds a derived input value in one direction without writing back', () => {
  const name = reactive('Ada')
  const label = reactive(() => name.value.toUpperCase())
  const input = new Input('name', label)
  input.mountTo(parent)
  const element = input.element as unknown as TestElement
  try {
    expect(element.value).toBe('ADA')
    element.value = 'external'
    element.dispatchEvent(new Event('input'))
    expect(label.value).toBe('ADA')
    expect(name.value).toBe('Ada')
    name.value = 'Grace'
    expect(element.value).toBe('GRACE')
  } finally {
    input.unmount()
  }
})

test('does not install a write-back listener for a read-only derived property binding', () => {
  const name = reactive('Ada')
  const label = reactive(() => name.value.toUpperCase())
  let events = 0
  class DerivedWidget extends Widget {
    constructor() {
      super()
      this.bind(
        label,
        (el, next) => {
          el.title = next
        },
        {
          event: 'input',
          read: (el) => {
            events++
            return el.title
          },
        },
      )
    }
  }
  const widget = new DerivedWidget()
  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  try {
    expect(element.title).toBe('ADA')
    element.title = 'external'
    element.dispatchEvent(new Event('input'))
    expect(events).toBe(0)
    expect(label.value).toBe('ADA')
    name.value = 'Grace'
    expect(element.title).toBe('GRACE')
  } finally {
    widget.unmount()
  }
})

test('skips redundant attribute and CSS writes while applying changed values', () => {
  const state = reactive({
    label: 'a',
    gap: '8px',
    accent: 'purple',
    visible: true,
  })
  const box = new Box().attr('title', state.label).attr('hidden', state.visible).style({
    gap: state.gap,
    '--accent': state.accent,
  })
  box.mountTo(parent)
  const element = box.element as unknown as TestElement
  let writes = 0
  let gap = element.style.gap
  Object.defineProperty(element.style, 'gap', {
    configurable: true,
    get: () => gap,
    set: (value: string) => {
      writes++
      gap = value
    },
  })
  const setProperty = element.style.setProperty
  element.style.setProperty = (name, value) => {
    writes++
    return setProperty(name, value)
  }
  const setAttribute = element.setAttribute.bind(element)
  const removeAttribute = element.removeAttribute.bind(element)
  element.setAttribute = (name, value) => {
    writes++
    setAttribute(name, value)
  }
  element.removeAttribute = (name) => {
    writes++
    removeAttribute(name)
  }
  try {
    state.value = {
      ...state.value,
    }
    expect(writes).toBe(0)
    state.value = {
      label: 'b',
      gap: '16px',
      accent: 'purple',
      visible: false,
    }
    expect(writes).toBe(3)
    expect(element.getAttribute('title')).toBe('b')
    expect(element.getAttribute('hidden')).toBe('false')
    expect(element.style.gap).toBe('16px')
    expect(element.style.getPropertyValue('--accent')).toBe('purple')
  } finally {
    box.unmount()
  }
})

test('does not allocate Map or Set for an unmodified empty widget', () => {
  // Preallocate the fake DOM element: its own collections are not widget allocations.
  const native = new TestElement('div')
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      createElement: () => native,
    },
  })
  const NativeMap = globalThis.Map
  const NativeSet = globalThis.Set
  let maps = 0
  let sets = 0
  globalThis.Map = new Proxy(NativeMap, {
    construct(target, args, newTarget) {
      maps++
      return Reflect.construct(target, args, newTarget)
    },
  })
  globalThis.Set = new Proxy(NativeSet, {
    construct(target, args, newTarget) {
      sets++
      return Reflect.construct(target, args, newTarget)
    },
  })
  try {
    const widget = new (class extends Widget {})()
    widget.mountTo(parent)
    widget.unmount()
  } finally {
    globalThis.Map = NativeMap
    globalThis.Set = NativeSet
  }
  expect(maps).toBe(0)
  expect(sets).toBe(0)
})

test('allocates modifier collections only when used and releases empty handlers', () => {
  const widget = new (class extends Widget {})()
  const state = widget as unknown as Record<string, unknown>
  const handler = () => {}
  for (const key of ['classes', 'styles', 'attributes', 'handlers', 'bindings', 'cleanups']) {
    expect(state[key]).toBeUndefined()
  }
  widget.attr('title', 'example')
  expect(state.bindings).toBeUndefined()
  widget.attr('aria-label', reactive('label'))
  expect(Array.isArray(state.bindings)).toBe(true)
  expect(state.attributes).toBeUndefined()
  expect(state.classes).toBeUndefined()
  expect(state.handlers).toBeUndefined()
  widget.on('click', handler)
  expect(Array.isArray(state.handlers)).toBe(true)
  widget.off('click', handler)
  expect(state.handlers).toBeUndefined()
  widget.mountTo(parent)
  widget.unmount()
  expect(state.cleanups).toBeUndefined()
})

test('prepares native roots before mount but does not activate reactive modifiers', () => {
  let reads = 0
  const widget = new Box()
    .attr('title', 'prepared')
    .attr('aria-label', () => {
      reads++
      return 'active'
    })
    .class('native')
  const prepared = element
  expect(prepared.attributes.get('title')).toBe('prepared')
  expect(prepared.classes.has('native')).toBe(true)
  expect(widget.element).toBeUndefined()
  expect(reads).toBe(0)
  widget.mountTo(parent)
  expect(widget.element).toBe(prepared as unknown as HTMLElement)
  expect(reads).toBe(1)
  widget.unmount()
  widget.mountTo(parent)
  expect(element).toBe(prepared)
  expect(element.attributes.get('title')).toBe('prepared')
  expect(element.classes.has('native')).toBe(true)
  expect(reads).toBe(2)
  widget.unmount()
})

test('constructor fixes the tag and applies literal resource attributes immediately', () => {
  const box = new Box(undefined, 'img')
    .class('ready')
    .attr('title', 'prepared')
    .attr('src', '/image.png')
  expect(element.localName).toBe('img')
  expect(element.attributes.get('title')).toBe('prepared')
  expect(element.classes.has('ready')).toBe(true)
  expect(element.attributes.get('src')).toBe('/image.png')
  expect('tag' in box).toBe(false)
  const native = element
  box.mountTo(parent)
  box.unmount()
  box.mountTo(parent)
  expect(box.element).toBe(native as unknown as HTMLElement)
  box.unmount()
})

test('static modifiers allocate no observer Map or Set, including composite classes', () => {
  const native = new TestElement('div')
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      createElement: () => native,
    },
  })
  const NativeMap = globalThis.Map
  const NativeSet = globalThis.Set
  let maps = 0
  let sets = 0
  globalThis.Map = new Proxy(NativeMap, {
    construct(target, args, newTarget) {
      maps++
      return Reflect.construct(target, args, newTarget)
    },
  })
  globalThis.Set = new Proxy(NativeSet, {
    construct(target, args, newTarget) {
      sets++
      return Reflect.construct(target, args, newTarget)
    },
  })
  try {
    class Wrapper extends Widget {
      override render() {
        return new Box().class('shared')
      }
    }
    const widget = new Wrapper()
      .class('one')
      .class('two')
      .class([
        'three',
        {
          four: true,
          hidden: false,
        },
      ])
      .class('shared')
      .style({
        gap: '4px',
      })
      .attr('title', 'test')
      .attr('inert', true)
    widget.mountTo(parent)
    expect(native.classes.has('four')).toBe(true)
    expect(native.classes.has('hidden')).toBe(false)
    expect(native.style.gap).toBe('4px')
    expect(native.getAttribute('title')).toBe('test')
    expect(native.getAttribute('inert')).toBe('')
    widget.unmount()
  } finally {
    globalThis.Map = NativeMap
    globalThis.Set = NativeSet
  }
  expect(maps).toBe(0)
  expect(sets).toBe(0)
})

test('static composite class survives a reactive root dropping the same class', () => {
  const active = reactive(true)
  class Wrapper extends Widget {
    override render() {
      return new Box().class(() => active.value && 'shared dynamic')
    }
  }
  const widget = new Wrapper().class('shared')
  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  active.value = false
  expect(element.classes.has('shared')).toBe(true)
  expect(element.classes.has('dynamic')).toBe(false)
  active.value = true
  expect(element.classes.has('dynamic')).toBe(true)
  widget.unmount()
})

test('observes nested reactive class proxies passed directly', () => {
  const classes = reactive({
    active: true,
  })
  const widget = new Box().class(classes.value)
  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  expect(element.classes.has('active')).toBe(true)
  classes.value.active = false
  expect(element.classes.has('active')).toBe(false)
  widget.unmount()
})

test('keeps the original native root without a registry for static modifiers', () => {
  const box = new Box()
    .class('ready')
    .style({
      gap: '8px',
    })
    .attr('title', 'test')
  const state = box as unknown as Record<string, unknown>
  const detached = element
  expect(state.node).toBe(detached as unknown as HTMLElement)
  expect(state.mounted).toBe(false)
  expect(state.prepared).toBeUndefined()
  expect(state.staticText).toBeUndefined()
  expect(state.classes).toBeUndefined()
  expect(state.styles).toBeUndefined()
  expect(state.attributes).toBeUndefined()
  expect(state.bindings).toBeUndefined()
  expect(box.element).toBeUndefined()
  box.mountTo(parent)
  expect(box.element).toBe(detached as unknown as HTMLElement)
  const mountedElement = box.element as unknown as TestElement
  expect(state.mounted).toBe(true)
  expect(() => box.mountTo(parent)).toThrow('Widget is already mounted')
  expect('tag' in box).toBe(false)
  box.unmount()
  expect(state.mounted).toBe(false)
  expect(state.node).toBe(detached as unknown as HTMLElement)
  box.mountTo(parent)
  expect(box.element).toBe(detached as unknown as HTMLElement)
  expect(mountedElement.classes.has('ready')).toBe(true)
  expect(mountedElement.style.gap).toBe('8px')
  expect(mountedElement.getAttribute('title')).toBe('test')
  box.unmount()
})

test('tracks class record accessors without evaluating them at registration', () => {
  const active = reactive(false)
  let reads = 0
  const widget = new Box().class({
    get active() {
      reads++
      return active.value
    },
  })
  expect(reads).toBe(0)
  widget.mountTo(parent)
  expect(reads).toBe(1)
  const element = widget.element as unknown as TestElement
  active.value = true
  expect(element.classes.has('active')).toBe(true)
  active.value = false
  expect(element.classes.has('active')).toBe(false)
  widget.unmount()
})

test('replacing a reactive property with a literal cancels the previous binding', () => {
  let reads = 0
  const gap = reactive('4px')
  const title = reactive('dynamic')
  const widget = new Box()
    .style({
      gap: () => {
        reads++
        return gap.value
      },
    })
    .attr('title', title)
    .style({
      gap: '8px',
    })
    .attr('title', 'fixed')
  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  expect(reads).toBe(0)
  expect(element.style.gap).toBe('8px')
  expect(element.getAttribute('title')).toBe('fixed')
  title.value = 'changed'
  expect(element.getAttribute('title')).toBe('fixed')
  widget.unmount()
  widget.mountTo(parent)
  expect(element.getAttribute('title')).toBe('fixed')
  expect(reads).toBe(0)
  widget.unmount()
})

test('keeps overlapping dynamic class bindings independent across remounts', () => {
  const first = reactive(true)
  const second = reactive(true)
  const widget = new Box()
    .class(() => first.value && 'shared')
    .class(() => second.value && 'shared')
  widget.mountTo(parent)
  const element = widget.element as unknown as TestElement
  first.value = false
  expect(element.classes.has('shared')).toBe(true)
  second.value = false
  expect(element.classes.has('shared')).toBe(false)
  widget.unmount()
  first.value = true
  second.value = true
  widget.mountTo(parent)
  expect(element.classes.has('shared')).toBe(true)
  first.value = false
  second.value = false
  expect(element.classes.has('shared')).toBe(false)
  widget.unmount()
})

test('fixed class calls require no retained binding and survive remount', () => {
  const box = new Box().class('one').class('two').class('three').class('four').class('five')
  const state = box as unknown as {
    bindings?: unknown[]
  }
  expect(state.bindings).toBeUndefined()
  expect(element.classes.size).toBe(5)
  box.mountTo(parent)
  const mounted = box.element as unknown as TestElement
  box.unmount()
  box.mountTo(parent)
  expect(mounted.classes.size).toBe(5)
  box.unmount()
})

test('native widgets constructed without a document apply deferred literals only once', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'document')
  if (!descriptor) throw new Error('Expected mock document')
  Reflect.deleteProperty(globalThis, 'document')
  let box: Box
  try {
    box = new Box().class('ready').attr('title', 'deferred').style({
      gap: '8px',
    })
  } finally {
    Object.defineProperty(globalThis, 'document', descriptor)
  }
  box.mountTo(parent)
  const native = box.element as unknown as TestElement
  const state = box as unknown as {
    bindings?: unknown[]
  }
  expect(state.bindings).toBeUndefined()
  expect(native.classes.has('ready')).toBe(true)
  expect(native.getAttribute('title')).toBe('deferred')
  expect(native.style.gap).toBe('8px')
  box.unmount()
  expect(box.element).toBeUndefined()
  box.mountTo(parent)
  expect(box.element).toBe(native as unknown as HTMLElement)
  box.unmount()
})

test('literal modifications write immediately without registering or replaying bindings', () => {
  const box = new Box().class('one').attr('title', 'first').style({
    gap: '4px',
  })
  const native = element
  expect(native.classes.has('one')).toBe(true)
  expect(native.getAttribute('title')).toBe('first')
  expect(native.style.gap).toBe('4px')
  let attributeWrites = 0
  const set = native.setAttribute.bind(native)
  native.setAttribute = (name, value) => {
    attributeWrites++
    set(name, value)
  }
  box.mountTo(parent)
  box.unmount()
  box.attr('title', 'second')
  expect(attributeWrites).toBe(1)
  box.mountTo(parent)
  expect(attributeWrites).toBe(1)
  expect(native.getAttribute('title')).toBe('second')
  box.unmount()
})

test('replacing a mounted reactive modifier stops the old watcher immediately', () => {
  const title = reactive('first')
  const box = new Box().attr('title', title)
  box.mountTo(parent)
  const element = box.element as unknown as TestElement
  box.attr('title', 'fixed')
  title.value = 'ignored'
  expect(element.getAttribute('title')).toBe('fixed')
  expect(
    (
      box as unknown as {
        bindings?: unknown[]
      }
    ).bindings,
  ).toBeUndefined()
  const next = reactive('new')
  box.attr('title', next)
  expect(element.getAttribute('title')).toBe('new')
  next.value = 'updated'
  expect(element.getAttribute('title')).toBe('updated')
  box.unmount()
  next.value = 'hidden'
  expect(element.getAttribute('title')).toBe('updated')
  box.mountTo(parent)
  expect(element.getAttribute('title')).toBe('hidden')
  box.unmount()
})

test('late event handlers remain unique and their watchers are disposed on unmount', () => {
  const count = reactive(0)
  let observed = 0
  const box = new Box()
  box.mountTo(parent)
  const element = box.element as unknown as TestElement
  const handler = () => {
    watch(count, () => observed++)
  }
  box.on('click', handler).on('click', handler)
  element.dispatchEvent(new Event('click'))
  count.value = 1
  expect(observed).toBe(1)
  box.off('click', handler)
  box.unmount()
  count.value = 2
  expect(observed).toBe(1)
})

test('applies composite literal bindings to each new root and stops replaced reactive bindings', () => {
  const title = reactive('first')
  class Wrapper extends Widget {
    override render() {
      return new Box().class('root')
    }
  }
  const widget = new Wrapper().class('fixed').attr('title', title)
  widget.mountTo(parent)
  const first = widget.element as unknown as TestElement
  expect(first.getAttribute('title')).toBe('first')
  widget.attr('title', 'fixed')
  title.value = 'ignored'
  expect(first.getAttribute('title')).toBe('fixed')
  widget.unmount()
  widget.mountTo(parent)
  const second = widget.element as unknown as TestElement
  expect(second).not.toBe(first)
  expect(second.getAttribute('title')).toBe('fixed')
  expect(second.classes.has('root')).toBe(true)
  expect(second.classes.has('fixed')).toBe(true)
  widget.unmount()
})

test('fixed classes accept HTML whitespace and preserve a single unusual token', () => {
  const widget = new Box()
    .class('one')
    .class(' two\tthree\nfour\rfive\fsix ')
    .class('a\u00a0b')
    .class('')
  expect(Array.from(element.classes)).toEqual([
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'a\u00a0b',
  ])
  widget.mountTo(parent)
  widget.unmount()
})

test('boolean attributes preserve explicit strings, replace sources and remount', () => {
  const active = reactive(true)
  const next = reactive(false)
  const input = new Input('name')
    .attr('DISABLED', true)
    .attr('required', () => active.value)
    .attr('readonly', 'false')
    .attr('hidden', 'until-found')
  input.mountTo(parent)
  expect(element.getAttribute('DISABLED')).toBe('')
  expect(element.getAttribute('required')).toBe('')
  expect(element.getAttribute('readonly')).toBe('false')
  expect(element.getAttribute('hidden')).toBe('until-found')
  input.attr('DISABLED', false).attr('required', next)
  active.value = false
  expect(element.getAttribute('DISABLED')).toBeNull()
  expect(element.getAttribute('required')).toBeNull()
  next.value = true
  expect(element.getAttribute('required')).toBe('')
  input.unmount()
  next.value = false
  expect(element.getAttribute('required')).toBe('')
  input.mountTo(parent)
  expect(element.getAttribute('required')).toBeNull()
  input.attr('required', null)
  next.value = true
  expect(element.getAttribute('required')).toBeNull()
  input.unmount()
})

type AttributeValue = string | number | boolean | null | undefined

// Keep the expected HTML names independent of the production lookup table.
for (const name of [
  'allowfullscreen',
  'async',
  'autofocus',
  'autoplay',
  'checked',
  'controls',
  'customelementregistry',
  'default',
  'defer',
  'disabled',
  'formnovalidate',
  'headingreset',
  'inert',
  'ismap',
  'itemscope',
  'loop',
  'multiple',
  'muted',
  'nomodule',
  'novalidate',
  'open',
  'playsinline',
  'readonly',
  'required',
  'reversed',
  'selected',
  'shadowrootclonable',
  'shadowrootcustomelementregistry',
  'shadowrootdelegatesfocus',
  'shadowrootserializable',
]) {
  test(`reactive HTML boolean attribute: ${name}`, () => {
    const source = reactive<AttributeValue>(false)
    const widget = new Box().attr(name, source)
    widget.mountTo(parent)
    try {
      expect(element.getAttribute(name)).toBeNull()
      source.value = true
      expect(element.getAttribute(name)).toBe('')
      source.value = false
      expect(element.getAttribute(name)).toBeNull()
      source.value = 'false'
      expect(element.getAttribute(name)).toBe('false')
      source.value = 0
      expect(element.getAttribute(name)).toBe('0')
      source.value = null
      expect(element.getAttribute(name)).toBeNull()
      source.value = ''
      expect(element.getAttribute(name)).toBe('')
      source.value = undefined
      expect(element.getAttribute(name)).toBeNull()

      const replacement = reactive(true)
      widget.attr(name.toUpperCase(), replacement)
      expect(element.getAttribute(name)).toBe('')
      source.value = false
      expect(element.getAttribute(name)).toBe('')
      replacement.value = false
      expect(element.getAttribute(name)).toBeNull()
      widget.unmount()
      replacement.value = true
      expect(element.getAttribute(name)).toBeNull()
      widget.mountTo(parent)
      expect(element.getAttribute(name)).toBe('')
      widget.attr(name, undefined)
      replacement.value = false
      replacement.value = true
      expect(element.getAttribute(name)).toBeNull()
    } finally {
      widget.unmount()
    }
  })
}

for (const name of [
  'title',
  'href',
  'src',
  'type',
  'value',
  'tabindex',
  'min',
  'max',
  'aria-disabled',
  'aria-checked',
  'aria-expanded',
  'data-active',
  'draggable',
  'contenteditable',
  'spellcheck',
  'translate',
  'hidden',
  'popover',
  'custom-attribute',
]) {
  test(`reactive serialized attribute: ${name}`, () => {
    const source = reactive<AttributeValue>(false)
    const widget = new Box().attr(name, source)
    widget.mountTo(parent)
    try {
      expect(element.getAttribute(name)).toBe('false')
      source.value = true
      expect(element.getAttribute(name)).toBe('true')
      source.value = 0
      expect(element.getAttribute(name)).toBe('0')
      source.value = -12.5
      expect(element.getAttribute(name)).toBe('-12.5')
      source.value = 'mixed'
      expect(element.getAttribute(name)).toBe('mixed')
      source.value = ''
      expect(element.getAttribute(name)).toBe('')
      source.value = null
      expect(element.getAttribute(name)).toBeNull()
      source.value = 'present'
      source.value = undefined
      expect(element.getAttribute(name)).toBeNull()
      widget.unmount()
      source.value = 'detached'
      expect(element.getAttribute(name)).toBeNull()
      widget.mountTo(parent)
      expect(element.getAttribute(name)).toBe('detached')
      widget.attr(name, 'literal')
      source.value = 'ignored'
      expect(element.getAttribute(name)).toBe('literal')
    } finally {
      widget.unmount()
    }
  })
}

test('attr accepts typed reactive references directly without unwrapping', () => {
  const disabled: Reactive<boolean> = reactive(false)
  const title: Reactive<string> = reactive('first')
  const max: Reactive<number> = reactive(10)
  const label: Reactive<string | null | undefined> = reactive<string | null | undefined>('name')
  const input = new Input('name')
    .attr('disabled', disabled)
    .attr('title', title)
    .attr('max', max)
    .attr('aria-label', label)
  input.mountTo(parent)
  try {
    expect(element.getAttribute('disabled')).toBeNull()
    expect(element.getAttribute('title')).toBe('first')
    expect(element.getAttribute('max')).toBe('10')
    expect(element.getAttribute('aria-label')).toBe('name')
    disabled.value = true
    title.value = 'second'
    max.value = 0
    label.value = null
    expect(element.getAttribute('disabled')).toBe('')
    expect(element.getAttribute('title')).toBe('second')
    expect(element.getAttribute('max')).toBe('0')
    expect(element.getAttribute('aria-label')).toBeNull()
    disabled.value = false
    label.value = 'restored'
    expect(element.getAttribute('disabled')).toBeNull()
    expect(element.getAttribute('aria-label')).toBe('restored')
    label.value = undefined
    expect(element.getAttribute('aria-label')).toBeNull()
  } finally {
    input.unmount()
  }
})

test('attributes follow nested refs, derived refs and getters across forwarded roots', () => {
  const state = reactive({
    disabled: false,
    label: 'first',
  })
  const usePrimary = reactive(true)
  const alternate = reactive('alternate')
  const label = reactive(() => state.value.label.toUpperCase())

  class Wrapper extends Widget {
    override render() {
      return new Box()
    }
  }
  const widget = new Wrapper()
    .attr('disabled', state.disabled)
    .attr('aria-label', label)
    .attr('title', () => (usePrimary.value ? state.value.label : alternate.value))
  widget.mountTo(parent)
  const first = widget.element as unknown as TestElement
  expect(first.getAttribute('disabled')).toBeNull()
  expect(first.getAttribute('aria-label')).toBe('FIRST')
  expect(first.getAttribute('title')).toBe('first')
  state.value = {
    disabled: true,
    label: 'second',
  }
  expect(first.getAttribute('disabled')).toBe('')
  expect(first.getAttribute('aria-label')).toBe('SECOND')
  expect(first.getAttribute('title')).toBe('second')
  usePrimary.value = false
  state.label.value = 'third'
  expect(first.getAttribute('title')).toBe('alternate')
  expect(first.getAttribute('aria-label')).toBe('THIRD')
  alternate.value = 'updated'
  expect(first.getAttribute('title')).toBe('updated')
  widget.unmount()
  state.disabled.value = false
  alternate.value = 'remounted'
  expect(first.getAttribute('disabled')).toBe('')
  expect(first.getAttribute('title')).toBe('updated')
  widget.mountTo(parent)
  const second = widget.element as unknown as TestElement
  expect(second).not.toBe(first)
  expect(second.getAttribute('disabled')).toBeNull()
  expect(second.getAttribute('aria-label')).toBe('THIRD')
  expect(second.getAttribute('title')).toBe('remounted')
  widget.unmount()
})

test('generates distinct IDs without randomUUID and preserves explicit IDs', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'crypto')
  Object.defineProperty(globalThis, 'crypto', { configurable: true, value: {} })
  try {
    const first = new Box().id()
    const second = new Box().id()
    const explicit = new Box().id('explicit')
    first.mountTo(parent)
    second.mountTo(parent)
    explicit.mountTo(parent)
    const id = first.element?.getAttribute('id')
    expect(id).toBeTruthy()
    expect(second.element?.getAttribute('id')).not.toBe(id)
    expect(explicit.element?.getAttribute('id')).toBe('explicit')
    first.unmount()
    first.mountTo(parent)
    expect(first.element?.getAttribute('id')).toBe(id)
    first.unmount()
    second.unmount()
    explicit.unmount()
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'crypto', descriptor)
    else Reflect.deleteProperty(globalThis, 'crypto')
  }
})

test('replacing one binding keeps sibling subscriptions independent across remounts', () => {
  const label = reactive('first')
  let reads = 0
  const widget = new Box().attr('title', label).attr('aria-label', () => {
    reads++
    return label.value
  })
  expect(reads).toBe(0)
  widget.mountTo(parent)
  const root = widget.element
  widget.attr('title', 'fixed')
  label.value = 'second'
  expect(root?.getAttribute('title')).toBe('fixed')
  expect(root?.getAttribute('aria-label')).toBe('second')
  expect(reads).toBe(2)
  widget.unmount()
  label.value = 'third'
  expect(reads).toBe(2)
  widget.mountTo(parent)
  try {
    expect(widget.element).toBe(root)
    expect(root?.getAttribute('title')).toBe('fixed')
    expect(root?.getAttribute('aria-label')).toBe('third')
    expect(reads).toBe(3)
    label.value = 'fourth'
    expect(reads).toBe(4)
  } finally {
    widget.unmount()
  }
})
