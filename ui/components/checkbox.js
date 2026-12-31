import { Checkbox as NativeCheckbox, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Checkbox extends NativeCheckbox {
  #color

  #size

  #disabled

  #invalid

  #indeterminate

  constructor(
    checked,
    {
      label = '',
      color = 'primary',
      size = 'md',
      disabled = false,
      indeterminate = false,
      value,
      invalid = false,
    } = {},
  ) {
    super(checked)
    this.#color = reactive(color)
    this.#size = reactive(size)
    this.#disabled = reactive(disabled)
    this.#invalid = reactive(invalid)
    this.#indeterminate = reactive(indeterminate)

    this.class([
      ui.tw.checkbox.base,
      reactive(() => ui.tw.checkbox.sizes[this.#size.value] ?? ui.tw.checkbox.sizes.md),
      reactive(() => ui.tw.checkbox.colors[this.#color.value] ?? ui.tw.checkbox.colors.primary),
      () => (this.#disabled.value ? ui.tw.checkbox.disabled : ''),
    ])
    if (label) this.attr('aria-label', label)
    if (value !== undefined) this.attr('value', String(value))
    this.attr('disabled', () => this.#disabled.value)
    this.attr('aria-invalid', () => (this.#invalid.value ? 'true' : null))
    this.attr('aria-checked', () => (this.#indeterminate.value ? 'mixed' : null))
    this.attr('data-color', () =>
      ui.tw.checkbox.colors[this.#color.value] ? this.#color.value : 'primary',
    )
    this.attr('data-size', () => (ui.tw.checkbox.sizes[this.#size.value] ? this.#size.value : 'md'))
  }

  onMount() {
    if (this.element) this.element.indeterminate = this.#indeterminate.value
  }
}
