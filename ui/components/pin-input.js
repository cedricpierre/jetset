import { Box, Input } from '../../dist/index.js'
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
    const digits = []
    const fields = Array.from(
      {
        length: Math.max(1, length),
      },
      (_, index) =>
        new Input(`${name}-${index}`, undefined, 'text')
          .attr('inputmode', 'numeric')
          .attr('maxlength', '1')
          .attr('autocomplete', index === 0 ? 'one-time-code' : 'off')
          .attr('aria-label', `${label}, digit ${index + 1} of ${length}`)
          .attr('disabled', disabled)
          .attr('type', mask ? 'password' : 'text')
          .attr('data-size', size)
          .class([
            ui.tw.field.base,
            ui.tw.field.sizes[size] ?? ui.tw.field.sizes.md,
            'w-11 text-center',
          ])
          .on('input', (event) => {
            const input = event.currentTarget
            input.value = input.value.replace(/\D/g, '').slice(-1)
            digits[index] = input.value
            if (input.value && index < length - 1) input.parentElement?.children[index + 1]?.focus()
            if (digits.filter(Boolean).length === length) onComplete?.(digits.join(''))
          })
          .on('keydown', (event) => {
            if (event.key === 'Backspace' && !event.currentTarget.value && index > 0) {
              event.currentTarget.parentElement?.children[index - 1]?.focus()
            }
          }),
    )
    super(fields, 'div')
    this.attr('role', 'group').attr('aria-label', label)
    this.attr('data-disabled', disabled ? 'true' : null)
    this.class(ui.tw.layout.row)
  }
}
