import {
  Box,
  type Content,
  isWritableReactive,
  reactive,
  toValue,
  type Value,
} from '../../dist/index.js'
import { ui } from './theme.js'

export interface CalendarOptions {
  month?: Content
  days?: number
  selected?: Value<number>
  onSelect?: (day: number) => void
}

export class Calendar extends Box {
  constructor({ month = 'June 2026', days = 30, selected = 18, onSelect }: CalendarOptions = {}) {
    const selection = typeof selected === 'function' ? selected : reactive(selected)
    super([
      new Box(month, 'h3').class(ui.tw.text.label),
      new Box(
        Array.from(
          {
            length: days,
          },
          (_, index) =>
            new Box(String(index + 1), 'button')
              .attr('type', 'button')
              .attr('aria-pressed', () => index + 1 === toValue(selection))
              .class([
                ui.tw.calendar.day,
                () => (index + 1 === toValue(selection) ? ui.tw.calendar.selected : ''),
              ])
              .on('click', () => {
                if (isWritableReactive(selection)) selection.value = index + 1
                onSelect?.(index + 1)
              }),
        ),
        'div',
      ).class(ui.tw.calendar.grid),
    ])
    this.attr('role', 'group').attr('aria-label', 'Calendar')
    this.class(ui.tw.calendar.base)
  }
}
