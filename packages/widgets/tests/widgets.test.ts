import { afterEach, beforeEach, expect, test } from 'bun:test'
import * as jetset from '../../index.js'
import {
  Article,
  Aside,
  Audio,
  Box,
  Button,
  Canvas,
  Checkbox,
  Datalist,
  Details,
  Dialog,
  Fieldset,
  Footer,
  Form,
  Header,
  Heading,
  Image,
  Input,
  Label,
  Legend,
  List,
  ListItem,
  Main,
  Meter,
  Navigation,
  Option,
  OptionGroup,
  Output,
  Paragraph,
  Picture,
  Progress,
  Radio,
  Router,
  RouterLink,
  reactive,
  Section,
  Select,
  Source,
  Summary,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableColumn,
  TableColumnGroup,
  TableFoot,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
  Textarea,
  Track,
  Video,
  type Widget,
} from '../../index.js'

// Deliberately small DOM double. Option selection and mutation checkpoints model
// the relevant native behavior, without adding a browser dependency to unit tests.
class TestElement extends EventTarget {
  readonly children: TestElement[] = []
  readonly attributes = new Map<string, string>()
  readonly style: Record<string, string> = {}
  parentNode: TestElement | null = null
  data = ''
  checked = false
  selected = false
  open = false
  returnValue = ''
  private fieldValue = ''

  constructor(readonly localName: string) {
    super()
  }
  get ownerDocument(): Document {
    return document
  }
  get nextSibling(): TestElement | null {
    return this.parentNode?.children[this.parentNode.children.indexOf(this) + 1] ?? null
  }
  get firstChild(): TestElement | null {
    return this.children[0] ?? null
  }
  get textContent(): string {
    return this.data + this.children.map((node) => node.textContent).join('')
  }
  get type(): string {
    return this.attributes.get('type') ?? 'text'
  }
  get target(): string {
    return this.attributes.get('target') ?? ''
  }
  get href(): string {
    return this.attributes.get('href') ?? ''
  }
  get options(): TestElement[] {
    return this.children.flatMap((child) =>
      child.localName === 'option'
        ? [
            child,
          ]
        : child.options,
    )
  }
  get selectedOptions(): TestElement[] {
    return this.options.filter((option) => option.selected)
  }
  get value(): string {
    if (this.localName === 'select') return this.selectedOptions[0]?.value ?? ''
    if (this.localName === 'option') return this.attributes.get('value') ?? this.textContent
    return this.attributes.get('value') ?? this.fieldValue
  }
  set value(value: string) {
    if (this.localName === 'select') {
      let matched = false
      for (const option of this.options) {
        option.selected = !matched && option.value === value
        matched ||= option.selected
      }
    } else this.fieldValue = value
  }
  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value)
    if (name === 'selected') this.selected = true
    if (name === 'value' || name === 'selected') notifyMutation(this)
  }
  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null
  }
  hasAttribute(name: string): boolean {
    return this.attributes.has(name)
  }
  toggleAttribute(name: string, force: boolean): boolean {
    if (force && !this.hasAttribute(name)) this.setAttribute(name, '')
    if (!force) this.removeAttribute(name)
    return force
  }
  removeAttribute(name: string): void {
    this.attributes.delete(name)
  }
  insertBefore(child: TestElement, before: TestElement | null): void {
    child.remove()
    const index = before ? this.children.indexOf(before) : this.children.length
    if (index < 0) throw new Error('Missing insertion point')
    this.children.splice(index, 0, child)
    child.parentNode = this
    notifyMutation(this)
  }
  remove(): void {
    const parent = this.parentNode
    if (!parent) return
    parent.children.splice(parent.children.indexOf(this), 1)
    this.parentNode = null
    notifyMutation(parent)
  }
  show(): void {
    this.open = true
  }
  showModal(): void {
    this.open = true
  }
  close(value?: string): void {
    this.open = false
    if (value !== undefined) this.returnValue = value
  }
}

