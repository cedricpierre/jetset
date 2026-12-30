import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Popover extends Box {
  #placement

  #open

  constructor(label, content, { placement = 'bottom', open = false, onToggle } = {}) {
    const placementState = reactive(placement)
    const openState = reactive(open)
    super(
      [
        new Box(label, 'summary').attr('aria-haspopup', 'dialog').class('list-none cursor-pointer'),
        new Box(content, 'div').attr('role', 'dialog').class([
          ui.tw.overlay.panel,
          () => (this.#placement.value === 'bottom' ? ui.tw.overlay.popover : ''),
        ]),
      ],
      'details',
    )
    this.#placement = placementState
    this.#open = openState
    this.attr('open', this.#open)
    this.class('relative w-fit')
    this.on('toggle', (event) => onToggle?.(event.currentTarget.open))
  }
}
