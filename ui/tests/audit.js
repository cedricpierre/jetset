import { Box, reactive } from '../../dist/index.js'
import { Chart, CommandPalette, DropdownMenu, Table, Tabs } from '../dist/index.js'

const fixture = document.querySelector('#fixture')
const results = document.querySelector('#results')
const output = []
let failures = 0

function check(condition, message) {
  if (!condition) throw new Error(message)
}

function keyboard(element, key) {
  element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
}

function test(name, run) {
  try {
    run()
    output.push(`PASS: ${name}`)
  } catch (error) {
    failures++
    output.push(`FAIL: ${name}: ${error.message}`)
  } finally {
    fixture.replaceChildren()
  }
}

test('Widget.id: generated IDs in the current browser context', () => {
  const first = new Box().id()
  const second = new Box().id()
  first.mountTo(fixture)
  second.mountTo(fixture)
  try {
    check(first.element.id && first.element.id !== second.element.id, 'distinct IDs')
    if (!window.isSecureContext) {
      check(typeof crypto.randomUUID === 'undefined', 'insecure browser context')
    }
  } finally {
    first.unmount()
    second.unmount()
  }
})

test('Tabs: unique IDs, roving tabindex, disabled tabs, orientation and focus', () => {
  const active = reactive('a')
  const disabled = reactive(false)
  const orientation = reactive('horizontal')
  const items = [
    { label: 'A', value: 'a' },
    { label: 'B', value: 'b', disabled: true },
    { label: 'C', value: 'c', disabled },
  ]
  const first = new Tabs(items, active, undefined, { orientation })
  const second = new Tabs(items, 'a')
  first.mountTo(fixture)
  second.mountTo(fixture)
  try {
    const buttons = first.element.querySelectorAll('button')
    const all = [...fixture.querySelectorAll('[role="tab"]')]
    check(new Set(all.map((button) => button.id)).size === all.length, 'duplicate tab IDs')
    check(
      new Set(all.map((button) => button.getAttribute('aria-controls'))).size === all.length,
      'duplicate panel IDs',
    )
    check(buttons[0].tabIndex === 0 && buttons[2].tabIndex === -1, 'initial tab order')
    buttons[0].focus()
    keyboard(buttons[0], 'ArrowRight')
    check(active.value === 'c' && document.activeElement === buttons[2], 'skip disabled tab')
    keyboard(buttons[2], 'ArrowRight')
    check(active.value === 'a', 'wrap at end')
    keyboard(buttons[0], 'End')
    check(active.value === 'c', 'End')
    orientation.value = 'vertical'
    keyboard(buttons[2], 'ArrowUp')
    check(active.value === 'a', 'vertical keyboard navigation')
    keyboard(buttons[0], 'ArrowRight')
    check(active.value === 'a', 'ignore wrong orientation')
    active.value = 'c'
    disabled.value = true
    check(
      buttons[0].tabIndex === 0 && buttons[2].tabIndex === -1,
      'fallback when selected tab disabled',
    )
  } finally {
    first.unmount()
    second.unmount()
  }
})

test('DropdownMenu: selection, Escape, outside click, keyboard and lifecycle', () => {
  const open = reactive(false)
  let calls = 0
  const menu = new DropdownMenu(
    'Actions',
    [
      { label: 'Disabled', disabled: true },
      { label: 'First', onSelect: () => calls++ },
      { label: 'Last' },
    ],
    { open, onSelect: () => calls++ },
  )
  const outside = document.createElement('button')
  fixture.append(outside)
  menu.mountTo(fixture)
  try {
    const trigger = menu.element.querySelector('button')
    trigger.click()
    check(open.value && trigger.getAttribute('aria-expanded') === 'true', 'expanded state')
    const items = menu.element.querySelectorAll('[role="menuitem"]')
    check(document.activeElement === items[1], 'focus first enabled')
    keyboard(items[1], 'End')
    check(document.activeElement === items[2], 'End focuses last')
    keyboard(items[2], 'Escape')
    check(!open.value && document.activeElement === trigger, 'Escape closes and restores focus')
    keyboard(trigger, 'ArrowDown')
    check(open.value, 'opens via arrow')
    menu.element.querySelectorAll('[role="menuitem"]')[1].click()
    check(!open.value && calls === 2, 'selection closes and invokes both callbacks')
    trigger.click()
    outside.click()
    check(!open.value, 'outside click closes')
    menu.unmount()
    open.value = true
    outside.click()
    check(open.value, 'document listener removed after unmount')
    menu.mountTo(fixture)
    outside.click()
    check(!open.value, 'listener restored after remount')
  } finally {
    menu.unmount()
  }
})

