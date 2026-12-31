import { Input } from '../../dist/index.js'
import { mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class ColorPicker extends Input {
  constructor(name, value = '#34d399', { disabled = false, size = 'md', label = name } = {}) {
    super(name, value, 'color')
    const resolvedSize = recipeKey(size, ui.tw.colorPicker.sizes, 'md')
    this.attr('aria-label', label)
    this.attr('disabled', disabled)
    this.attr('data-size', resolvedSize)
    this.class([
      ui.tw.colorPicker.base,
      mapOption(resolvedSize, (key) => ui.tw.colorPicker.sizes[key]),
      mapOption(disabled, (value) => (value ? ui.tw.colorPicker.disabled : '')),
    ])
  }
}
