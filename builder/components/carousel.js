import { Box, Button } from '../../dist/index.js'
import { ui } from './theme.js'

export class Carousel extends Box {
  constructor(items = [], { active = 0, onSelect } = {}) {
    super([
      new Box(items[active] ?? '', 'div').style({
        ...ui.surface.base,
        padding: '1.5rem',
        minHeight: '8rem',
      }),
      new Box(
        items.map((_, index) =>
          new Button(String(index + 1))
            .attr('aria-label', `Show item ${index + 1}`)
            .attr('aria-pressed', String(index === active))
            .style(ui.button.base)
            .on('click', () => onSelect?.(index)),
        ),
        'nav',
      ).style(ui.layout.row),
    ])
    this.attr('aria-roledescription', 'carousel')
    this.style(ui.layout.stack)
  }
}
