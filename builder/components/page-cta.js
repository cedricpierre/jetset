import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageCTA extends Box {
  constructor(title, description, action) {
    super(
      [
        new Box(title, 'h2').style(ui.typography.h2),
        new Box(description, 'p').style(ui.typography.p),
        action,
      ],
      'section',
    )
    this.style({
      ...ui.surface.base,
      display: 'grid',
      justifyItems: 'start',
      gap: '0.75rem',
      padding: '2rem',
    })
  }
}
