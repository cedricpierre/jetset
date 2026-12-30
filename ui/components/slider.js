import { Input } from '../../dist/index.js'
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
    this.attr('min', String(min)).attr('max', String(max)).attr('step', String(step))
    const normalizedColor = ui.tw.slider.colors[color] ? color : 'primary'
    const normalizedSize = ui.tw.slider.sizes[size] ? size : 'md'
    this.class([
      ui.tw.slider.base,
      ui.tw.slider.sizes[normalizedSize],
      ui.tw.slider.colors[normalizedColor],
      disabled ? ui.tw.slider.disabled : '',
    ])
    this.attr('aria-label', label)
    this.attr('disabled', disabled)
    this.attr('data-color', normalizedColor)
    this.attr('data-size', normalizedSize)
  }
}
