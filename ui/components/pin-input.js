import { Box, isReactive, toValue } from '../../dist/index.js'
import { TextInput } from './input.js'
import { ui } from './theme.js'

export class PinInput extends Box {
  constructor(
    name,
    {
      length = 6,
      onComplete,
      label = 'PIN code',
      disabled = false,
      mask = false,
      size = 'md',
    } = {},
  ) {
    const count = Math.max(1, Math.floor(Number(length) || 1))
    const digits = []
    const fields = Array.from(
      {
        length: count,
      },
      (_, index) =>
        new TextInput(
          isReactive(name) || typeof name === 'function'
            ? () => `${toValue(name)}-${index}`
            : `${name}-${index}`,
          undefined,
          {
            type:
              isReactive(mask) || typeof mask === 'function'
                ? () => (toValue(mask) ? 'password' : 'text')
                : mask
                  ? 'password'
                  : 'text',
            size,
            disabled,
          },
        )
          .attr('inputmode', 'numeric')
          .attr('maxlength', '1')
          .attr('autocomplete', index === 0 ? 'one-time-code' : 'off')
          .attr(
            'aria-label',
            isReactive(label) || typeof label === 'function'
              ? () => `${toValue(label)}, digit ${index + 1} of ${count}`
              : `${label}, digit ${index + 1} of ${count}`,
          )
          .class('w-11 text-center')
          .on('input', (event) => {
            const input = event.currentTarget
            input.value = input.value.replace(/\D/g, '').slice(-1)
            digits[index] = input.value
            if (input.value && index < count - 1) input.parentElement?.children[index + 1]?.focus()
            if (digits.filter(Boolean).length === count) onComplete?.(digits.join(''))
          })
          .on('keydown', (event) => {
            if (event.key === 'Backspace' && !event.currentTarget.value && index > 0) {
              event.currentTarget.parentElement?.children[index - 1]?.focus()
            }
          }),
    )
    super(fields, 'div')
    this.attr('role', 'group').attr('aria-label', label)
    this.attr(
      'data-disabled',
      isReactive(disabled) || typeof disabled === 'function'
        ? () => (toValue(disabled) ? 'true' : null)
        : disabled
          ? 'true'
          : null,
    )
    this.class(ui.tw.layout.row)
  }
}
