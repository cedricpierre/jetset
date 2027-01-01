import { Box, type Content, Details, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface PopoverOptions {
  placement?: Value<'bottom' | 'inline'>
  open?: Value<boolean>
  onToggle?: (open: boolean) => void
}

export class Popover extends Details {
  constructor(
    label: Content,
    content: Content,
    { placement = 'bottom', open = false, onToggle }: PopoverOptions = {},
  ) {
    super(
      [
        new Box(label, 'summary').attr('aria-haspopup', 'dialog').class('list-none cursor-pointer'),
        new Box(content, 'div')
          .attr('role', 'dialog')
          .class([
            ui.tw.overlay.panel,
            () => (toValue(placement) === 'bottom' ? ui.tw.overlay.popover : ''),
          ]),
      ],
      open,
    )
    this.class('relative w-fit')
    if (onToggle)
      this.on('toggle', () => {
        if (this.element) onToggle(this.element.open)
      })
  }
}
