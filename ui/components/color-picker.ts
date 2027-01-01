import { Input, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface ColorPickerOptions {
  disabled?: Value<boolean>
  size?: Value<keyof typeof ui.tw.colorPicker.sizes>
  label?: Value<string>
}

export class ColorPicker extends Input {
  constructor(
    name: Value<string>,
    value: Value<string> = '#34d399',
    { disabled = false, size = 'md', label = name }: ColorPickerOptions = {},
  ) {
    super(name, value, 'color')
    this.attr('aria-label', label)
    this.attr('disabled', disabled)
    this.data('size', size)
    this.class([
      ui.tw.colorPicker.base,
      () => ui.tw.colorPicker.sizes[toValue(size)],
      { [ui.tw.colorPicker.disabled]: disabled },
    ])
  }
}
