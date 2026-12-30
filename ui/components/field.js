import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class FormField extends Box {
  constructor(
    label,
    control,
    { hint = '', error = '', required = false, description = '', labelHidden = false, id } = {},
  ) {
    const controlId =
      id ??
      `jetset-field-${String(label)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')}`
    const messageId = `${controlId}-message`
    control.attr('id', controlId)
    control.attr('aria-describedby', error || hint || description ? messageId : null)
    control.attr('aria-required', required ? 'true' : null)
    super(
      [
        ...(labelHidden
          ? []
          : [
              new Box(required ? `${label} *` : label, 'label')
                .attr('for', controlId)
                .class(ui.tw.fieldGroup.label),
            ]),
        control,
        ...(description && !error && !hint
          ? [
              new Box(description, 'small').attr('id', messageId).class(ui.tw.fieldGroup.hint),
            ]
          : []),
        ...(error || hint
          ? [
              new Box(error || hint, 'small').attr('id', messageId).class([
                ui.tw.fieldGroup.hint,
                error ? ui.tw.fieldGroup.error : '',
              ]),
            ]
          : []),
      ],
      'div',
    )
    this.class(ui.tw.fieldGroup.base)
    if (error) control.attr('aria-invalid', 'true')
    this.attr('data-invalid', error ? 'true' : null)
  }
}