const observers = new Set<TestMutationObserver>()
class TestMutationObserver {
  private target: TestElement | undefined
  private pending = false
  constructor(private readonly callback: () => void) {}
  observe(node: TestElement): void {
    this.target = node
    observers.add(this)
  }
  notify(node: TestElement): void {
    for (let ancestor: TestElement | null = node; ancestor; ancestor = ancestor.parentNode) {
      if (ancestor === this.target) {
        this.pending = true
        break
      }
    }
  }
  flush(): void {
    if (!this.pending) return
    this.pending = false
    this.callback()
  }
  disconnect(): void {
    this.pending = false
    this.target = undefined
    observers.delete(this)
  }
}

function notifyMutation(node: TestElement): void {
  for (const observer of observers) observer.notify(node)
}
function flushMutations(): void {
  for (const observer of observers) observer.flush()
}
const originals = new Map(
  [
    'document',
    'MutationObserver',
  ].map((key) => [
    key,
    Object.getOwnPropertyDescriptor(globalThis, key),
  ]),
)
let root: TestElement
const browser = Object.assign(new EventTarget(), {
  location: {
    href: 'https://example.test/',
  } as Location,
  history: {
    pushState(_state: unknown, _unused: string, href: string) {
      browser.location.href = href
    },
    replaceState(_state: unknown, _unused: string, href: string) {
      browser.location.href = href
    },
  } as History,
})
let baseTarget: string | null = null
beforeEach(() => {
  root = new TestElement('root')
  baseTarget = null
  browser.location.href = 'https://example.test/'
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      defaultView: browser,
      querySelector: () =>
        baseTarget
          ? {
              getAttribute: () => baseTarget,
            }
          : null,
      createElement: (tag: string) => new TestElement(tag),
      createComment: () => new TestElement('#comment'),
      createTextNode: (text: string) =>
        Object.assign(new TestElement('#text'), {
          data: text,
        }),
    },
  })
  Object.defineProperty(globalThis, 'MutationObserver', {
    configurable: true,
    value: TestMutationObserver,
  })
})
afterEach(() => {
  observers.clear()
  for (const [key, descriptor] of originals) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor)
    else Reflect.deleteProperty(globalThis, key)
  }
})
function element(widget: Widget): TestElement {
  if (!widget.element) throw new Error('Expected mounted widget')
  return widget.element as unknown as TestElement
}
function mount(widget: Widget): TestElement {
  widget.mountTo(root as unknown as Node)
  return element(widget)
}
function event(target: TestElement, name: string): void {
  target.dispatchEvent(new Event(name))
}

test('Box is a style-free native primitive with no extra wrapper or fixed div type', () => {
  const box = new Box(new Text('Hello'))
  const node = mount(box)
  expect(node.localName).toBe('div')
  expect(node.style).toEqual({})
  expect(node.attributes.size).toBe(0)
  expect(node.children.map((child) => child.localName)).toEqual([
    'span',
  ])
  box.unmount()
  const anchor = new Box('External', 'a').attr('href', 'https://example.test')
  expect(mount(anchor).localName).toBe('a')
  expect(element(anchor).href).toBe('https://example.test')
  anchor.unmount()
})

test('Box supports explicit native CSS layout without a specialized layout widget', () => {
  const layouts = [
    [
      new Box().style({
        display: 'flex',
        flexDirection: 'row',
      }),
      {
        display: 'flex',
        flexDirection: 'row',
      },
    ],
    [
      new Box().style({
        display: 'flex',
        flexDirection: 'column',
      }),
      {
        display: 'flex',
        flexDirection: 'column',
      },
    ],
    [
      new Box().style({
        display: 'grid',
      }),
      {
        display: 'grid',
      },
    ],
    [
      new Box().style({
        position: 'relative',
      }),
      {
        position: 'relative',
      },
    ],
  ] as const
  for (const [widget, style] of layouts) {
    const node = mount(widget)
    expect(node.localName).toBe('div')
    expect(node.style).toEqual(style)
    expect(node.attributes.size).toBe(0)
    widget.unmount()
  }
})

test('layout is not exposed as specialized public widgets', () => {
  for (const name of [
    'Row',
    'Column',
    'Grid',
    'Stack',
  ]) {
    expect(Object.hasOwn(jetset, name)).toBe(false)
  }
})

