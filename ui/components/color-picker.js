import { Input, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class ColorPicker extends Input {
  constructor(name, value = '#34d399', { disabled = false, size = 'md', label = name } = {}) {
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
