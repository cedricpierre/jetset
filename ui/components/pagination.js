import { Box } from '../../dist/index.js'
import { Button } from './button.js'
import { ui } from './theme.js'

export class Pagination extends Box {
  constructor(
    page,
    total,
    onSelect,
    { siblingCount = 1, showEdges = true, disabled = false, label = 'Pagination' } = {},
  ) {
    const current = Math.max(1, Math.min(Number(page) || 1, Math.max(1, total)))
    const count = Math.max(0, Math.floor(total))
    const pages = new Set([
      1,
      count,
      current,
    ])
    for (let offset = 1; offset <= siblingCount; offset++) {
      if (current - offset > 1) pages.add(current - offset)
      if (current + offset < count) pages.add(current + offset)
    }
    const sorted = [
      ...pages,
    ]
      .filter((value) => value >= 1 && value <= count)
      .sort((a, b) => a - b)
    const entries = []
    if (showEdges && count > 0)
      entries.push(
        Pagination.control(
          'Previous',
          current - 1,
          current <= 1 || disabled,
          onSelect,
          'Previous page',
        ),
      )
    let previous = 0
    for (const number of sorted) {
      if (number - previous === 2)
        entries.push(Pagination.page(previous + 1, current, onSelect, disabled))
      else if (number - previous > 2)
        entries.push(
          new Box('…', 'span').attr('aria-hidden', 'true').class(ui.tw.pagination.ellipsis),
        )
      entries.push(Pagination.page(number, current, onSelect, disabled))
      previous = number
    }
    if (showEdges && count > 0)
      entries.push(
        Pagination.control(
          'Next',
          current + 1,
          current >= count || disabled,
          onSelect,
          'Next page',
        ),
      )
    super(entries, 'nav')
    this.attr('aria-label', label)
    this.attr('aria-disabled', disabled ? 'true' : null)
    this.class(ui.tw.pagination.base)
  }

  static page(number, current, onSelect, disabled) {
    const active = number === current
    return new Button(String(number), {
      color: active ? 'primary' : 'neutral',
      variant: active ? 'soft' : 'ghost',
      size: 'sm',
    })
      .attr('aria-current', active ? 'page' : null)
      .attr('aria-label', `Page ${number}`)
      .attr('disabled', disabled)
      .class(ui.tw.pagination.item)
      .on('click', () => {
        if (!disabled) onSelect?.(number)
      })
  }

  static control(text, page, disabled, onSelect, label) {
    return new Button(text, {
      color: 'neutral',
      variant: 'ghost',
      size: 'sm',
    })
      .attr('aria-label', label)
      .attr('disabled', disabled)
      .class(ui.tw.pagination.item)
      .on('click', () => {
        if (!disabled) onSelect?.(page)
      })
  }
}