test('semantic widgets preserve their native tags and support composed content', () => {
  const name = reactive('Ada')
  const heading = new Heading(new Text(name), 3)
  expect(mount(heading).localName).toBe('h3')
  expect(element(heading).textContent).toBe('Ada')
  name.value = 'Grace'
  expect(element(heading).textContent).toBe('Grace')
  heading.unmount()
  const widgets = [
    [
      new Main(),
      'main',
    ],
    [
      new Section(),
      'section',
    ],
    [
      new Article(),
      'article',
    ],
    [
      new Header(),
      'header',
    ],
    [
      new Footer(),
      'footer',
    ],
    [
      new Aside(),
      'aside',
    ],
    [
      new Navigation(),
      'nav',
    ],
    [
      new Heading(),
      'h1',
    ],
    [
      new Paragraph(new Text('Rich')),
      'p',
    ],
    [
      new Label(new Text('Name')),
      'label',
    ],
    [
      new Fieldset(new Legend('Fields')),
      'fieldset',
    ],
    [
      new Legend(),
      'legend',
    ],
    [
      new Output(12),
      'output',
    ],
    [
      new Canvas(),
      'canvas',
    ],
    [
      new Summary('More'),
      'summary',
    ],
    [
      new Details(new Summary('More')),
      'details',
    ],
  ] as const
  for (const [widget, tag] of widgets) {
    expect(mount(widget).localName).toBe(tag)
    expect(element(widget).style).toEqual({})
    widget.unmount()
  }
})

test('lists and tables mount native typed children with no HTML wrappers', () => {
  const items = reactive([
    'a',
    'b',
  ])
  const list = new List(
    items.map((item) => new ListItem(item)),
    {
      ordered: true,
    },
  )
  const node = mount(list)
  expect(node.localName).toBe('ol')
  const entries = node.children.filter((child) => child.localName === 'li')
  if (!entries[0] || !entries[1]) throw new Error('Expected two list items')
  items.value.reverse()
  expect(node.children.filter((child) => child.localName === 'li')).toEqual([
    entries[1],
    entries[0],
  ])
  list.unmount()

  const header = new TableHeaderCell('Name').attr('scope', 'col')
  const table = new Table([
    new TableCaption('People'),
    new TableColumnGroup(new TableColumn().attr('span', 1)),
    new TableHead(new TableRow(header)),
    new TableBody(new TableRow(new TableCell('Ada').attr('colspan', 2).attr('rowspan', 1))),
    new TableFoot(new TableRow(new TableCell('Total'))),
  ])
  expect(mount(table).children.map((child) => child.localName)).toEqual([
    'caption',
    'colgroup',
    'thead',
    'tbody',
    'tfoot',
  ])
  expect(element(header).localName).toBe('th')
  expect(element(header).getAttribute('scope')).toBe('col')
  table.unmount()
})

test('native controls share writable binding behavior and do not write into derived refs', () => {
  const data = reactive('initial')
  const input = new Input('name', data).attr('placeholder', 'Name').attr('autocomplete', 'name')
  const node = mount(input)
  expect(node.value).toBe('initial')
  node.value = 'edited'
  event(node, 'input')
  expect(data.value).toBe('edited')
  input.unmount()

  const file = new Input('file', data, 'file')
  const fileNode = mount(file)
  expect(fileNode.value).toBe('')
  fileNode.value = 'ignored'
  event(fileNode, 'input')
  expect(data.value).toBe('edited')
  file.unmount()

  const derived = reactive(() => data.value.toUpperCase())
  const textarea = new Textarea(derived)
  const area = mount(textarea)
  expect(area.value).toBe('EDITED')
  area.value = 'ignored'
  event(area, 'input')
  expect(data.value).toBe('edited')
  data.value = 'new'
  expect(area.value).toBe('NEW')
  expect(area.hasAttribute('readonly')).toBe(false)
  textarea.unmount()

  const checked = reactive(false)
  const checkbox = new Checkbox(checked)
  const check = mount(checkbox)
  checked.value = true
  expect(check.checked).toBe(true)
  check.checked = false
  event(check, 'change')
  expect(checked.value).toBe(false)
  checkbox.unmount()

  const selection = reactive<string | undefined>('a')
  const radio = new Radio('group', 'b', selection)
  const option = mount(radio)
  option.checked = false
  event(option, 'change')
  expect(selection.value).toBe('a')
  option.checked = true
  event(option, 'change')
  expect(selection.value).toBe('b')
  radio.unmount()
})

