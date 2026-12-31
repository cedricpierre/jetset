import { mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export function styleField(
  widget,
  {
    color = 'primary',
    variant = 'outline',
    size = 'md',
    invalid = false,
    disabled = false,
    highlight = false,
  } = {},
) {
  const resolvedColor = recipeKey(color, ui.tw.field.colors, 'primary')
  const resolvedVariant = recipeKey(variant, ui.tw.field.variants, 'outline')
  const resolvedSize = recipeKey(size, ui.tw.field.sizes, 'md')
  return widget
    .class([
      ui.tw.field.base,
      mapOption(resolvedVariant, (key) => ui.tw.field.variants[key]),
      mapOption(resolvedSize, (key) => ui.tw.field.sizes[key]),
      mapOption(resolvedColor, (key) => ui.tw.field.colors[key]),
      mapOption(invalid, (value) => (value ? ui.tw.field.invalid : '')),
      mapOption(disabled, (value) => (value ? ui.tw.field.disabled : '')),
      mapOption(highlight, (value) => (value ? 'ring-4 ring-primary/15' : '')),
    ])
    .attr('disabled', disabled)
    .attr('aria-invalid', invalid)
    .attr('data-color', resolvedColor)
    .attr('data-variant', resolvedVariant)
    .attr('data-size', resolvedSize)
}
