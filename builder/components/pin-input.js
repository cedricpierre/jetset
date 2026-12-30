import { Box, Input } from '../../dist/index.js'
import { ui } from './theme.js'

export class PinInput extends Box {
  constructor(name, { length = 6, onComplete } = {}) {
    const fields = Array.from(
      {
        length,
      },
      (_, index) =>
        new Input(`${name}-${index}`, undefined, 'text')
          .attr('inputmode', 'numeric')
          .attr('maxlength', '1')
          .style({
            ...ui.field.base,
            width: '2.75rem',
            textAlign: 'center',
          })
          .on('input', (event) => {
            if (event.target.value && index < length - 1) event.target.nextElementSibling?.focus()
            if (index === length - 1) onComplete?.()
          }),
    )
    super(fields, 'div')
    this.attr('role', 'group').attr('aria-label', 'PIN code')
    this.style(ui.layout.row)
  }
}
