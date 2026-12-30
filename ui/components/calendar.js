import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Calendar extends Box {
  constructor({ month = 'June 2026', days = 30, selected = 18, onSelect } = {}) {
    super([
      new Box(month, 'h3').class(ui.tw.text.label),
      new Box(
        Array.from(
          {
            length: days,
          },
          (_, index) =>
            new Box(String(index + 1), 'button')
              .attr('aria-pressed', String(index + 1 === selected))
              .class([
                ui.tw.calendar.day,
                index + 1 === selected ? ui.tw.calendar.selected : '',
              ])
              .on('click', () => onSelect?.(index + 1)),
        ),
        'div',
      ).class(ui.tw.calendar.grid),
    ])
    this.attr('role', 'group').attr('aria-label', 'Calendar')
    this.class(ui.tw.calendar.base)
  }
}
