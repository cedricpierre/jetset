import { Box } from '../../dist/index.js'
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
        : [
            option.label,
            option.value ?? option.label,
            option.description,
          ]
      const radio = new Radio(name, value, selected, {
        color,
        size,
        disabled,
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
        variant === 'card' ? ui.tw.radioGroup.card : '',
        disabled ? ui.tw.radioGroup.disabled : '',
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
    this.attr('aria-label', label).class([
      ui.tw.radioGroup.base,
      orientation === 'horizontal' ? ui.tw.radioGroup.horizontal : '',
    ])
    this.attr('data-orientation', orientation)
    this.attr('data-variant', variant)
  }
}
