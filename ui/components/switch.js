import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Switch extends Box {
  #checked

  #size

  #color

  #disabled

  constructor(
    checked = false,
    onChange,
    { label = 'Switch', description = '', size = 'md', color = 'primary', disabled = false } = {},
  ) {
    const state = reactive(checked)
    const sizeState = reactive(size)
    const colorState = reactive(color)
    const disabledState = reactive(disabled)
    const dimensions = () => ui.tw.switch.sizes[this.#size.value] ?? ui.tw.switch.sizes.md
    const normalizedColor = () =>
      ui.tw.switch.on[this.#color.value] ? this.#color.value : 'primary'
    const input = new Box('', 'input')
      .attr('type', 'checkbox')
      .attr('role', 'switch')
      .attr('aria-label', label)
      .attr('checked', () => this.#checked.value)
      .attr('disabled', () => this.#disabled.value)
      .class(ui.tw.switch.input)
      .on('change', (event) => {
        this.#checked.value = event.currentTarget.checked
        onChange?.(this.#checked.value)
      })
    const control = new Box(
      new Box('', 'span').class([
        ui.tw.switch.thumb,
        () => dimensions().thumb,
        () => (this.#checked.value ? dimensions().on : ''),
      ]),
      'span',
    ).class([
      ui.tw.switch.control,
      () => dimensions().base,
      () => (this.#checked.value ? ui.tw.switch.on[normalizedColor()] : ui.tw.switch.off),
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
    this.#checked = state
    this.#size = sizeState
    this.#color = colorState
    this.#disabled = disabledState
    this.attr('aria-checked', () => String(this.#checked.value))
    this.class([
      ui.tw.switch.base,
      () => (this.#disabled.value ? ui.tw.switch.disabled : ''),
    ])
    this.attr('data-size', () => (ui.tw.switch.sizes[sizeState.value] ? sizeState.value : 'md'))
    this.attr('data-color', normalizedColor)
  }
}
