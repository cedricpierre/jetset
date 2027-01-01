import { Box, isReactive, toValue } from '../../dist/index.js'
import { Radio } from './radio.js'
import { ui } from './theme.js'

export class RadioGroup extends Box {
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
    const items = options.map((option) => {
      const [text, value, itemDescription] = Array.isArray(option)
        ? option
        : [option.label, option.value ?? option.label, option.description]
      const unavailable =
        isReactive(disabled) ||
        typeof disabled === 'function' ||
        isReactive(option.disabled) ||
        typeof option.disabled === 'function'
          ? () => toValue(disabled) || Boolean(toValue(option.disabled))
          : disabled || Boolean(option.disabled)
      const radio = new Radio(name, value, selected, {
        color,
        size,
        disabled: unavailable,
        label: text,
      })
      if (onChange)
        radio.on('change', (event) => {
          if (event.currentTarget.checked) onChange(value)
        })
      return new Box(
        [
          radio,
          new Box(
            [
              new Box(text, 'span').class(ui.tw.text.label),
              isReactive(itemDescription) || typeof itemDescription === 'function'
                ? () => {
                    const resolvedValue = toValue(itemDescription)
                    return resolvedValue
                      ? new Box(resolvedValue, 'small').class(ui.tw.text.body)
                      : null
                  }
                : itemDescription
                  ? new Box(itemDescription, 'small').class(ui.tw.text.body)
                  : null,
            ],
            'span',
          ).class(ui.tw.radioGroup.copy),
        ],
        'label',
      ).class([
        ui.tw.radioGroup.item,
        isReactive(variant) || typeof variant === 'function'
          ? () => (toValue(variant) === 'card' ? ui.tw.radioGroup.card : '')
          : variant === 'card'
            ? ui.tw.radioGroup.card
            : '',
        { [ui.tw.radioGroup.disabled]: unavailable },
      ])
    })
    super(
      [
        isReactive(label) || typeof label === 'function'
          ? () => {
              const resolvedValue = toValue(label)
              return resolvedValue ? new Box(resolvedValue, 'legend').class(ui.tw.text.label) : null
            }
          : label
            ? new Box(label, 'legend').class(ui.tw.text.label)
            : null,
        isReactive(description) || typeof description === 'function'
          ? () => {
              const resolvedValue = toValue(description)
              return resolvedValue
                ? new Box(resolvedValue, 'p').class(ui.tw.radioGroup.description)
                : null
            }
          : description
            ? new Box(description, 'p').class(ui.tw.radioGroup.description)
            : null,
        ...items,
      ],
      'fieldset',
    )
    this.attr('aria-label', label).class([
      ui.tw.radioGroup.base,
      isReactive(orientation) || typeof orientation === 'function'
        ? () => (toValue(orientation) === 'horizontal' ? ui.tw.radioGroup.horizontal : '')
        : orientation === 'horizontal'
          ? ui.tw.radioGroup.horizontal
          : '',
    ])
    this.attr('disabled', disabled)
    this.attr('data-orientation', orientation)
    this.attr('data-variant', variant)
    this.data('color', color)
    this.data('size', size)
  }
}
