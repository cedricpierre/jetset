import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class FormField extends Box {
  constructor(label, control, { hint = '', error = '', required = false } = {}) {
    super(
      [
        new Box(required ? `${label} *` : label, 'label').style(ui.text.label),
        control,
        new Box(error || hint, 'small').style({
          ...ui.fieldGroup.hint,
          color: error ? ui.badge.error.color : ui.text.body.color,
        }),
      ],
      'div',
    )
    this.style(ui.fieldGroup.base)
    if (error) this.attr('aria-invalid', 'true')
  }
}
