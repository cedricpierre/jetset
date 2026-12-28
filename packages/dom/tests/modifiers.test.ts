import { afterEach, beforeEach, expect, test } from 'bun:test'
import { Box, reactive, Widget } from '../../index.js'

class TestElement {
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
    setProperty: (name: string, value: string) => this.customProperties.set(name, value),
    removeProperty: (name: string) => this.customProperties.delete(name),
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

test('applies explicit CSS units, unitless values and reactive removal', () => {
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
