import { Input, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface SliderOptions {
  min?: Value<number | string>
  max?: Value<number | string>
  step?: Value<number | string>
  color?: Value<keyof typeof ui.tw.slider.colors>
  size?: Value<keyof typeof ui.tw.slider.sizes>
  disabled?: Value<boolean>
  label?: Value<string>
}

export class Slider extends Input {
  constructor(
    name: Value<string>,
    value?: Value<string>,
    {
      min = 0,
      max = 100,
      step = 1,
      color = 'primary',
      size = 'md',
      disabled = false,
      label = name,
    }: SliderOptions = {},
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
