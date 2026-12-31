import { Checkbox as NativeCheckbox } from '../../dist/index.js'
import { mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class Checkbox extends NativeCheckbox {
  constructor(
    checked,
    {
      label = '',
      color = 'primary',
      size = 'md',
      disabled = false,
      indeterminate = false,
      value,
      invalid = false,
    } = {},
  ) {
    super(checked)
    const resolvedColor = recipeKey(color, ui.tw.checkbox.colors, 'primary')
    const resolvedSize = recipeKey(size, ui.tw.checkbox.sizes, 'md')
    this.class([
      ui.tw.checkbox.base,
      mapOption(resolvedSize, (key) => ui.tw.checkbox.sizes[key]),
      mapOption(resolvedColor, (key) => ui.tw.checkbox.colors[key]),
      mapOption(disabled, (value) => (value ? ui.tw.checkbox.disabled : '')),
    ])
    this.attr(
      'aria-label',
      mapOption(label, (value) => value || null),
    )
    if (value !== undefined) this.attr('value', value)
    this.attr('disabled', disabled)
    this.attr('aria-invalid', invalid)
    this.attr(
      'aria-checked',
      mapOption(indeterminate, (value) => (value ? 'mixed' : null)),
    )
    this.attr('data-color', resolvedColor)
    this.attr('data-size', resolvedSize)
    this.bind(
      indeterminate,
      (element, value) => {
        element.indeterminate = value
      },
      {
        event: 'change',
        read: (element) => element.indeterminate,
      },
    )
  }
}
