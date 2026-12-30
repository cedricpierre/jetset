import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Chip extends Box {
  constructor(label, { removable = false, onRemove } = {}) {
    super(
      removable
        ? [
            label,
            new Box('×', 'button')
              .attr('type', 'button')
              .attr('aria-label', `Remove ${label}`)
              .on('click', onRemove),
          ]
        : label,
      'span',
    )
    this.style(ui.chip.base)
  }
}
