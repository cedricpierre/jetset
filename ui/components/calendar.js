import { Box, isWritableReactive } from '../../dist/index.js'
import { interactiveState, mapOption } from './options.js'
import { ui } from './theme.js'

export class Calendar extends Box {
  constructor({ month = 'June 2026', days = 30, selected = 18, onSelect } = {}) {
    const selection = interactiveState(selected)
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
              .attr(
                'aria-pressed',
                mapOption(selection, (value) => index + 1 === value),
              )
              .class([
                ui.tw.calendar.day,
                mapOption(selection, (value) =>
                  index + 1 === value ? ui.tw.calendar.selected : '',
                ),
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
