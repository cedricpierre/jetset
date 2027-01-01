import { afterEach, beforeEach, expect, test } from 'bun:test'

import {
  Application,
  Box,
  type Content,
  reactive,
  Router,
  RouterView,
  Text,
  watch,
  when,
  Widget,
} from '../../index.js'

let operations = {
  moves: 0,
  siblings: 0,
  textWrites: 0,
  comments: 0,
}

class TestNode {
  private parent: TestNode | undefined
  private children: TestNode[] = []

  constructor(private text = '') {}
  get data(): string {
    return this.text
  }
  set data(value: string) {
    operations.textWrites++
    this.text = value
  }

  get parentNode(): TestNode | null {
    return this.parent ?? null
  }

  get ownerDocument(): Document {
    return document
  }

  get firstChild(): TestNode | null {
    return this.children[0] ?? null
  }
  get childNodes(): readonly TestNode[] {
    return this.children
  }

  get nextSibling(): TestNode | null {
    operations.siblings++
    const siblings = this.parent?.children
    return siblings?.[siblings.indexOf(this) + 1] ?? null
  }

  get textContent(): string {
    return this.data + this.children.map((child) => child.textContent).join('')
  }

  insertBefore(child: TestNode, before: TestNode | null): void {
    if (child.parentNode) operations.moves++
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
  operations = {
    moves: 0,
    siblings: 0,
    textWrites: 0,
    comments: 0,
  }
  parent = new TestNode() as unknown as Node
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      createElement: () => new TestNode(),
      createComment: () => {
        operations.comments++
        return new TestNode()
      },
      createTextNode: (text: string) => new TestNode(text),
    },
  })
})

afterEach(() => {
  if (descriptor) Object.defineProperty(globalThis, 'document', descriptor)
  else Reflect.deleteProperty(globalThis, 'document')
})

test('switches nested route views without remounting their parent layout', () => {
  const browser = Object.assign(new EventTarget(), {
    location: {
      href: 'https://example.test/projects',
    } as Location,
    history: {
      pushState(_state: unknown, _unused: string, href: string) {
        browser.location.href = href
      },
    } as History,
  })
  Object.defineProperty(document, 'defaultView', {
    value: browser,
  })
  const project = new Text((): string => `Project ${router.current.value.params.id}`)
  const layout = new Box([new Text('Layout: '), new RouterView()])
  class Settings extends Widget {
    override render() {
      return 'Settings'
    }
  }
  const router = new Router(
    [
      {
        path: '/projects',
        name: 'projects',
        component: layout,
        children: [
          {
            path: ':id',
            name: 'project',
            component: project,
          },
          {
            path: 'settings',
            children: [
              {
                path: '',
                component: Settings,
              },
            ],
          },
        ],
      },
    ],
    browser,
  )
  const app = new Application(new RouterView())
  try {
    app.mountTo(parent)
    const layoutElement = layout.element
    expect(parent.textContent).toBe('Layout: ')

    router.navigate('/projects/atlas')
    const projectElement = project.element
    if (!layoutElement || !projectElement) throw new Error('Expected mounted layout and project')
    expect(parent.textContent).toBe('Layout: Project atlas')
    router.navigate('/projects/beacon')
    expect(parent.textContent).toBe('Layout: Project beacon')
    expect(project.element).toBe(projectElement)

    router.navigate('/projects/settings')
    expect(parent.textContent).toBe('Layout: Settings')
    expect(project.element).toBeUndefined()
    expect(layout.element).toBe(layoutElement)

    router.navigate('/missing')
    expect(parent.textContent).toBe('')
    expect(layout.element).toBeUndefined()
  } finally {
    app.unmount()
    router.dispose()
  }
})

test('reorders existing rows and keeps their reactive text mounted', () => {
  const name = reactive('Ada')
  const text = new Text(name)
  const first = new Box(text)
  const second = new Box('Bob')
  const rows = reactive<Box[]>([])
  const list = new Box(rows.map((row) => row))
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
  rows.value = [first, new Box('Cam')]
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
  const labels: Text[] = []
  const list = new Box(
    users.map(({ name }) => {
      const label = new Text(name)
      labels.push(label)
      return new Box(label)
    }),
  )
  list.mountTo(parent)
  expect(parent.textContent).toBe('Ada')
  users.value = [
    {
      id: 1,
      name: 'Ann',
    },
  ]
  expect(parent.textContent).toBe('Ann')
  expect(labels.length).toBe(2)
  expect(labels[0]?.element).toBeUndefined()
  list.unmount()
})