test('select reapplies bound value after mount and reactive option replacements', () => {
  const entries = reactive([
    {
      id: 'a',
      label: 'Alpha',
    },
    {
      id: 'b',
      label: 'Beta',
    },
  ])
  const selected = reactive('b')
  const select = new Select(
    'choice',
    new OptionGroup(
      'Group',
      entries.map((entry) => new Option(entry.label, entry.id)),
    ),
    selected,
  )
  const node = mount(select)
  expect(node.value).toBe('b')
  expect(observers.size).toBe(1)
  const firstB = node.options[1]
  if (!firstB) throw new Error('Expected second option')
  entries.value.reverse()
  flushMutations()
  expect(node.options[0]).toBe(firstB)
  expect(node.value).toBe('b')

  selected.value = 'c'
  expect(node.value).toBe('')
  entries.value.push({
    id: 'c',
    label: 'Charlie',
  })
  flushMutations()
  expect(node.value).toBe('c')
  node.value = 'a'
  event(node, 'change')
  expect(selected.value).toBe('a')
  entries.value.splice(
    entries.value.findIndex((entry) => entry.id === 'a'),
    1,
  )
  flushMutations()
  expect(selected.value).toBe('a')
  expect(node.value).toBe('')
  entries.value.push({
    id: 'a',
    label: 'Alpha again',
  })
  flushMutations()
  expect(node.value).toBe('a')
  select.unmount()
  expect(observers.size).toBe(0)
  selected.value = 'b'
  expect(mount(select).value).toBe('b')
  select.unmount()
})

test('multiple selects bind arrays, datalist composes options, unbound selects keep native behavior', () => {
  const selected = reactive([
    'b',
  ])
  const options = [
    new Option('A', 'a'),
    new Option('B', 'b'),
    new Option('C', 'c').attr('disabled', true),
  ]
  const select = new Select('items', options, selected, {
    multiple: true,
  })
  const node = mount(select)
  expect(node.hasAttribute('multiple')).toBe(true)
  expect(node.selectedOptions.map((option) => option.value)).toEqual([
    'b',
  ])
  selected.value.push('a')
  expect(node.selectedOptions.map((option) => option.value)).toEqual([
    'a',
    'b',
  ])
  for (const option of node.options) option.selected = option.value === 'a'
  event(node, 'change')
  expect(selected.value).toEqual([
    'a',
  ])
  select.unmount()
  const datalist = new Datalist('suggestions', new Option('Suggestion'))
  expect(mount(datalist).options[0]?.value).toBe('Suggestion')
  expect(element(datalist).getAttribute('id')).toBe('suggestions')
  datalist.unmount()
  const unbound = new Select('native', new Option('A').attr('selected', true))
  expect(mount(unbound).value).toBe('A')
  expect(observers.size).toBe(0)
  unbound.unmount()
})

test('dialog, details and media expose native functionality without custom presentation', () => {
  const dialog = new Dialog('Message')
  expect(() => dialog.showModal()).toThrow('must be mounted')
  const node = mount(dialog)
  dialog.showModal()
  expect(node.open).toBe(true)
  dialog.close('ok')
  expect(node.returnValue).toBe('ok')
  expect(node.open).toBe(false)
  dialog.unmount()

  const state = reactive(false)
  const details = new Details(new Summary('Show'), state)
  const disclosure = mount(details)
  state.value = true
  expect(disclosure.open).toBe(true)
  disclosure.open = false
  event(disclosure, 'toggle')
  expect(state.value).toBe(false)
  details.unmount()

  const track = new Track('/captions.vtt')
    .attr('kind', 'captions')
    .attr('srclang', 'en')
    .attr('default', true)
  const video = new Video(undefined, [
    new Source('/clip.mp4').attr('type', 'video/mp4'),
    track,
  ]).attr('poster', '/cover.webp')
  expect(mount(video).children.map((child) => child.localName)).toEqual([
    'source',
    'track',
  ])
  expect(element(video).hasAttribute('controls')).toBe(true)
  expect(element(track).hasAttribute('default')).toBe(true)
  video.unmount()
  const audio = new Audio('/song.ogg').attr('controls', false)
  const audioWidget = mount(audio)
  expect(audioWidget.hasAttribute('controls')).toBe(false)
  audio.unmount()
  const picture = new Picture([
    new Source().attr('srcset', '/large.webp'),
    new Image('/small.webp'),
  ])
  expect(mount(picture).children.map((child) => child.localName)).toEqual([
    'source',
    'img',
  ])
  picture.unmount()
})

