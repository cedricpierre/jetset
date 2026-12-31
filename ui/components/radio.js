import { Radio as NativeRadio, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Radio extends NativeRadio {
  #color

  #size

  #disabled

  constructor(
    name,
    value,
    selected,
    { color = 'primary', size = 'md', disabled = false, label = value } = {},
  ) {
    super(name, value, selected)
    this.#color = reactive(color)
    this.#size = reactive(size)
    this.#disabled = reactive(disabled)
    this.class([
      ui.tw.radio.base,
      reactive(() => ui.tw.radio.sizes[this.#size.value] ?? ui.tw.radio.sizes.md),
      reactive(() => ui.tw.checkbox.colors[this.#color.value] ?? ui.tw.checkbox.colors.primary),
      () => (this.#disabled.value ? ui.tw.checkbox.disabled : ''),
    ])
    this.attr('aria-label', String(label))
    this.attr('disabled', () => this.#disabled.value)
    this.attr('data-color', () =>
      ui.tw.checkbox.colors[this.#color.value] ? this.#color.value : 'primary',
    )
    this.attr('data-size', () => (ui.tw.radio.sizes[this.#size.value] ? this.#size.value : 'md'))
  }
}