test('moves conditional anchors and preserves widgets alongside mixed content', () => {
  const show = reactive(false)
  const label = reactive('-')
  const a = when(show, () => new Text('A'))
  const b = new Text('B')
  const rows = reactive(['A', 'B'])
  const box = new Box([rows.map((row) => (row === 'A' ? a : b)), label, '!'])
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

test('validates static rows before mounting any of them', () => {
  const row = new Box('A')
  const list = new Box([row, [row]])
  expect(() => list.mountTo(parent)).toThrow(/duplicate widget/i)
  expect(row.element).toBeUndefined()
  list.unmount()
})

test('binds mapped rows to Text without recreating widgets on field writes or reorder', () => {
  const users = reactive([
    {
      name: 'Ada',
    },
    {
      name: 'Bob',
    },
  ])
  let renders = 0
  const box = new Box(
    users.map((u) => {
      renders++
      return new Text(u.name)
    }),
  )
  box.mountTo(parent)
  expect(parent.textContent).toBe('AdaBob')
  const bob = users.value[1]
  if (!bob) throw new Error('Missing user')
  bob.name = 'Robert'
  expect(parent.textContent).toBe('AdaRobert')
  expect(renders).toBe(2)
  users.value.push({
    name: 'Cam',
  })
  expect(parent.textContent).toBe('AdaRobertCam')
  users.value.reverse()
  expect(parent.textContent).toBe('CamRobertAda')
  users.value[1] = {
    name: 'Dan',
  }
  bob.name = 'Ignored'
  expect(parent.textContent).toBe('CamDanAda')
  expect(renders).toBe(4)
  box.unmount()
})

test('creates only new rows and preserves Text instances during direct array changes', () => {
  const users = reactive([
    {
      name: 'Ada',
    },
    {
      name: 'Bob',
    },
  ])
  const labels: Text[] = []
  const box = new Box(
    users.map((u) => {
      const label = new Text(u.name)
      labels.push(label)
      return label
    }),
  )
  box.mountTo(parent)
  const bob = users.value[1]
  const label = labels[1]
  const node = label?.element
  if (!bob || !label || !node) throw new Error('Missing mounted user')
  bob.name = 'Robert'
  users.value.reverse()
  expect(parent.textContent).toBe('RobertAda')
  expect(labels.length).toBe(2)
  expect(label.element).toBe(node)
  users.value.push({
    name: 'Cam',
  })
  expect(labels.length).toBe(3)
  users.value[1] = {
    name: 'Dan',
  }
  expect(labels.length).toBe(4)
  expect(parent.textContent).toBe('RobertDanCam')
  expect(labels[0]?.element).toBeUndefined()
  box.unmount()
  expect(label.element).toBeUndefined()
  users.value.push({
    name: 'Eve',
  })
  expect(labels.length).toBe(4)
  expect(parent.textContent).toBe('')
})

test('moves complete multi-node rows including nested mappings and dynamic fragments', () => {
  const letters = reactive(['A', 'B'])
  const numbers = reactive([1, 2])
  const suffix = reactive('!')
  const box = new Box(
    letters.map((letter) => [
      new Text(letter),
      numbers.map((number) => new Text(number)),
      () => suffix.value,
    ]),
  )
  box.mountTo(parent)
  expect(parent.textContent).toBe('A12!B12!')
  letters.value.reverse()
  numbers.value.reverse()
  suffix.value = '?'
  expect(parent.textContent).toBe('B21?A21?')
  letters.value.pop()
  expect(parent.textContent).toBe('B21?')
  box.unmount()
  expect(parent.textContent).toBe('')
})

test('creates independent content for duplicate data references', () => {
  const user = {
    name: 'A',
  }
  const users = reactive([user, user])
  const box = new Box(users.map((u) => new Text(u.name)))
  box.mountTo(parent)
  expect(parent.textContent).toBe('AA')
  users.value.pop()
  expect(parent.textContent).toBe('A')
  box.unmount()
})

test('calls lifecycle hooks only for inserted and removed rows and supports remount', () => {
  const values = reactive(['A', 'B'])
  let mounts = 0
  let unmounts = 0
  class Label extends Text {
    override onMount() {
      mounts++
    }
    override onUnmount() {
      unmounts++
    }
  }
  const box = new Box(values.map((value) => new Label(value)))
  box.mountTo(parent)
  values.value.reverse()
  expect(mounts).toBe(2)
  expect(unmounts).toBe(0)
  values.value.pop()
  expect(unmounts).toBe(1)
  box.unmount()
  expect(unmounts).toBe(2)
  box.mountTo(parent)
  expect(parent.textContent).toBe('B')
  expect(mounts).toBe(3)
  box.unmount()
  expect(unmounts).toBe(3)
})

test('stops onMount watchers for the unmounted widget and recreates them on remount', () => {
  const value = reactive(0)
  const visible = reactive(true)
  const observed: string[] = []
  const stop = watch(value, (next) => observed.push(`outside:${next}`))

  class Label extends Text {
    constructor(private readonly label: string) {
      super(label)
    }

    override onMount() {
      watch(value, (next) => observed.push(`${this.label}:${next}`))
    }
  }

  const first = new Box(when(visible, () => new Label('first')))
  const second = new Label('second')
  first.mountTo(parent)
  second.mountTo(parent)

  visible.value = false
  value.value = 1
  expect(observed).toEqual(['outside:1', 'second:1'])

  visible.value = true
  second.unmount()
  value.value = 2
  expect(observed.slice(2)).toEqual(['outside:2', 'first:2'])

  first.unmount()
  value.value = 3
  expect(observed.slice(4)).toEqual(['outside:3'])
  stop()
})

test('removes row and mapping anchors when an initial row fails to mount', () => {
  class BrokenRow extends Widget {
    override render(): never {
      throw new Error('row failed')
    }
  }

  const first = new Text('A')
  const second = new BrokenRow()
  const rows = reactive<Widget[]>([first, second])
  const box = new Box(rows.map((row) => row))

  expect(() => box.mountTo(parent)).toThrow('row failed')
  expect(box.element).toBeUndefined()
  expect(parent.childNodes.length).toBe(0)
  expect(first.element).toBeUndefined()
  rows.value.pop()
  expect(first.element).toBeUndefined()

  box.unmount()
  expect(parent.childNodes.length).toBe(0)
  box.mountTo(parent)
  expect(parent.textContent).toBe('A')
  box.unmount()
  expect(parent.childNodes.length).toBe(0)
})

test('when switches conditional content and disposes its bindings', () => {
  const visible = reactive(false)
  const name = reactive('Ada')
  let mounts = 0
  let unmounts = 0
  class Label extends Text {
    override onMount() {
      mounts++
    }
    override onUnmount() {
      unmounts++
    }
  }
  const box = new Box(when(visible, () => new Label(name), 'Hidden'))
  box.mountTo(parent)
  expect(parent.textContent).toBe('Hidden')
  expect(mounts).toBe(0)
  visible.value = true
  expect(parent.textContent).toBe('Ada')
  name.value = 'Ann'
  expect(parent.textContent).toBe('Ann')
  expect(mounts).toBe(1)
  visible.value = false
  expect(parent.textContent).toBe('Hidden')
  expect(unmounts).toBe(1)
  name.value = 'Ignored'
  expect(parent.textContent).toBe('Hidden')
  box.unmount()
  visible.value = true
  expect(mounts).toBe(1)
})

test('when composes with mapping and supports multiple contents without a wrapper', () => {
  const visible = reactive(true)
  const numbers = reactive([1, 2])
  const box = new Box(numbers.map((n) => when(visible, [new Text(n), '!'])))
  box.mountTo(parent)
  expect(parent.textContent).toBe('1!2!')
  numbers.value.reverse()
  expect(parent.textContent).toBe('2!1!')
  visible.value = false
  expect(parent.textContent).toBe('')
  visible.value = true
  expect(parent.textContent).toBe('2!1!')
  box.unmount()
  expect(parent.textContent).toBe('')
})

test('keeps a conditional mapping mounted while its condition remains true', () => {
  const values = reactive(['A'])
  let created = 0
  const rows = values.map((value) => {
    created++
    return new Text(value)
  })
  const list = new Box(when(() => values.value.length > 0, rows))
  list.mountTo(parent)
  values.value.push('B')
  expect(created).toBe(2)
  expect(parent.textContent).toBe('AB')
  values.value.pop()
  expect(created).toBe(2)
  values.value.pop()
  expect(parent.textContent).toBe('')
  values.value.push('C')
  expect(created).toBe(3)
  expect(parent.textContent).toBe('C')
  list.unmount()
})

test('tracks reactive dependencies through native class getters', () => {
  class User {
    firstName = reactive('Cedric')
    lastName = reactive('Pierre')

    get fullName() {
      return `${this.firstName.value} ${this.lastName.value}`
    }
  }

  const user = new User()
  const label = new Text(() => user.fullName)
  label.mountTo(parent)
  try {
    expect(parent.textContent).toBe('Cedric Pierre')
    const element = label.element
    if (!element) throw new Error('Expected mounted label')
    user.firstName.value = 'John'
    expect(parent.textContent).toBe('John Pierre')
    user.lastName.value = 'Smith'
    expect(parent.textContent).toBe('John Smith')
    expect(label.element).toBe(element)
  } finally {
    label.unmount()
  }
  user.firstName.value = 'Ignored'
  expect(parent.textContent).toBe('')
})

test('renders live indices and retains DOM nodes for moved records', () => {
  const users = reactive([
    {
      name: 'A',
    },
    {
      name: 'B',
    },
  ])
  const labels: Text[] = []
  const box = new Box(
    users.map((user, index) => {
      const position = new Text(index)
      labels.push(position)
      return [position, new Text(user.name)]
    }),
  )
  box.mountTo(parent)
  expect(parent.textContent).toBe('0A1B')
  const first = labels[0]?.element
  const second = labels[1]?.element
  if (!first || !second) throw new Error('Expected mounted indices')
  users.value.reverse()
  expect(parent.textContent).toBe('0B1A')
  expect(labels.length).toBe(2)
  expect(labels[0]?.element).toBe(first)
  expect(labels[1]?.element).toBe(second)
  users.value.unshift({
    name: 'C',
  })
  expect(parent.textContent).toBe('0C1B2A')
  box.unmount()
  expect(parent.textContent).toBe('')
})

test('retains all 1,000 keyed DOM nodes on an immutable reload and updates their bindings', () => {
  const users = reactive(
    Array.from(
      {
        length: 1_000,
      },
      (_, id) => ({
        id,
        name: `User ${id}`,
      }),
    ),
  )
  const cards: {
    card: Box
    local: ReturnType<typeof reactive<number>>
  }[] = []
  const list = new Box(
    users.map((user, index) => {
      const local = reactive(0)
      const card = new Box([new Text(user.name), new Text(index), new Text(local)])
      cards.push({
        card,
        local,
      })
      return card
    }, 'id'),
  )
  list.mountTo(parent)
  try {
    const original = cards.map(({ card }) => card.element)
    const first = cards[0]
    if (!first) throw new Error('Missing first card')
    first.local.value = 42
    users.value = Array.from(
      {
        length: 1_000,
      },
      (_, id) => ({
        id,
        name: `Updated ${id}`,
      }),
    ).reverse()
    expect(cards).toHaveLength(1_000)
    for (const [id, { card }] of cards.entries()) {
      const element = original[id]
      if (!element) throw new Error('Missing original DOM node')
      expect(card.element).toBe(element)
      expect(card.element?.textContent).toBe(`Updated ${id}${999 - id}${id === 0 ? 42 : 0}`)
    }
    expect(first.local.value).toBe(42)
    expect(parent.textContent).toBe(
      [...cards]
        .reverse()
        .map(({ card }) => card.element?.textContent)
        .join(''),
    )
    users.value.pop()
    expect(first.card.element).toBeUndefined()
    users.value.push({
      id: 0,
      name: 'New user',
    })
    expect(cards).toHaveLength(1_001)
    const originalFirst = original[0]
    if (!originalFirst) throw new Error('Missing original DOM node')
    expect(cards[1_000]?.card.element).not.toBe(originalFirst)
  } finally {
    list.unmount()
  }
})

test('keyed immutable reload writes only changed text and skips all DOM range scans', () => {
  const size = 1_000
  const records = (changed = false) =>
    Array.from(
      {
        length: size,
      },
      (_, id) => ({
        id,
        name: changed && id === 10 ? 'Changed' : `User ${id}`,
      }),
    )
  const users = reactive(records())
  const labels: Text[] = []
  const list = new Box(
    users.map((user) => {
      const label = new Text(user.name)
      labels.push(label)
      return label
    }, 'id'),
  )
  list.mountTo(parent)
  try {
    expect(operations.comments).toBe(2)
    const nodes = labels.map((label) => label.element?.childNodes[0])
    expect(nodes.every(Boolean)).toBe(true)
    operations = {
      moves: 0,
      siblings: 0,
      textWrites: 0,
      comments: 0,
    }
    users.value = records(true)
    expect(operations).toEqual({
      moves: 0,
      siblings: 0,
      textWrites: 1,
      comments: 0,
    })
    expect(labels).toHaveLength(size)
    for (const [index, label] of labels.entries()) {
      expect(label.element?.childNodes.length).toBe(1)
      expect(label.element?.childNodes[0] === nodes[index]).toBe(true)
    }
    expect(labels[10]?.element?.textContent).toBe('Changed')
  } finally {
    list.unmount()
  }
})

test('LIS moves exactly one range for a last-to-first rotation and preserves order on mixed changes', () => {
  const count = 1_000
  const users = reactive(
    Array.from(
      {
        length: count,
      },
      (_, id) => ({
        id,
      }),
    ),
  )
  const list = new Box(users.map((user) => new Text(user.id), 'id'))
  list.mountTo(parent)
  try {
    operations.moves = 0
    const original = [...users.value]
    const last = original[count - 1]
    if (!last) throw new Error('Missing last item')
    users.value = [last, ...original.slice(0, -1)]
    // A single native node moves, rather than a range of three nodes.
    expect(operations.moves).toBe(1)
    expect(parent.textContent).toBe(users.value.map((user) => user.id).join(''))
    users.value = [
      {
        id: count,
      },
      ...original.slice(50, 180).reverse(),
      ...original.slice(0, 40),
      {
        id: count + 1,
      },
    ]
    expect(parent.textContent).toBe(users.value.map((user) => user.id).join(''))
    users.value = []
    expect(parent.textContent).toBe('')
    expect(list.element?.childNodes.length).toBe(2)
  } finally {
    list.unmount()
  }
})

test('sole dynamic content switches between compact text and anchored fragments', () => {
  const value = reactive<Content>('A')
  const box = new Box(value)
  box.mountTo(parent)
  try {
    const node = box.element?.childNodes[0]
    if (!node) throw new Error('Missing text node')
    expect(box.element?.childNodes.length).toBe(1)
    value.value = 'B'
    expect(box.element?.childNodes[0]).toBe(node)
    const label = new Text('C')
    value.value = label
    expect(parent.textContent).toBe('C')
    expect(label.element).not.toBeUndefined()
    value.value = ['D', new Text('E')]
    expect(label.element).toBeUndefined()
    expect(parent.textContent).toBe('DE')
    value.value = 'F'
    expect(parent.textContent).toBe('F')
    expect(box.element?.childNodes.length).toBe(1)
    value.value = undefined
    expect(parent.textContent).toBe('')
    expect(box.element?.childNodes.length).toBe(1)
    value.value = 'G'
    expect(parent.textContent).toBe('G')
    expect(box.element?.childNodes.length).toBe(1)
  } finally {
    box.unmount()
  }
  value.value = 'Ignored'
  expect(parent.childNodes.length).toBe(0)
})

test('LIS preserves the order of multiple dynamic nodes over repeated permutations', () => {
  const values = reactive([0, 1, 2, 3, 4, 5, 6, 7])
  const visible = reactive(true)
  const list = new Box(values.map((value) => [new Text(value), when(visible, new Text('!'))]))
  list.mountTo(parent)
  let seed = 41
  try {
    for (let iteration = 0; iteration < 50; iteration++) {
      const next = [...values.value]
      for (let i = next.length - 1; i > 0; i--) {
        seed = (seed * 1664525 + 1013904223) >>> 0
        const j = seed % (i + 1)
        const a = next[i]
        const b = next[j]
        if (a === undefined || b === undefined) throw new Error('Missing item')
        next[i] = b
        next[j] = a
      }
      values.value = next
      visible.value = iteration % 2 === 0
      expect(parent.textContent).toBe(
        next.map((number) => `${number}${visible.value ? '!' : ''}`).join(''),
      )
    }
  } finally {
    list.unmount()
  }
})

test('uses only mapping boundaries for stable widget and primitive rows', () => {
  const values = reactive(['A', 'B'])
  const box = new Box(values.map((value) => (value === 'A' ? new Text(value) : value)))
  box.mountTo(parent)
  try {
    expect(operations.comments).toBe(2)
    expect(box.element?.childNodes.length).toBe(4)
    values.value.reverse()
    expect(parent.textContent).toBe('BA')
    values.value = []
    expect(box.element?.childNodes.length).toBe(2)
  } finally {
    box.unmount()
  }
  expect(parent.childNodes.length).toBe(0)
})

test('when constructs only selected widget branches and disposes their lifecycle', () => {
  const visible = reactive(false)
  let constructed = 0
  let mounted = 0
  let unmounted = 0
  class Lazy extends Text {
    constructor() {
      super('A')
      constructed++
    }
    override onMount() {
      mounted++
    }
    override onUnmount() {
      unmounted++
    }
  }
  const box = new Box(['before', when(visible, () => new Lazy()), 'after'])
  expect(constructed).toBe(0)
  box.mountTo(parent)
  expect(constructed).toBe(0)
  expect(operations.comments).toBe(1)
  expect(parent.textContent).toBe('beforeafter')
  visible.value = true
  expect(parent.textContent).toBe('beforeAafter')
  expect(constructed).toBe(1)
  expect(mounted).toBe(1)
  visible.value = false
  expect(unmounted).toBe(1)
  visible.value = true
  expect(constructed).toBe(2)
  box.unmount()
  expect(unmounted).toBe(2)
  expect(parent.textContent).toBe('')
})

test('rolls back a failed mount and allows retry with the same widgets', () => {
  const label = reactive('a')
  let fail = true
  let unmounts = 0
  class Broken extends Text {
    override onMount() {
      if (fail) throw new Error('failed hook')
    }
    override onUnmount() {
      unmounts++
    }
  }
  const first = new Text(label)
  const broken = new Broken('B')
  const root = new Box([first, broken])
  expect(() => root.mountTo(parent)).toThrow('failed hook')
  expect(parent.childNodes.length).toBe(0)
  expect(root.element).toBeUndefined()
  expect(first.element).toBeUndefined()
  expect(broken.element).toBeUndefined()
  expect(unmounts).toBe(1)
  label.value = 'next'
  fail = false
  root.mountTo(parent)
  expect(parent.textContent).toBe('nextB')
  root.unmount()
})

test('retains the actual forwarded widget and removes its DOM root only once', () => {
  const child = new Text('root')
  class Composite extends Widget {
    override render() {
      return child
    }
  }
  const widget = new Composite()
  widget.mountTo(parent)
  const el = child.element
  if (!el) throw new Error('Expected mounted child')
  expect(widget.element).toBe(el)
  expect(
    (
      widget as unknown as {
        child: unknown
      }
    ).child,
  ).toBe(child)
  let removals = 0
  const remove = el.remove.bind(el)
  el.remove = () => {
    removals++
    remove()
  }
  widget.unmount()
  expect(removals).toBe(1)
  expect(parent.childNodes.length).toBe(0)
  expect(child.element).toBeUndefined()
  widget.mountTo(parent)
  expect(widget.element).toBe(el)
  removals = 0 // The test DOM calls remove during insertion as well.
  widget.unmount()
  expect(removals).toBe(1)
})

test('releases a child that unmounts its parent during mounting', () => {
  let unmounts = 0
  class Child extends Text {
    override onMount() {
      root.unmount()
    }
    override onUnmount() {
      unmounts++
    }
  }
  const child = new Child('child')
  const root = new Box(child)
  root.mountTo(parent)
  expect(parent.childNodes.length).toBe(0)
  expect(root.element).toBeUndefined()
  expect(child.element).toBeUndefined()
  expect(unmounts).toBe(1)
})

test('child lifecycle reads do not subscribe the parent expression', () => {
  const unrelated = reactive(0)
  const visible = reactive(true)
  let evaluations = 0
  class Child extends Text {
    override onMount() {
      void unrelated.value
    }
    override onUnmount() {
      void unrelated.value
    }
  }
  const box = new Box(() => {
    evaluations++
    return visible.value ? new Child('child') : undefined
  })
  box.mountTo(parent)
  unrelated.value++
  expect(evaluations).toBe(1)
  visible.value = false
  unrelated.value++
  expect(evaluations).toBe(2)
  box.unmount()
})

test('nested reactive arrays track structural changes without tracking child hooks', () => {
  const items = reactive(['a'])
  const unrelated = reactive(0)
  let mounts = 0
  class Child extends Text {
    override onMount() {
      mounts++
      void unrelated.value
    }
  }
  const box = new Box(() => [new Child('x'), items.value])
  box.mountTo(parent)
  unrelated.value++
  expect(mounts).toBe(1)
  items.value.push('b')
  expect(parent.textContent).toBe('xab')
  items.value[0] = 'c'
  expect(parent.textContent).toBe('xcb')
  box.unmount()
  items.value.pop()
  expect(parent.textContent).toBe('')
})

test('reactive text keeps one node and skips equivalent serialized values', () => {
  const value = reactive<string | number>(1)
  const label = new Text(value)
  label.mountTo(parent)
  const node = label.element?.firstChild
  if (!node) throw new Error('Missing reactive text node')
  expect(operations.comments).toBe(0)
  value.value = '1'
  expect(operations.textWrites).toBe(0)
  value.value = 'two'
  expect(label.element?.firstChild).toBe(node)
  expect(operations.textWrites).toBe(1)
  label.unmount()
  value.value = 'three'
  expect(operations.textWrites).toBe(1)
  label.mountTo(parent)
  expect(parent.textContent).toBe('three')
  label.unmount()
})

test('mounts and trims only the changed tail without scanning DOM siblings', () => {
  const values = reactive(['a', 'b'])
  const labels: Text[] = []
  const list = new Box(
    values.map((value) => {
      const label = new Text(value)
      labels.push(label)
      return label
    }),
  )
  list.mountTo(parent)
  try {
    const first = labels[0]?.element
    values.value.push('a', 'c')
    expect(parent.textContent).toBe('abac')
    expect(labels).toHaveLength(4)
    values.value.length = 1
    expect(parent.textContent).toBe('a')
    expect(labels[0]?.element).toBe(first)
    expect(labels.slice(1).every((label) => !label.element)).toBe(true)
    values.value = []
    expect(labels[0]?.element).toBeUndefined()
    values.value.push('b')
    expect(parent.textContent).toBe('b')
    expect(labels).toHaveLength(5)
    expect(operations.moves).toBe(0)
    expect(operations.siblings).toBe(0)
  } finally {
    list.unmount()
  }
})

test('adjacent and distant swaps move only the exchanged nodes and preserve surrounding content', () => {
  const values = reactive([1, 2, 3, 4, 5])
  const list = new Box(['[', values.map((value) => new Text(String(value))), ']'])
  list.mountTo(parent)
  try {
    operations.moves = 0
    values.value = [1, 3, 2, 4, 5]
    expect(parent.textContent).toBe('[13245]')
    expect(operations.moves).toBe(1)
    operations.moves = 0
    values.value = [5, 3, 2, 4, 1]
    expect(parent.textContent).toBe('[53241]')
    expect(operations.moves).toBe(2)
    values.value = [1, 4, 2, 3, 5]
    expect(parent.textContent).toBe('[14235]')
  } finally {
    list.unmount()
  }
})

test('middle deletions dispose only removed fragments without moving survivors', () => {
  const values = reactive([1, 2, 3, 4, 5])
  const labels: Text[] = []
  const list = new Box(
    values.map((value) => {
      const label = new Text(String(value))
      labels.push(label)
      return [label, '.']
    }),
  )
  list.mountTo(parent)
  try {
    const last = labels[4]?.element
    operations.moves = 0
    values.value.splice(1, 3)
    expect(parent.textContent).toBe('1.5.')
    expect(operations.moves).toBe(0)
    expect(labels.slice(1, 4).every((label) => !label.element)).toBe(true)
    expect(labels[4]?.element).toBe(last)
    values.value.reverse()
    expect(parent.textContent).toBe('5.1.')
  } finally {
    list.unmount()
  }
})

test('reuses LIS storage across rotations, growth and complete replacement', () => {
  const values = reactive([1, 2, 3, 4])
  const list = new Box(values.map((value) => new Text(String(value))))
  const Bytes = globalThis.Uint8Array
  let allocations = 0
  globalThis.Uint8Array = new Proxy(Bytes, {
    construct(target, args) {
      allocations++
      return Reflect.construct(target, args)
    },
  })
  try {
    list.mountTo(parent)
    values.value = [1, 2, 3, 4, 5]
    values.value = [2, 1, 3, 4, 5]
    expect(allocations).toBe(0)
    for (const order of [
      [5, 2, 1, 3, 4],
      [2, 1, 3, 4, 5],
    ]) {
      operations.moves = 0
      values.value = order
      expect(parent.textContent).toBe(order.join(''))
      expect(operations.moves).toBe(1)
    }
    expect(allocations).toBe(1)
    values.value = [4, 5, 2, 1, 3, 6]
    expect(parent.textContent).toBe('452136')
    expect(allocations).toBe(2)
    values.value = [7, 8, 9]
    expect(parent.textContent).toBe('789')
    values.value = [9, 7, 8]
    expect(parent.textContent).toBe('978')
    expect(allocations).toBe(2)
  } finally {
    globalThis.Uint8Array = Bytes
    list.unmount()
  }
})

test('retains the right rows across permutations, equal-size replacements and remounts', () => {
  const values = reactive(['a', 'b', 'c', 'd'])
  const removed: string[] = []
  class Row extends Text {
    constructor(readonly label: string) {
      super(label)
    }
    override onUnmount() {
      removed.push(this.label)
    }
  }
  const list = new Box(values.map((value) => new Row(value)))
  list.mountTo(parent)
  try {
    operations.moves = 0
    values.value = ['d', 'a', 'b', 'c']
    expect(operations.moves).toBe(1)
    expect(removed).toEqual([])
    values.value = ['b', 'e', 'd', 'f']
    expect(parent.textContent).toBe('bedf')
    expect(removed.sort()).toEqual(['a', 'c'])
    list.unmount()
    expect(removed.sort()).toEqual(['a', 'b', 'c', 'd', 'e', 'f'])
    list.mountTo(parent)
    values.value = ['f', 'd', 'b']
    expect(parent.textContent).toBe('fdb')
    expect(removed.slice(6)).toEqual(['e'])
  } finally {
    list.unmount()
  }
})

test('drops partially mounted rows when retrying after a failed list update', () => {
  class Broken extends Text {
    override onMount() {
      throw new Error('row failed')
    }
  }
  const values = reactive(['a', 'b', 'c'])
  const list = new Box(values.map((value) => (value === 'x' ? new Broken(value) : new Text(value))))
  list.mountTo(parent)
  try {
    values.value = ['c', 'a', 'b']
    expect(() => {
      values.value = ['b', 'd', 'x', 'c']
    }).toThrow('row failed')
    values.value = ['c', 'e', 'b']
    expect(parent.textContent).toBe('ceb')
    expect(list.element?.childNodes.length).toBe(5)
  } finally {
    list.unmount()
  }
})
