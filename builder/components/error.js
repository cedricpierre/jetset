import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ErrorPage extends Box {
  constructor({ code = '404', title = 'Page not found', description = '', action } = {}) {
    super(
      [
        new Box(code, 'strong').style(ui.typography.h1),
        new Box(title, 'h1').style(ui.typography.h2),
        new Box(description, 'p').style(ui.typography.p),
        ...(action
          ? [
              action,
            ]
          : []),
      ],
      'main',
    )
    this.attr('role', 'alert')
    this.style({
      ...ui.layout.page,
      display: 'grid',
      justifyItems: 'start',
      gap: '1rem',
      paddingBlock: '5rem',
    })
  }
}
