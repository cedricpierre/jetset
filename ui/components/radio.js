import { Radio as NativeRadio } from '../../dist/index.js'
import { mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class Radio extends NativeRadio {
  constructor(
    name,
    value,
    selected,
    { color = 'primary', size = 'md', disabled = false, label = value } = {},
  ) {
    super(name, value, selected)
    const resolvedColor = recipeKey(color, ui.tw.checkbox.colors, 'primary')
    const resolvedSize = recipeKey(size, ui.tw.radio.sizes, 'md')
    this.class([
      ui.tw.radio.base,
      mapOption(resolvedSize, (key) => ui.tw.radio.sizes[key]),
      mapOption(resolvedColor, (key) => ui.tw.checkbox.colors[key]),
      mapOption(disabled, (value) => (value ? ui.tw.checkbox.disabled : '')),
    ])
    this.attr('aria-label', label)
    this.attr('disabled', disabled)
    this.attr('data-color', resolvedColor)
    this.attr('data-size', resolvedSize)
  }
}
