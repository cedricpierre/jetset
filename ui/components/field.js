import { Box, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

let nextFieldId = 0

export class FormField extends Box {
  constructor(
    label,
    control,
    { hint = '', error, required, description = '', labelHidden = false, id } = {},
  ) {
    const controlId = id ?? `jetset-field-${++nextFieldId}`
    const messageId = () => `${toValue(controlId)}-message`
    const message = () => toValue(error) || toValue(hint) || toValue(description)
    const messageWidget = new Box(message, 'small')
      .attr('id', messageId)
      .class([ui.tw.fieldGroup.hint, { [ui.tw.fieldGroup.error]: error }])
    super(
      [
        new Box(() => {
          return toValue(required) ? `${toValue(label)} *` : toValue(label)
        }, 'label')
          .attr('for', controlId)
          .class([ui.tw.fieldGroup.label, { ['sr-only']: labelHidden }]),
        control,
        () => (message() ? messageWidget : null),
      ],
      'div',
    )
    control.attr('id', controlId)
    control.attr('aria-describedby', () => (message() ? messageId() : null))
    control.attr('aria-required', required)
    control.attr('aria-invalid', () => Boolean(toValue(error)))
    this.class(ui.tw.fieldGroup.base)
    this.data('invalid', () => Boolean(toValue(error)))
  }
}
