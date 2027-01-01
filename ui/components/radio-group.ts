import { Box, toValue, type Value } from '../../dist/index.js'
import { Radio, type RadioOptions } from './radio.js'
import { ui } from './theme.js'

type RadioGroupOption =
  | readonly [label: string, value: string, description?: Value<string>]
  | { label: string; value?: string; description?: Value<string>; disabled?: Value<boolean> }

export interface RadioGroupOptions extends RadioOptions {
  description?: Value<string>
  orientation?: Value<'vertical' | 'horizontal'>
  variant?: Value<'list' | 'card'>
  onChange?: (value: string) => void
}

export class RadioGroup extends Box {
  constructor(
    name: Value<string>,
    options: readonly RadioGroupOption[],
    selected?: Value<string | undefined>,
    {
      label = name,
      description = '',
      orientation = 'vertical',
      variant = 'list',
      color = 'primary',
      size = 'md',
      disabled = false,
      onChange,
    }: RadioGroupOptions = {},
  ) {
    const items = options.map((option) => {
      const [text, value, itemDescription] =
        'label' in option
          ? ([option.label, option.value ?? option.label, option.description] as const)
          : option
      const unavailable = () =>
        toValue(disabled) || ('disabled' in option && !!toValue(option.disabled))
      const radio = new Radio(name, value, selected, {
        color,
        size,
        disabled: unavailable,
        label: text,
      })
      if (onChange)
        radio.on('change', (event) => {
          if (event.currentTarget instanceof HTMLInputElement && event.currentTarget.checked)
            onChange(value)
        })
      return new Box(
        [
          radio,
          new Box(
            [
              new Box(text, 'span').class(ui.tw.text.label),
              () => {
                const resolvedValue = toValue(itemDescription)
                return resolvedValue ? new Box(resolvedValue, 'small').class(ui.tw.text.body) : null
              },
            ],
            'span',
          ).class(ui.tw.radioGroup.copy),
        ],
        'label',
      ).class([
        ui.tw.radioGroup.item,
        () => (toValue(variant) === 'card' ? ui.tw.radioGroup.card : ''),
        { [ui.tw.radioGroup.disabled]: unavailable },
      ])
    })
    super(
      [
        () => {
          const resolvedValue = toValue(label)
          return resolvedValue ? new Box(resolvedValue, 'legend').class(ui.tw.text.label) : null
        },
        () => {
          const resolvedValue = toValue(description)
          return resolvedValue
            ? new Box(resolvedValue, 'p').class(ui.tw.radioGroup.description)
            : null
        },
        ...items,
      ],
      'fieldset',
    )
    this.attr('aria-label', label).class([
      ui.tw.radioGroup.base,
      () => (toValue(orientation) === 'horizontal' ? ui.tw.radioGroup.horizontal : ''),
    ])
    this.attr('disabled', disabled)
    this.attr('data-orientation', orientation)
    this.attr('data-variant', variant)
    this.data('color', color)
    this.data('size', size)
  }
}
