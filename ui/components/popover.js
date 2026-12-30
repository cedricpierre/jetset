import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Popover extends Box {
  constructor(label, content, { placement = 'bottom', open = false, onToggle } = {}) {
    super(
      [
        new Box(label, 'summary').attr('aria-haspopup', 'dialog').class('list-none cursor-pointer'),
        new Box(content, 'div').attr('role', 'dialog').class([
          ui.tw.overlay.panel,
          placement === 'right' ? 'left-[calc(100%+0.5rem)] top-0' : '',
          placement === 'left' ? 'right-[calc(100%+0.5rem)] left-auto top-0' : '',
          placement === 'bottom' ? ui.tw.overlay.popover : '',
        ]),
      ],
      'details',
    )
    this.attr('open', open)
    this.class('relative w-fit')
    this.on('toggle', (event) => onToggle?.(event.currentTarget.open))
  }
}
