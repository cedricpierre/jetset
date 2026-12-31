import { Box, reactive, toValue } from '../../dist/index.js'
import { Button } from './button.js'
import { combineOptions, mapOption } from './options.js'
import { ui } from './theme.js'

function pageEntries(current, count, siblingCount, showEdges) {
  const pages = new Set([
    1,
    count,
    current,
  ])
  const siblings = Math.min(count, Math.max(0, Math.floor(Number(siblingCount) || 0)))
  for (let offset = 1; offset <= siblings; offset++) {
    if (current - offset > 1) pages.add(current - offset)
    if (current + offset < count) pages.add(current + offset)
  }
  const sorted = [
    ...pages,
  ]
    .filter((value) => value >= 1 && value <= count)
    .sort((a, b) => a - b)
  const entries = []
  if (showEdges && count > 0) entries.push('previous')
  let previous = 0
  for (const number of sorted) {
    if (number - previous === 2) entries.push(previous + 1)
    else if (number - previous > 2) entries.push(`gap-${previous}`)
    entries.push(number)
    previous = number
  }
  if (showEdges && count > 0) entries.push('next')
  return entries
}

export class Pagination extends Box {
  constructor(
    page,
    total,
    onSelect,
    { siblingCount = 1, showEdges = true, disabled = false, label = 'Pagination' } = {},
  ) {
    const count = mapOption(total, (value) => {
      const number = Number(value)
      return Number.isFinite(number) ? Math.max(0, Math.floor(number)) : 0
    })
    const current = combineOptions(page, count, (value, limit) =>
      Math.max(1, Math.min(Math.floor(Number(value) || 1), Math.max(1, limit))),
    )
    const range = combineOptions(current, count, (current, count) => ({
      current,
      count,
    }))
    const controls = combineOptions(siblingCount, showEdges, (siblings, edges) => ({
      siblings,
      edges,
    }))
    const entries = combineOptions(range, controls, ({ current, count }, { siblings, edges }) =>
      pageEntries(current, count, siblings, edges),
    )
    const renderEntry = (entry) => {
      if (typeof entry === 'number') return Pagination.page(entry, current, onSelect, disabled)
      if (entry === 'previous')
        return Pagination.control(
          'Previous',
          mapOption(current, (value) => value - 1),
          combineOptions(current, disabled, (value, off) => value <= 1 || off),
          onSelect,
          'Previous page',
        )
      if (entry === 'next')
        return Pagination.control(
          'Next',
          mapOption(current, (value) => value + 1),
          combineOptions(range, disabled, ({ current, count }, off) => current >= count || off),
          onSelect,
          'Next page',
        )
      return new Box('…', 'span').attr('aria-hidden', 'true').class(ui.tw.pagination.ellipsis)
    }
    // A dynamic list uses Jetset's keyed projection; a literal list stays static.
    super(
      typeof entries === 'function' ? reactive(entries).map(renderEntry) : entries.map(renderEntry),
      'nav',
    )
    this.attr('aria-label', label)
    this.attr('aria-disabled', disabled)
    this.class(ui.tw.pagination.base)
  }

  static page(number, current, onSelect, disabled) {
    const active = mapOption(current, (value) => number === value)
    return new Button(String(number), {
      color: mapOption(active, (value) => (value ? 'primary' : 'neutral')),
      variant: mapOption(active, (value) => (value ? 'soft' : 'ghost')),
      size: 'sm',
      disabled,
    })
      .attr(
        'aria-current',
        mapOption(active, (value) => (value ? 'page' : null)),
      )
      .attr('aria-label', `Page ${number}`)
      .class(ui.tw.pagination.item)
      .on('click', () => {
        if (!toValue(disabled)) onSelect?.(number)
      })
  }

  static control(text, page, disabled, onSelect, label) {
    return new Button(text, {
      color: 'neutral',
      variant: 'ghost',
      size: 'sm',
      disabled,
    })
      .attr('aria-label', label)
      .class(ui.tw.pagination.item)
      .on('click', () => {
        if (!toValue(disabled)) onSelect?.(toValue(page))
      })
  }
}
