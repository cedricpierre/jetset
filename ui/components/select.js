import { Select as NativeSelect, Option, toValue } from '../../dist/index.js'
import { styleField } from './field-style.js'
import { mapOption } from './options.js'

export class Select extends NativeSelect {
  constructor(
    name,
    options = [],
    value,
    { placeholder = '', multiple = false, ...fieldOptions } = {},
  ) {
    const nativeOptions = [
      ...(placeholder
        ? [
            new Option(placeholder, '')
              .attr('disabled', true)
              .attr('selected', value === undefined),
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
        const nativeOption = new Option(mapOption(label, String), mapOption(optionValue, String))
        nativeOption.attr('disabled', optionDisabled ?? false)
        return nativeOption
      }),
    ]
    super(name, nativeOptions, value, {
      multiple: toValue(multiple),
    })
    styleField(this, fieldOptions)
    this.attr('aria-required', null)
  }
}
