import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Toast extends Box {
  constructor(title, description = '') {
    super(
      [
        new Box(title, 'strong').style(ui.text.label),
        ...(description
          ? [
              new Box(description, 'p').style(ui.typography.p),
            ]
          : []),
      ],
      'div',
    )
    this.attr('role', 'status')
    this.attr('aria-live', 'polite')
    this.style(ui.toast.base)
  }
}
