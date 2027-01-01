import { Box, isReactive, toValue } from '../../dist/index.js'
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
    super(
      [
        new Box(() => {
          return toValue(required) ? `${toValue(label)} *` : toValue(label)
        }, 'label')
          .attr('for', controlId)
          .class([ui.tw.fieldGroup.label, { ['sr-only']: labelHidden }]),
        control,
        () => {
          const text = message()
          return text
            ? new Box(text, 'small')
                .attr('id', messageId)
                .class([ui.tw.fieldGroup.hint, { [ui.tw.fieldGroup.error]: error }])
            : null
        },
      ],
      'div',
    )
    control.attr('id', controlId)
    control.attr('aria-describedby', () => messageId())
    control.attr('aria-required', required)
    control.attr('aria-invalid', () => Boolean(toValue(error)))
    this.class(ui.tw.fieldGroup.base)
    this.data('invalid', () => Boolean(toValue(error)))
  }
}
