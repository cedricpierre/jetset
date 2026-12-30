import { Box } from '../../dist/index.js'
import { designTokens, ui } from './theme.js'

export class Calendar extends Box {
  constructor({ month = 'June 2026', days = 30, selected = 18, onSelect } = {}) {
    super([
      new Box(month, 'h3').style(ui.text.label),
      new Box(
        Array.from(
          {
            length: days,
          },
          (_, index) =>
            new Box(String(index + 1), 'button')
              .attr('aria-pressed', String(index + 1 === selected))
              .style({
                ...ui.navigation.item,
                justifyContent: 'center',
                ...(index + 1 === selected ? ui.navigation.active : {}),
              })
              .on('click', () => onSelect?.(index + 1)),
        ),
        'div',
      ).style({
        display: 'grid',
        gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
        gap: '0.25rem',
      }),
    ])
    this.attr('role', 'group').attr('aria-label', 'Calendar')
    this.style({
      ...ui.surface.base,
      padding: designTokens.space.medium,
      display: 'grid',
      gap: designTokens.space.medium,
      width: 'min(100%, 22rem)',
    })
  }
}
