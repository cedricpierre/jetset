import { Select as NativeSelect, Option, reactive } from '../../dist/index.js'
import { styleField } from './field-style.js'

export class Select extends NativeSelect {
  #multiple

  #disabled

  #invalid

  #color

  #variant

  #size

  #highlight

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
    const multipleState = reactive(multiple)
    const disabledState = reactive(disabled)
    const invalidState = reactive(invalid)
    const colorState = reactive(color)
    const variantState = reactive(variant)
    const sizeState = reactive(size)
    const highlightState = reactive(highlight)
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
        const nativeOption = new Option(String(label), String(optionValue))
        if (optionDisabled) nativeOption.attr('disabled', true)
        return nativeOption
      }),
    ]
    super(name, nativeOptions, value, {
      multiple,
    })
    this.#multiple = multipleState
    this.#disabled = disabledState
    this.#invalid = invalidState
    this.#color = colorState
    this.#variant = variantState
    this.#size = sizeState
    this.#highlight = highlightState
    this.attr('multiple', this.#multiple)
    styleField(this, {
      color: this.#color,
      variant: this.#variant,
      size: this.#size,
      disabled: this.#disabled,
      invalid: this.#invalid,
      highlight: this.#highlight,
    })
    this.attr('aria-required', null)
  }
}
