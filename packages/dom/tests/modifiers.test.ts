import { afterEach, beforeEach, expect, test } from 'bun:test'
import { Box, reactive, Widget } from '../../index.js'

class TestElement {
  readonly classes = new Set<string>()
  readonly styles = new Map<string, string>()
  readonly classList = {
    add: (name: string) => this.classes.add(name),
    remove: (name: string) => this.classes.delete(name),
    contains: (name: string) => this.classes.has(name),
  }
  readonly style = {
    setProperty: (name: string, value: string) => this.styles.set(name, value),
    removeProperty: (name: string) => this.styles.delete(name),
  }

  constructor(readonly localName: string) {}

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

test('reacts to nested class inputs and keeps classes shared with the forwarded root', () => {
  const active = reactive(true)
  const extra = reactive([
    'extra',
  ])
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
  expect(
    [
      ...element.classes,
    ].sort(),
  ).toEqual([
    'base',
    'extra',
    'root',
    'selected',
    'shared',
  ])

  extra.value.push('added')
  expect(element.classes.has('added')).toBe(true)
  active.value = false
  extra.value = []
  expect(
    [
      ...element.classes,
    ].sort(),
  ).toEqual([
    'base',
    'root',
    'shared',
  ])

  widget.unmount()
  active.value = true
  expect(element.classes.has('selected')).toBe(false)
  widget.mountTo(parent)
  expect(element.classes.has('selected')).toBe(true)
  widget.unmount()
})

test('normalizes style aliases, units and reactive removal', () => {
  const width = reactive<number | null>(8)
  const widget = new Box().style({
    borderWidth: width,
    'line-height': 1.5,
    webkitLineClamp: 2,
    cssFloat: 'left',
    '--scale': 2,
    margin: 0,
  })
  widget.mountTo(parent)
  expect(Object.fromEntries(element.styles)).toEqual({
    'border-width': '8px',
    'line-height': '1.5',
    '-webkit-line-clamp': '2',
    float: 'left',
    '--scale': '2',
    margin: '0',
  })
  width.value = null
  expect(element.styles.has('border-width')).toBe(false)
  widget.unmount()
})