test('CommandPalette: reactive filtering, keyboard selection and rich search text', () => {
  const selected = []
  const label = reactive('Find file')
  const palette = new CommandPalette(
    [
      { label: 'Open settings' },
      { label },
      { label: new Box('Rich label'), searchText: 'custom command' },
    ],
    { onSelect: (item) => selected.push(item) },
  )
  palette.mountTo(fixture)
  try {
    const input = palette.element.querySelector('input')
    const buttons = palette.element.querySelectorAll('button')
    input.value = '  FILE  '
    input.dispatchEvent(new Event('input', { bubbles: true }))
    check(buttons[0].hidden && !buttons[1].hidden && buttons[2].hidden, 'case insensitive filter')
    keyboard(input, 'ArrowDown')
    check(document.activeElement === buttons[1], 'focus result')
    keyboard(buttons[1], 'ArrowUp')
    check(document.activeElement === input, 'return to search')
    keyboard(input, 'Enter')
    check(selected.length === 1 && selected[0].label === label, 'select first match')
    label.value = 'Rename'
    check(buttons[1].hidden, 'reactive label updates search')
    input.value = 'custom'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    check(!buttons[2].hidden, 'rich label search')
    input.value = 'nothing'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    keyboard(input, 'Enter')
    check(selected.length === 1, 'no selection when no match')
  } finally {
    palette.unmount()
  }
})

test('Table: reactive columns, rows, cells, row identity and remount', () => {
  const columns = reactive(['Name'])
  const name = reactive('Ada')
  const rows = reactive([[name], ['Grace']])
  const table = new Table(columns, () => rows.value)
  table.mountTo(fixture)
  try {
    const first = table.element.querySelector('tbody tr')
    name.value = 'Alan'
    check(first.textContent === 'Alan', 'reactive cell')
    rows.value.reverse()
    check(table.element.querySelectorAll('tbody tr')[1] === first, 'row identity retained')
    rows.value.push(['Katherine'])
    check(table.element.querySelectorAll('tbody tr').length === 3, 'row insertion')
    columns.value = ['Person']
    check(table.element.querySelector('th').textContent === 'Person', 'column update')
    table.unmount()
    rows.value.pop()
    table.mountTo(fixture)
    check(table.element.querySelectorAll('tbody tr').length === 2, 'remount reads latest rows')
  } finally {
    table.unmount()
  }
})

test('Chart: accessible values and reactive rescaling, including zero and array mutation', () => {
  const count = reactive(5)
  const values = reactive([
    { label: 'A', value: count },
    { label: 'B', value: 10 },
  ])
  const chart = new Chart(values, { label: 'Example chart' })
  chart.mountTo(fixture)
  try {
    const bars = chart.element.querySelectorAll('span')
    check(bars[0].style.height === '50%' && bars[1].style.height === '100%', 'initial scaling')
    check(
      chart.element.getAttribute('role') === 'list' && chart.element.textContent.includes('A: 5'),
      'accessible values',
    )
    count.value = 20
    check(bars[0].style.height === '100%' && bars[1].style.height === '50%', 'rescale all bars')
    count.value = 0
    check(bars[0].style.height === '0%' && chart.element.textContent.includes('A: 0'), 'zero value')
    values.value.push({ label: 'C', value: 40 })
    check(
      bars[1].style.height === '25%' &&
        chart.element.querySelectorAll('[role="listitem"]').length === 3,
      'structural update',
    )
  } finally {
    chart.unmount()
  }
})

results.textContent = output.join('\n')
results.dataset.status = failures ? 'failed' : 'passed'
