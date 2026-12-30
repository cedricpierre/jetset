import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Calendar extends Box {
  #month

  #selected

  constructor({ month = 'June 2026', days = 30, selected = 18, onSelect } = {}) {
    const monthState = reactive(month)
    const selectedState = reactive(selected)
    super([
      new Box(() => this.#month.value, 'h3').class(ui.tw.text.label),
      new Box(
        Array.from(
          {
            length: days,
          },
          (_, index) =>
            new Box(String(index + 1), 'button')
              .attr('aria-pressed', () => String(index + 1 === this.#selected.value))
              .class([
                ui.tw.calendar.day,
                () => (index + 1 === this.#selected.value ? ui.tw.calendar.selected : ''),
              ])
              .on('click', () => {
                this.#selected.value = index + 1
                onSelect?.(index + 1)
              }),
        ),
        'div',
      ).class(ui.tw.calendar.grid),
    ])
    this.#month = monthState
    this.#selected = selectedState
    this.attr('role', 'group').attr('aria-label', 'Calendar')
    this.class(ui.tw.calendar.base)
  }
}