test('native numeric indicators and form modifiers are reactive attributes', () => {
  const value = reactive<number | undefined>(25)
  const progress = new Progress(value).attr('max', 100)
  const node = mount(progress)
  expect(node.getAttribute('value')).toBe('25')
  value.value = undefined
  expect(node.hasAttribute('value')).toBe(false)
  progress.unmount()
  const meter = new Meter(50)
    .attr('min', 0)
    .attr('max', 100)
    .attr('low', 20)
    .attr('high', 80)
    .attr('optimum', 50)
  expect(mount(meter).getAttribute('optimum')).toBe('50')
  meter.unmount()
  const button = new Button('Send')
    .attr('type', 'submit')
    .attr('name', 'submit')
    .attr('value', 'send')
  const form = new Form(button)
    .attr('action', '/send')
    .attr('method', 'post')
    .attr('novalidate', true)
  expect(mount(form).getAttribute('method')).toBe('post')
  expect(element(button).getAttribute('type')).toBe('submit')
  form.unmount()
})

test('RouterLink renders a real destination and preserves native non-routing clicks', () => {
  const router = new Router(
    [
      {
        path: '/',
        name: 'home',
      },
      {
        path: '/products/:id',
        name: 'product',
      },
    ],
    browser,
  )
  const link = new RouterLink('View').to('product', {
    params: {
      id: 42,
    },
  })
  const node = mount(link)
  const click = (properties: Record<string, boolean | number> = {}) => {
    const event = Object.assign(
      new Event('click', {
        cancelable: true,
      }),
      {
        button: 0,
        ...properties,
      },
    )
    node.dispatchEvent(event)
    return event.defaultPrevented
  }
  try {
    expect(node.href).toBe('https://example.test/products/42')
    expect(
      click({
        ctrlKey: true,
      }),
    ).toBe(false)
    expect(
      click({
        button: 1,
      }),
    ).toBe(false)
    node.setAttribute('target', '_blank')
    expect(click()).toBe(false)
    node.removeAttribute('target')
    baseTarget = '_blank'
    expect(click()).toBe(false)
    baseTarget = null
    node.setAttribute('download', '')
    expect(click()).toBe(false)
    node.removeAttribute('download')
    expect(router.current.value.name).toBe('home')
    expect(click()).toBe(true)
    expect(router.current.value.params.id).toBe('42')
    link.to('home', {
      replace: true,
    })
    expect(node.href).toBe('https://example.test/')
    expect(click()).toBe(true)
    expect(router.current.value.name).toBe('home')
  } finally {
    link.unmount()
    router.dispose()
  }
})

test('RouterLink generates a native hash-mode URL including basePath and navigates to its logical route', () => {
  browser.location.href = 'https://example.test/jetset/example/'
  const router = new Router(
    [
      {
        path: '/',
        name: 'home',
      },
      {
        path: '/products/:id',
        name: 'product',
      },
    ],
    {
      browser,
      basePath: '/jetset/example/',
      mode: 'hash',
    },
  )
  const link = new RouterLink('View').to('product', {
    params: {
      id: 42,
    },
    search: 'tab=details',
  })
  const node = mount(link)
  try {
    expect(node.href).toBe('https://example.test/jetset/example/#/products/42?tab=details')
    const event = Object.assign(
      new Event('click', {
        cancelable: true,
      }),
      {
        button: 0,
      },
    )
    node.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(router.current.value.name).toBe('product')
    expect(router.current.value.params.id).toBe('42')
    expect(router.current.value.search).toBe('?tab=details')
  } finally {
    link.unmount()
    router.dispose()
  }
})
