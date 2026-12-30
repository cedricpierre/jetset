import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Switch extends Box {
  constructor(
    checked = false,
    onChange,
    { label = 'Switch', description = '', size = 'md', color = 'primary', disabled = false } = {},
  ) {
    const state = reactive(checked)
    const normalizedSize = ui.tw.switch.sizes[size] ? size : 'md'
    const dimensions = ui.tw.switch.sizes[normalizedSize]
    const normalizedColor = ui.tw.switch.on[color] ? color : 'primary'
    const input = new Box('', 'input')
      .attr('type', 'checkbox')
      .attr('role', 'switch')
      .attr('aria-label', label)
      .attr('checked', () => state.value)
      .attr('disabled', disabled)
      .class(ui.tw.switch.input)
      .on('change', (event) => {
        state.value = event.currentTarget.checked
        onChange?.(state.value)
      })
    const control = new Box(
      new Box('', 'span').class([
        ui.tw.switch.thumb,
        dimensions.thumb,
        () => (state.value ? dimensions.on : 'translate-x-0'),
      ]),
      'span',
    ).class([
      ui.tw.switch.control,
      dimensions.base,
      () => (state.value ? ui.tw.switch.on[normalizedColor] : ui.tw.switch.off),
    ])
    super(
      [
        input,
        control,
        ...(label || description
          ? [
              new Box(
                [
                  ...(label
                    ? [
                        new Box(label, 'span').class(ui.tw.text.label),
                      ]
                    : []),
                  ...(description
                    ? [
                        new Box(description, 'span').class(ui.tw.switch.description),
                      ]
                    : []),
                ],
                'span',
              ).class('grid gap-0.5'),
            ]
          : []),
      ],
      'label',
    )
    this.attr('aria-checked', () => String(state.value))
    this.class([
      ui.tw.switch.base,
      disabled ? ui.tw.switch.disabled : '',
    ])
    this.attr('data-size', normalizedSize)
    this.attr('data-color', normalizedColor)
  }
}
