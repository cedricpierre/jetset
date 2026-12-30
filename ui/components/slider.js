import { Input, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Slider extends Input {
  #min

  #max

  #step

  #color

  #size

  #disabled

  #label

  constructor(
    name,
    value,
    {
      min = 0,
      max = 100,
      step = 1,
      color = 'primary',
      size = 'md',
      disabled = false,
      label = name,
    } = {},
  ) {
    super(name, value, 'range')
    this.#min = reactive(min)
    this.#max = reactive(max)
    this.#step = reactive(step)
    this.#color = reactive(color)
    this.#size = reactive(size)
    this.#disabled = reactive(disabled)
    this.#label = reactive(label)
    this.attr('min', () => String(this.#min.value))
      .attr('max', () => String(this.#max.value))
      .attr('step', () => String(this.#step.value))
    this.class([
      ui.tw.slider.base,
      reactive(() => ui.tw.slider.sizes[this.#size.value] ?? ui.tw.slider.sizes.md),
      reactive(() => ui.tw.slider.colors[this.#color.value] ?? ui.tw.slider.colors.primary),
      () => (this.#disabled.value ? ui.tw.slider.disabled : ''),
    ])
    this.attr('aria-label', this.#label)
    this.attr('disabled', this.#disabled)
    this.attr('data-color', () =>
      ui.tw.slider.colors[this.#color.value] ? this.#color.value : 'primary',
    )
    this.attr('data-size', () => (ui.tw.slider.sizes[this.#size.value] ? this.#size.value : 'md'))
  }
}
