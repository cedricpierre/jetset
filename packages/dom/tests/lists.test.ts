import { afterEach, beforeEach, expect, test } from 'bun:test'
import { Box, List, ListItem, reactive, Text } from '../../index.js'

class TestNode {
  private parent: TestNode | undefined
  private children: TestNode[] = []

  constructor(public data = '') {}

  get nextSibling(): TestNode | undefined {
    const siblings = this.parent?.children
    return siblings?.[siblings.indexOf(this) + 1]
  }

  get textContent(): string {
    return this.data + this.children.map((child) => child.textContent).join('')
  }

  insertBefore(child: TestNode, before: TestNode | null): void {
    child.remove()
    const index = before ? this.children.indexOf(before) : this.children.length
    if (index < 0) throw new Error('Missing insertion point')
    this.children.splice(index, 0, child)
    child.parent = this
  }

  remove(): void {
    if (!this.parent) return
    const siblings = this.parent.children
    siblings.splice(siblings.indexOf(this), 1)
    this.parent = undefined
  }
}

const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'document')
let parent: Node

beforeEach(() => {
  parent = new TestNode() as unknown as Node
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      createElement: () => new TestNode(),
      createComment: () => new TestNode(),
      createTextNode: (text: string) => new TestNode(text),
    },
  })
})

afterEach(() => {
  if (descriptor) Object.defineProperty(globalThis, 'document', descriptor)
  else Reflect.deleteProperty(globalThis, 'document')
})

test('reorders existing rows and keeps their reactive text mounted', () => {
  const name = reactive('Ada')
  const text = new Text(name)
  const first = new ListItem(text)
  const second = new ListItem('Bob')
  const rows = reactive<ListItem[]>([])
  const list = new List(rows)
  list.mountTo(parent)
  rows.value.push(first, second)
  expect(parent.textContent).toBe('AdaBob')
  const row = first.element
  const label = text.element
  if (!row || !label) throw new Error('Expected mounted row and label')
  rows.value.reverse()
  expect(parent.textContent).toBe('BobAda')
  expect(first.element).toBe(row)
  expect(text.element).toBe(label)
  name.value = 'Ann'
  expect(parent.textContent).toBe('BobAnn')
  rows.value = [
    first,
    new ListItem('Cam'),
  ]
  expect(parent.textContent).toBe('AnnCam')
  expect(first.element).toBe(row)
  expect(second.element).toBeUndefined()
  rows.value = []
  expect(first.element).toBeUndefined()
  expect(parent.textContent).toBe('')
  list.unmount()
  rows.value.push(first)
  expect(first.element).toBeUndefined()
})

test('renders fresh widgets for immutable replacements with the same data id', () => {
  const users = reactive([
    {
      id: 1,
      name: 'Ada',
    },
  ])
  const list = new List(() => users.value.map(({ name }) => new ListItem(new Text(name))))
  list.mountTo(parent)
  expect(parent.textContent).toBe('Ada')
  users.value = [
    {
      id: 1,
      name: 'Ann',
    },
  ]
  expect(parent.textContent).toBe('Ann')
  list.unmount()
})

test('moves conditional anchors and preserves widgets alongside mixed content', () => {
  const show = reactive(false)
  const label = reactive('-')
  const a = new Text('A').when(show)
  const b = new Text('B')
  const rows = reactive([
    a,
    b,
  ])
  const box = new Box(() => [
    rows.value,
    label,
    '!',
  ])
  box.mountTo(parent)
  const node = b.element
  if (!node) throw new Error('Expected mounted widget')
  rows.value.reverse()
  show.value = true
  expect(parent.textContent).toBe('BA-!')
  rows.value.reverse()
  label.value = '+'
  expect(parent.textContent).toBe('AB+!')
  expect(b.element).toBe(node)
  show.value = false
  expect(parent.textContent).toBe('B+!')
  box.unmount()
  expect(parent.textContent).toBe('')
})

test('rejects duplicate instances before changing the mounted list', () => {
  const a = new ListItem('A')
  const rows = reactive([
    a,
  ])
  const list = new List(rows)
  list.mountTo(parent)
  const node = a.element
  if (!node) throw new Error('Expected mounted widget')
  expect(() => rows.value.push(a)).toThrow(/duplicate widget/i)
  expect(a.element).toBe(node)
  rows.value.pop()
  expect(parent.textContent).toBe('A')
  list.unmount()
})

test('validates static rows before mounting any of them', () => {
  const row = new ListItem('A')
  const list = new List([
    row,
    row,
  ])
  expect(() => list.mountTo(parent)).toThrow(/duplicate widget/i)
  expect(row.element).toBeUndefined()
  list.unmount()
})

test('binds native map rows to Text without recreating widgets on a field write', () => {
  const users = reactive([
    {
      name: 'Ada',
    },
    {
      name: 'Bob',
    },
  ])
  let renders = 0
  const box = new Box(() => {
    renders++
    return users.map((u) => new Text(u.name))
  })
  box.mountTo(parent)
  expect(parent.textContent).toBe('AdaBob')
  const bob = users[1]
  if (!bob) throw new Error('Missing user')
  bob.name = 'Robert'
  expect(parent.textContent).toBe('AdaRobert')
  expect(renders).toBe(1)
  users.push({
    name: 'Cam',
  })
  expect(parent.textContent).toBe('AdaRobertCam')
  users.reverse()
  expect(parent.textContent).toBe('CamRobertAda')
  users[1] = {
    name: 'Dan',
  }
  bob.name = 'Ignored'
  expect(parent.textContent).toBe('CamDanAda')
  expect(renders).toBe(4)
  box.unmount()
})
