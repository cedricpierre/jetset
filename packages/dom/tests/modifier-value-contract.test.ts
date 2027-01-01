import { afterEach, beforeEach, expect, test } from 'bun:test'

import { Box, reactive } from '../../index.js'

class ElementStub {
  readonly attributes = new Map<string, string>()
  readonly dataset = {} as Record<string, string>
  readonly style = {
    color: '',
    opacity: '',
    gap: '',
    properties: new Map<string, string>(),
    getPropertyValue: (key: string) => this.style.properties.get(key) ?? '',
    setProperty: (key: string, value: string) => {
      this.style.properties.set(key, value)
    },
    removeProperty: (key: string) => {
      this.style.properties.delete(key)
    },
  }
  constructor(readonly localName: string) {}
  setAttribute(name: string, value: string) {
    this.attributes.set(name.toLowerCase(), value)
  }
  getAttribute(name: string) {
    return this.attributes.get(name.toLowerCase()) ?? null
  }
  removeAttribute(name: string) {
    this.attributes.delete(name.toLowerCase())
  }
  toggleAttribute(name: string, on: boolean) {
    if (on) this.setAttribute(name, '')
    else this.removeAttribute(name)
    return on
  }
  insertBefore() {}
  remove() {}
}

const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')
let element: ElementStub
const parent = new ElementStub('main') as unknown as Node

beforeEach(() => {
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      createElement: (tag: string) => (element = new ElementStub(tag)),
    },
  })
})

afterEach(() => {
  if (originalDocument) Object.defineProperty(globalThis, 'document', originalDocument)
  else Reflect.deleteProperty(globalThis, 'document')
})

test('literal values are applied directly and create no retained bindings', () => {
  const box = new Box()
    .attr('title', 'hello')
    .attr('tabindex', 0)
    .attr('disabled', false)
    .data('count', 0)
    .data('active', true)
    .style({
      color: 'red',
      opacity: 0.5,
      gap: '8px',
      '--level': 2,
    })
  const internals = box as unknown as {
    bindings?: unknown[]
  }
  expect(internals.bindings).toBeUndefined()
  expect(element.getAttribute('title')).toBe('hello')
  expect(element.getAttribute('tabindex')).toBe('0')
  expect(element.getAttribute('disabled')).toBeNull()
  expect(element.dataset).toEqual({
    count: '0',
    active: 'true',
  })
  expect(element.style.color).toBe('red')
  expect(element.style.opacity).toBe('0.5')
  expect(element.style.gap).toBe('8px')
  expect(element.style.getPropertyValue('--level')).toBe('2')
  box.mountTo(parent)
  box.unmount()
})

test('direct reactive references update each modifier without being replaced', () => {
  const title = reactive('first')
  const count = reactive(1)
  const opacity = reactive(0.25)
  const box = new Box().attr('title', title).data('count', count).style({
    opacity,
  })
  expect(box.attr('aria-label', title)).toBe(box)
  box.mountTo(parent)
  try {
    expect(element.getAttribute('title')).toBe('first')
    expect(element.dataset.count).toBe('1')
    expect(element.style.opacity).toBe('0.25')
    title.value = 'second'
    count.value = 2
    opacity.value = 0.75
    expect(element.getAttribute('title')).toBe('second')
    expect(element.getAttribute('aria-label')).toBe('second')
    expect(element.dataset.count).toBe('2')
    expect(element.style.opacity).toBe('0.75')
  } finally {
    box.unmount()
  }
})

test('getters track changes and readonly derived references work in every modifier', () => {
  const count = reactive(1)
  const doubled = reactive(() => count.value * 2)
  let calls = 0
  const box = new Box()
    .attr('title', () => {
      calls++
      return String(count.value)
    })
    .data('count', doubled)
    .style({
      '--count': doubled,
      opacity: () => (count.value > 1 ? 1 : 0.5),
    })
  expect(calls).toBe(0)
  box.mountTo(parent)
  try {
    expect(element.getAttribute('title')).toBe('1')
    expect(element.dataset.count).toBe('2')
    expect(element.style.getPropertyValue('--count')).toBe('2')
    expect(element.style.opacity).toBe('0.5')
    count.value = 3
    expect(element.getAttribute('title')).toBe('3')
    expect(element.dataset.count).toBe('6')
    expect(element.style.getPropertyValue('--count')).toBe('6')
    expect(element.style.opacity).toBe('1')
    expect(calls).toBe(2)
  } finally {
    box.unmount()
  }
})

test('later literal values replace reactive attr, data and style bindings', () => {
  const title = reactive('old')
  const count = reactive(1)
  const opacity = reactive(0.25)
  const box = new Box().attr('title', title).data('count', count).style({
    opacity,
  })
  box.mountTo(parent)
  try {
    box.attr('title', 'fixed').data('count', 10).style({
      opacity: 0.5,
    })
    title.value = 'stale'
    count.value = 99
    opacity.value = 1
    expect(element.getAttribute('title')).toBe('fixed')
    expect(element.dataset.count).toBe('10')
    expect(element.style.opacity).toBe('0.5')
  } finally {
    box.unmount()
  }
})

test('modifiers stop on unmount and reconnect to current values on remount', () => {
  const title = reactive('first')
  const count = reactive(1)
  const gap = reactive('4px')
  const box = new Box().attr('title', title).data('count', count).style({
    gap,
  })
  box.mountTo(parent)
  const node = element
  box.unmount()
  title.value = 'second'
  count.value = 2
  gap.value = '8px'
  expect(node.getAttribute('title')).toBe('first')
  expect(node.dataset.count).toBeUndefined()
  expect(node.style.gap).toBe('4px')
  box.mountTo(parent)
  try {
    expect(element).toBe(node)
    expect(node.getAttribute('title')).toBe('second')
    expect(node.dataset.count).toBe('2')
    expect(node.style.gap).toBe('8px')
  } finally {
    box.unmount()
  }
})

test('null and undefined remove attributes and styles; dataset follows its own serialization', () => {
  const value = reactive<string | number | boolean | null | undefined>('ready')
  const box = new Box().attr('title', value).data('state', value)
  box.mountTo(parent)
  try {
    value.value = null
    expect(element.getAttribute('title')).toBeNull()
    expect(element.dataset.state).toBe('null')
    value.value = undefined
    expect(element.getAttribute('title')).toBeNull()
    expect(element.dataset.state).toBeUndefined()
  } finally {
    box.unmount()
  }
  const gap = reactive<string | null>('8px')
  const styleBox = new Box().style({
    gap,
  })
  styleBox.mountTo(parent)
  try {
    gap.value = null
    expect(element.style.gap).toBe('')
  } finally {
    styleBox.unmount()
  }
})
