import { reactive, toValue } from '../../dist/index.js'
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
  const _variant = reactive(variant)
  const _size = reactive(size)
  const _color = reactive(color)
  const _invalid = reactive(invalid)
  const _disabled = reactive(disabled)
  const _highlight = reactive(highlight)
  widget.class([
    ui.tw.field.base,
    reactive(() => ui.tw.field.variants[_variant.value] ?? ui.tw.field.variants.outline),
    reactive(() => ui.tw.field.sizes[_size.value] ?? ui.tw.field.sizes.md),
    reactive(() => ui.tw.field.colors[_color.value] ?? ui.tw.field.colors.primary),
    reactive(() => (_invalid.value ? ui.tw.field.invalid : '')),
    reactive(() => (_disabled.value ? ui.tw.field.disabled : '')),
    reactive(() => (_highlight.value ? 'ring-4 ring-primary/15' : '')),
  ])
  widget.attr('disabled', _disabled)
  widget.attr('aria-invalid', _invalid)
  widget.attr('data-color', _color)
  widget.attr('data-variant', _variant)
  widget.attr('data-size', _size)
  return widget
}
