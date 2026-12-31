import { Input } from '../../dist/index.js'
import { mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class Slider extends Input {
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
    const resolvedColor = recipeKey(color, ui.tw.slider.colors, 'primary')
    const resolvedSize = recipeKey(size, ui.tw.slider.sizes, 'md')
    this.attr('min', min).attr('max', max).attr('step', step)
    this.class([
      ui.tw.slider.base,
      mapOption(resolvedSize, (key) => ui.tw.slider.sizes[key]),
      mapOption(resolvedColor, (key) => ui.tw.slider.colors[key]),
      mapOption(disabled, (value) => (value ? ui.tw.slider.disabled : '')),
    ])
    this.attr('aria-label', label)
    this.attr('disabled', disabled)
    this.attr('data-color', resolvedColor)
    this.attr('data-size', resolvedSize)
  }
}
