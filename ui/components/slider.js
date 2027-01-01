import { Input, toValue } from '../../dist/index.js'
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
    this.attr('min', min).attr('max', max).attr('step', step)
    this.class([
      ui.tw.slider.base,
      () => ui.tw.slider.sizes[toValue(size)],
      () => ui.tw.slider.colors[toValue(color)],
      { [ui.tw.slider.disabled]: disabled },
    ])
    this.attr('aria-label', label)
    this.attr('disabled', disabled)
    this.data('color', color)
    this.data('size', size)
  }
}
