import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageHeader extends Box {
  constructor(title, description = '', actions = []) {
    super(
      [
        new Box(title, 'h1').style(ui.typography.h1),
        new Box(description, 'p').style(ui.typography.p),
        ...actions,
      ],
      'header',
    )
    this.style({
      display: 'grid',
      gap: '0.75rem',
      justifyItems: 'start',
    })
  }
}
