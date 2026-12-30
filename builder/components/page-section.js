import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageSection extends Box {
  constructor(title, content, description = '') {
    super(
      [
        new Box(title, 'h2').style(ui.typography.h2),
        ...(description
          ? [
              new Box(description, 'p').style(ui.typography.p),
            ]
          : []),
        content,
      ],
      'section',
    )
    this.style(ui.layout.stack)
  }
}
