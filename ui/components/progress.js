import { Progress as NativeProgress, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Progress extends NativeProgress {
  #value

  #max

  #label

  #color

  #size

  #indeterminate

  constructor(
    value,
    { max = 100, label = 'Progress', color = 'primary', size = 'md', indeterminate = false } = {},
  ) {
    const valueState = reactive(value)
    super(valueState)
    this.#value = valueState
    this.#max = reactive(max)
    this.#label = reactive(label)
    this.#color = reactive(color)
    this.#size = reactive(size)
    this.#indeterminate = reactive(indeterminate)
    this.attr('max', () => this.#max.value)
    this.attr('aria-label', this.#label)
    this.attr('aria-valuemin', '0')
    this.attr('aria-valuemax', () => String(this.#max.value))
    this.attr('value', () => (this.#indeterminate.value ? null : this.#value.value))
    this.attr('data-color', () =>
      ui.tw.progress.colors[this.#color.value] ? this.#color.value : 'primary',
    )
    this.attr('data-size', () => (ui.tw.progress.sizes[this.#size.value] ? this.#size.value : 'md'))
    this.class([
      ui.tw.progress.base,
      reactive(() => ui.tw.progress.sizes[this.#size.value] ?? ui.tw.progress.sizes.md),
      reactive(() => ui.tw.progress.colors[this.#color.value] ?? ui.tw.progress.colors.primary),
    ])
  }
}
