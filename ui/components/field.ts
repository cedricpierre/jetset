import { Box, toValue, type Value, type Widget } from '../../dist/index.js'
import { ui } from './theme.js'

let nextFieldId = 0

export interface FormFieldOptions {
  hint?: Value<string>
  error?: Value<string | boolean>
  required?: Value<boolean>
  description?: Value<string>
  labelHidden?: Value<boolean>
  id?: Value<string>
}

export class FormField extends Box {
  constructor(
    label: Value<string>,
    control: Widget,
    {
      hint = '',
      error,
      required,
      description = '',
      labelHidden = false,
      id,
    }: FormFieldOptions = {},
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
                .class([
                  ui.tw.fieldGroup.hint,
                  { [ui.tw.fieldGroup.error]: () => Boolean(toValue(error)) },
                ])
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
