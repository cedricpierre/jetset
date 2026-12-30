import { Box, Button } from '../../dist/index.js'
import { ui } from './theme.js'

export class Pagination extends Box {
  constructor(page, total, onSelect) {
    super(
      Array.from(
        {
          length: total,
        },
        (_, index) =>
          new Button(String(index + 1))
            .attr('aria-current', index + 1 === page ? 'page' : null)
            .style({
              ...ui.navigation.item,
              ...(index + 1 === page ? ui.navigation.active : {}),
            })
            .on('click', () => onSelect(index + 1)),
      ),
      'nav',
    )
    this.attr('aria-label', 'Pagination')
    this.style({
      display: 'flex',
      flexWrap: 'wrap',
      gap: '0.3rem',
    })
  }
}
