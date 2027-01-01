import { Box, toValue, type Value } from '../../dist/index.js'
import { type InputOptions, TextInput } from './input.js'
import { ui } from './theme.js'

export interface PinInputOptions extends Pick<InputOptions, 'size' | 'disabled'> {
  length?: number
  onComplete?: (pin: string) => void
  label?: Value<string>
  mask?: Value<boolean>
}

export class PinInput extends Box {
  constructor(
    name: Value<string>,
    {
      length = 6,
      onComplete,
      label = 'PIN code',
      disabled = false,
      mask = false,
      size = 'md',
    }: PinInputOptions = {},
  ) {
    const count = Math.max(1, Math.floor(Number(length) || 1))
    const digits: string[] = []
    const fields = Array.from(
      {
        length: count,
      },
      (_, index) =>
        new TextInput(() => `${toValue(name)}-${index}`, undefined, {
          type: () => (toValue(mask) ? 'password' : 'text'),
          size,
          disabled,
        })
          .attr('inputmode', 'numeric')
          .attr('maxlength', '1')
          .attr('autocomplete', index === 0 ? 'one-time-code' : 'off')
          .attr('aria-label', () => `${toValue(label)}, digit ${index + 1} of ${count}`)
          .class('w-11 text-center')
          .on('input', (event) => {
            const input = event.currentTarget
            if (!(input instanceof HTMLInputElement)) return
            input.value = input.value.replace(/\D/g, '').slice(-1)
            digits[index] = input.value
            const next = input.parentElement?.children[index + 1]
            if (input.value && next instanceof HTMLInputElement) next.focus()
            if (digits.filter(Boolean).length === count) onComplete?.(digits.join(''))
          })
          .on('keydown', (event) => {
            const input = event.currentTarget
            if (event.key !== 'Backspace' || !(input instanceof HTMLInputElement) || input.value)
              return
            const previous = input.parentElement?.children[index - 1]
            if (previous instanceof HTMLInputElement) previous.focus()
          }),
    )
    super(fields, 'div')
    this.attr('role', 'group').attr('aria-label', label)
    this.attr('data-disabled', () => (toValue(disabled) ? 'true' : null))
    this.class(ui.tw.layout.row)
  }
}
