import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Empty extends Box {
  constructor(title, description, action) {
    super(
      [
        new Box(title, 'h3').style(ui.typography.h3),
        new Box(description, 'p').style(ui.typography.p),
        ...(action
          ? [
              action,
            ]
          : []),
      ],
      'section',
    )
    this.style({
      ...ui.surface.base,
      display: 'grid',
      justifyItems: 'center',
      textAlign: 'center',
      padding: '2.5rem',
    })
  }
}
