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
    const messageId =
      isReactive(controlId) || typeof controlId === 'function'
        ? () => `${toValue(controlId)}-message`
        : `${controlId}-message`
    const help =
      isReactive(hint) ||
      typeof hint === 'function' ||
      isReactive(description) ||
      typeof description === 'function'
        ? () => toValue(hint) || toValue(description)
        : hint || description
    const message =
      isReactive(error) || typeof error === 'function' || typeof help === 'function'
        ? () => toValue(error) || toValue(help)
        : error || help
    super(
      [
        new Box(
          isReactive(label) ||
            typeof label === 'function' ||
            isReactive(required) ||
            typeof required === 'function'
            ? () => {
                const resolvedLabel = toValue(label)
                return toValue(required) ? `${resolvedLabel} *` : resolvedLabel
              }
            : required
              ? `${label} *`
              : label,
          'label',
        )
          .attr('for', controlId)
          .class([ui.tw.fieldGroup.label, { ['sr-only']: labelHidden }]),
        control,
        typeof message === 'function'
          ? () => {
              const resolvedText = toValue(message)
              return resolvedText
                ? new Box(resolvedText, 'small')
                    .attr('id', messageId)
                    .class([ui.tw.fieldGroup.hint, { [ui.tw.fieldGroup.error]: error }])
                : null
            }
          : message
            ? new Box(message, 'small')
                .attr('id', messageId)
                .class([ui.tw.fieldGroup.hint, { [ui.tw.fieldGroup.error]: error }])
            : null,
      ],
      'div',
    )
    control.attr('id', controlId)
    control.attr(
      'aria-describedby',
      typeof message === 'function' || typeof messageId === 'function'
        ? () => (toValue(message) ? toValue(messageId) : null)
        : message
          ? messageId
          : null,
    )
    if (required !== undefined) control.attr('aria-required', required)
    if (error !== undefined)
      control.attr(
        'aria-invalid',
        isReactive(error) || typeof error === 'function'
          ? () => Boolean(toValue(error))
          : Boolean(error),
      )
    this.class(ui.tw.fieldGroup.base)
    this.attr(
      'data-invalid',
      isReactive(error) || typeof error === 'function'
        ? () => (toValue(error) ? 'true' : null)
        : error
          ? 'true'
          : null,
    )
  }
}
