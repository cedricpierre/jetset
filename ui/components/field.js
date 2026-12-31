import { Box } from '../../dist/index.js'
import { combineOptions, mapOption } from './options.js'
import { ui } from './theme.js'

let nextFieldId = 0

export class FormField extends Box {
  constructor(
    label,
    control,
    { hint = '', error, required, description = '', labelHidden = false, id } = {},
  ) {
    const controlId = id ?? `jetset-field-${++nextFieldId}`
    const messageId = mapOption(controlId, (value) => `${value}-message`)
    const help = combineOptions(hint, description, (hint, description) => hint || description)
    const message = combineOptions(error, help, (error, help) => error || help)
    super(
      [
        new Box(
          combineOptions(label, required, (label, required) => (required ? `${label} *` : label)),
          'label',
        )
          .attr('for', controlId)
          .class([
            ui.tw.fieldGroup.label,
            mapOption(labelHidden, (value) => (value ? 'sr-only' : '')),
          ]),
        control,
        mapOption(message, (text) =>
          text
            ? new Box(text, 'small')
                .attr('id', messageId)
                .class([
                  ui.tw.fieldGroup.hint,
                  mapOption(error, (value) => (value ? ui.tw.fieldGroup.error : '')),
                ])
            : null,
        ),
      ],
      'div',
    )
    control.attr('id', controlId)
    control.attr(
      'aria-describedby',
      combineOptions(message, messageId, (text, id) => (text ? id : null)),
    )
    if (required !== undefined) control.attr('aria-required', required)
    if (error !== undefined) control.attr('aria-invalid', mapOption(error, Boolean))
    this.class(ui.tw.fieldGroup.base)
    this.attr(
      'data-invalid',
      mapOption(error, (value) => (value ? 'true' : null)),
    )
  }
}
