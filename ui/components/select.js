import { Select as NativeSelect, Option } from '../../dist/index.js'
import { styleField } from './field-style.js'

export class Select extends NativeSelect {
  constructor(
    name,
    options = [],
    value,
    {
      placeholder = '',
      multiple = false,
      disabled = false,
      invalid = false,
      color = 'primary',
      variant = 'outline',
      size = 'md',
      highlight = false,
    } = {},
  ) {
    const nativeOptions = [
      ...(placeholder
        ? [
            new Option(placeholder, '').disabled(true).selected(value === undefined),
          ]
        : []),
      ...options.map((option) => {
        const [label, optionValue, optionDisabled] = Array.isArray(option)
          ? option
          : typeof option === 'object'
            ? [
                option.label,
                option.value ?? option.label,
                option.disabled,
              ]
            : [
                option,
                option,
                false,
              ]
        const nativeOption = new Option(String(label), String(optionValue))
        if (optionDisabled) nativeOption.disabled(true)
        return nativeOption
      }),
    ]
    super(name, nativeOptions, value, {
      multiple,
    })
    styleField(this, {
      color,
      variant,
      size,
      disabled,
      invalid,
      highlight,
    })
    this.attr('aria-required', null)
  }
}
