import { Input } from '../../dist/index.js'
import { ui } from './theme.js'

export class ColorPicker extends Input {
  constructor(name, value = '#34d399', { disabled = false, size = 'md', label = name } = {}) {
    super(name, value, 'color')
    const sizes = ui.tw.colorPicker.sizes
    this.attr('aria-label', label)
    this.attr('disabled', disabled)
    this.attr('data-size', sizes[size] ? size : 'md')
    this.class([
      ui.tw.colorPicker.base,
      sizes[size] ?? sizes.md,
      disabled ? ui.tw.colorPicker.disabled : '',
    ])
  }
}
