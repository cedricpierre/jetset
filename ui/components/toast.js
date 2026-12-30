import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Toast extends Box {
  constructor(title, description = '') {
    super(
      [
        new Box(title, 'strong').class(ui.tw.text.label),
        ...(description
          ? [
              new Box(description, 'p').class(ui.tw.typography.p),
            ]
          : []),
      ],
      'div',
    )
    this.attr('role', 'status')
    this.attr('aria-live', 'polite')
    this.class(ui.tw.toast.base)
  }
}
