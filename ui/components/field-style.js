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
  const normalizedColor = ui.tw.field.colors[color] ? color : 'primary'
  const normalizedVariant = ui.tw.field.variants[variant] ? variant : 'outline'
  const normalizedSize = ui.tw.field.sizes[size] ? size : 'md'
  widget.class([
    ui.tw.field.base,
    ui.tw.field.variants[normalizedVariant],
    ui.tw.field.sizes[normalizedSize],
    ui.tw.field.colors[normalizedColor],
    invalid ? ui.tw.field.invalid : '',
    disabled ? ui.tw.field.disabled : '',
    highlight ? 'ring-4 ring-primary/15' : '',
  ])
  widget.attr('disabled', disabled)
  widget.attr('aria-invalid', invalid ? 'true' : null)
  widget.attr('data-color', normalizedColor)
  widget.attr('data-variant', normalizedVariant)
  widget.attr('data-size', normalizedSize)
  return widget
}
