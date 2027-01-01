import { Box, Checkbox, isReactive, reactive, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface SwitchOptions {
  label?: Value<string>
  description?: Value<string>
  size?: Value<keyof typeof ui.tw.switch.sizes>
  color?: Value<keyof typeof ui.tw.switch.on>
  disabled?: Value<boolean>
}

export class Switch extends Box {
  constructor(
    checked: Value<boolean> = false,
    onChange?: (checked: boolean) => void,
    {
      label = 'Switch',
      description = '',
      size = 'md',
      color = 'primary',
      disabled = false,
    }: SwitchOptions = {},
  ) {
    const state = typeof checked === 'function' || isReactive(checked) ? checked : reactive(checked)
    const input = new Checkbox(state)
      .attr('role', 'switch')
      .attr('aria-label', label)
      .attr('disabled', disabled)
      .class(ui.tw.switch.input)
    if (onChange)
      input.on('change', () => {
        if (input.element) onChange(input.element.checked)
      })
    const control = new Box(
      new Box('', 'span').class([
        ui.tw.switch.thumb,
        () => ui.tw.switch.sizes[toValue(size)]?.thumb,
        () => (toValue(state) ? ui.tw.switch.sizes[toValue(size)]?.on : ''),
      ]),
      'span',
    ).class([
      ui.tw.switch.control,
      () => ui.tw.switch.sizes[toValue(size)]?.base,
      () => (toValue(state) ? ui.tw.switch.on[toValue(color)] : ui.tw.switch.off),
    ])
    super(
      [
        input,
        control,
        () => {
          const resolvedLabel = toValue(label)
          const resolvedDescription = toValue(description)
          return resolvedLabel || resolvedDescription
            ? new Box(
                [
                  resolvedLabel ? new Box(resolvedLabel, 'span').class(ui.tw.text.label) : null,
                  resolvedDescription
                    ? new Box(resolvedDescription, 'span').class(ui.tw.switch.description)
                    : null,
                ],
                'span',
              ).class('grid gap-0.5')
            : null
        },
      ],
      'label',
    )
    this.class([ui.tw.switch.base, { [ui.tw.switch.disabled]: disabled }])
    this.data('size', size)
    this.data('color', color)
  }
}
