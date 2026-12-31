import { Box } from '../../dist/index.js'
import { combineOptions, mapOption, recipeKey } from './options.js'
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
    const resolvedColor = recipeKey(color, ui.tw.checkbox.colors, 'primary')
    const resolvedSize = recipeKey(size, ui.tw.radio.sizes, 'md')
    const items = options.map((option) => {
      const [text, value, itemDescription] = Array.isArray(option)
        ? option
        : [
            option.label,
            option.value ?? option.label,
            option.description,
          ]
      const unavailable = combineOptions(
        disabled,
        option.disabled,
        (group, item) => group || Boolean(item),
      )
      const radio = new Radio(name, value, selected, {
        color: resolvedColor,
        size: resolvedSize,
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
              mapOption(itemDescription, (value) =>
                value ? new Box(value, 'small').class(ui.tw.text.body) : null,
              ),
            ],
            'span',
          ).class(ui.tw.radioGroup.copy),
        ],
        'label',
      ).class([
        ui.tw.radioGroup.item,
        mapOption(variant, (value) => (value === 'card' ? ui.tw.radioGroup.card : '')),
        mapOption(unavailable, (value) => (value ? ui.tw.radioGroup.disabled : '')),
      ])
    })
    super(
      [
        mapOption(label, (value) =>
          value ? new Box(value, 'legend').class(ui.tw.text.label) : null,
        ),
        mapOption(description, (value) =>
          value ? new Box(value, 'p').class(ui.tw.radioGroup.description) : null,
        ),
        ...items,
      ],
      'fieldset',
    )
    this.attr('aria-label', label).class([
      ui.tw.radioGroup.base,
      mapOption(orientation, (value) =>
        value === 'horizontal' ? ui.tw.radioGroup.horizontal : '',
      ),
    ])
    this.attr('disabled', disabled)
    this.attr('data-orientation', orientation)
    this.attr('data-variant', variant)
    this.attr('data-color', resolvedColor)
    this.attr('data-size', resolvedSize)
  }
}
