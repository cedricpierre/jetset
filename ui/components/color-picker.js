import { Input, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class ColorPicker extends Input {
  #disabled

  #size

  #label

  constructor(name, value = '#34d399', { disabled = false, size = 'md', label = name } = {}) {
    super(name, value, 'color')
    this.#disabled = reactive(disabled)
    this.#size = reactive(size)
    this.#label = reactive(label)
    this.attr('aria-label', this.#label)
    this.attr('disabled', this.#disabled)
    this.attr('data-size', () =>
      ui.tw.colorPicker.sizes[this.#size.value] ? this.#size.value : 'md',
    )
    this.class([
      ui.tw.colorPicker.base,
      reactive(() => ui.tw.colorPicker.sizes[this.#size.value] ?? ui.tw.colorPicker.sizes.md),
      () => (this.#disabled.value ? ui.tw.colorPicker.disabled : ''),
    ])
  }
}
