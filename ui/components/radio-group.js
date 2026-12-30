import { Box, reactive } from '../../dist/index.js'
import { Radio } from './radio.js'
import { ui } from './theme.js'

export class RadioGroup extends Box {
  #orientation

  #variant

  #disabled

  #color

  #size

  constructor(
    name,
    options,
    selected,
    {
      label = name,
      description = '',
      orientation = 'vertical',
      variant = 'list',
      color = 'primary',
      size = 'md',
      disabled = false,
      onChange,
    } = {},
  ) {
    const orientationState = reactive(orientation)
    const variantState = reactive(variant)
    const disabledState = reactive(disabled)
    const colorState = reactive(color)
    const sizeState = reactive(size)
    const items = options.map((option) => {
      const [text, value, itemDescription] = Array.isArray(option)
        ? option
        : [
            option.label,
            option.value ?? option.label,
            option.description,
          ]
      const radio = new Radio(name, value, selected, {
        color: colorState,
        size: sizeState,
        disabled: disabledState,
        label: text,
      })
      radio.on('change', () => onChange?.(value))
      return new Box(
        [
          radio,
          new Box(
            [
              new Box(text, 'span').class(ui.tw.text.label),
              ...(itemDescription
                ? [
                    new Box(itemDescription, 'small').class(ui.tw.text.body),
                  ]
                : []),
            ],
            'span',
          ).class(ui.tw.radioGroup.copy),
        ],
        'label',
      ).class([
        ui.tw.radioGroup.item,
        () => (this.#variant.value === 'card' ? ui.tw.radioGroup.card : ''),
        () => (this.#disabled.value ? ui.tw.radioGroup.disabled : ''),
      ])
    })
    super(
      [
        ...(label
          ? [
              new Box(label, 'legend').class(ui.tw.text.label),
            ]
          : []),
        ...(description
          ? [
              new Box(description, 'p').class(ui.tw.radioGroup.description),
            ]
          : []),
        ...items,
      ],
      'fieldset',
    )
    this.#orientation = orientationState
    this.#variant = variantState
    this.#disabled = disabledState
    this.#color = colorState
    this.#size = sizeState
    this.attr('aria-label', label).class([
      ui.tw.radioGroup.base,
      () => (this.#orientation.value === 'horizontal' ? ui.tw.radioGroup.horizontal : ''),
    ])
    this.attr('data-orientation', this.#orientation)
    this.attr('data-variant', this.#variant)
    this.attr('data-color', () =>
      ui.tw.checkbox.colors[this.#color.value] ? this.#color.value : 'primary',
    )
    this.attr('data-size', () => (ui.tw.radio.sizes[this.#size.value] ? this.#size.value : 'md'))
  }
}
