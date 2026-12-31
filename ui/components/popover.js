import { Box, Details } from '../../dist/index.js'
import { mapOption } from './options.js'
import { ui } from './theme.js'

export class Popover extends Details {
  constructor(label, content, { placement = 'bottom', open = false, onToggle } = {}) {
    super(
      [
        new Box(label, 'summary').attr('aria-haspopup', 'dialog').class('list-none cursor-pointer'),
        new Box(content, 'div')
          .attr('role', 'dialog')
          .class([
            ui.tw.overlay.panel,
            mapOption(placement, (value) => (value === 'bottom' ? ui.tw.overlay.popover : '')),
          ]),
      ],
      open,
    )
    this.class('relative w-fit')
    if (onToggle) this.on('toggle', (event) => onToggle(event.currentTarget.open))
  }
}
