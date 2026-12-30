import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Popover extends Box {
  constructor(label, content) {
    super(
      [
        new Box(label, 'summary').style(ui.button.base),
        new Box(content, 'div').style(ui.overlay.panel),
      ],
      'details',
    )
    this.style({
      position: 'relative',
      width: 'fit-content',
    })
  }
}
