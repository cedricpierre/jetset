import { Box, reactive, toValue, type Value } from '../../dist/index.js'
import { Button } from './button.js'
import { ui } from './theme.js'

export interface PaginationOptions {
  siblingCount?: Value<number>
  showEdges?: Value<boolean>
  disabled?: Value<boolean>
  label?: Value<string>
}

export class Pagination extends Box {
  constructor(
    page: Value<number>,
    total: Value<number>,
    onSelect?: (page: number) => void,
    {
      siblingCount = 1,
      showEdges = true,
      disabled = false,
      label = 'Pagination',
    }: PaginationOptions = {},
  ) {
    const layout = reactive(() => {
      const limit = Number(toValue(total))
      const count = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 0
      const current = Math.max(1, Math.min(Math.floor(Number(toValue(page)) || 1), count))
      const entries: (number | 'previous' | 'next' | `gap-${number}`)[] = []
      if (count === 0) return { count, current, entries }

      const edges = toValue(showEdges)
      const siblings = Math.min(count, Math.max(0, Math.floor(Number(toValue(siblingCount)) || 0)))
      const first = Math.max(2, current - siblings)
      const last = Math.min(count - 1, current + siblings)

      if (edges) entries.push('previous')
      entries.push(1)
      if (count > 1) {
        // A single skipped page remains clickable on either side of the window.
        const before = Math.min(first, count) - 1
        if (before === 2) entries.push(2)
        else if (before > 2) entries.push('gap-1')
        for (let number = first; number <= last; number++) entries.push(number)
        const after = Math.max(last, 1)
        if (count - after === 2) entries.push(after + 1)
        else if (count - after > 2) entries.push(`gap-${after}`)
        entries.push(count)
      }
      if (edges) entries.push('next')
      return { count, current, entries }
    })
    const entries = reactive(() => layout.value.entries)

    super(
      entries.map((entry) => {
        if (typeof entry === 'number') {
          return new Button(String(entry), {
            color: () => (layout.value.current === entry ? 'primary' : 'neutral'),
            variant: () => (layout.value.current === entry ? 'soft' : 'ghost'),
            size: 'sm',
            disabled,
          })
            .attr('aria-current', () => (layout.value.current === entry ? 'page' : null))
            .attr('aria-label', `Page ${entry}`)
            .class(ui.tw.pagination.item)
            .on('click', () => {
              if (!toValue(disabled)) onSelect?.(entry)
            })
        }

        if (entry === 'previous' || entry === 'next') {
          const previous = entry === 'previous'
          const unavailable = () => {
            const { current, count } = layout.value
            return (previous ? current <= 1 : current >= count) || toValue(disabled)
          }
          return new Button(previous ? 'Previous' : 'Next', {
            color: 'neutral',
            variant: 'ghost',
            size: 'sm',
            disabled: unavailable,
          })
            .attr('aria-label', previous ? 'Previous page' : 'Next page')
            .class(ui.tw.pagination.item)
            .on('click', () => {
              if (!unavailable()) onSelect?.(layout.value.current + (previous ? -1 : 1))
            })
        }

        return new Box('…', 'span').attr('aria-hidden', 'true').class(ui.tw.pagination.ellipsis)
      }),
      'nav',
    )
    this.attr('aria-label', label)
    this.attr('aria-disabled', disabled)
    this.class(ui.tw.pagination.base)
  }
}
