import { Button as NativeButton } from '../../dist/index.js'
import { Icon } from './icon.js'
import { colorVariant, combineOptions, mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

function iconContent(value) {
  return typeof value === 'string' && value !== '' ? new Icon(value).class('text-current') : value
}

export class Button extends NativeButton {
  constructor(
    content = '',
    {
      color = 'primary',
      variant = 'solid',
      size = 'md',
      disabled = false,
      loading = false,
      active = false,
      icon,
      leading,
      trailing,
      leadingIcon,
      trailingIcon,
      label,
    } = {},
  ) {
    super([
      combineOptions(loading, leadingIcon ?? icon ?? leading, (busy, value) =>
        busy
          ? iconContent('loading').attr('aria-label', 'Loading').attr('aria-hidden', 'false')
          : iconContent(value),
      ),
      content,
      mapOption(trailingIcon ?? trailing, iconContent),
    ])
    const recipe = colorVariant(color, variant, ui.tw.button.colors, 'primary', 'solid')
    const resolvedSize = recipeKey(size, ui.tw.button.sizes, 'md')
    const unavailable = combineOptions(disabled, loading, (off, busy) => off || busy)
    this.class([
      ui.tw.button.base,
      recipe.classes,
      mapOption(resolvedSize, (key) => ui.tw.button.sizes[key]),
      mapOption(active, (value) => (value ? ui.tw.button.active : '')),
      mapOption(unavailable, (value) => (value ? ui.tw.button.disabled : '')),
    ])
    this.attr('data-color', recipe.color)
    this.attr('data-variant', recipe.variant)
    this.attr('data-size', resolvedSize)
    this.attr('aria-label', label)
    this.attr(
      'aria-pressed',
      mapOption(active, (value) => (value ? 'true' : null)),
    )
    this.attr(
      'aria-busy',
      mapOption(loading, (value) => (value ? 'true' : null)),
    )
    this.attr('disabled', unavailable)
  }
}

export { Button as UIButton }
