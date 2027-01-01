import { Button as NativeButton, toValue } from '../../dist/index.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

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
    const start = leadingIcon ?? icon ?? leading
    const end = trailingIcon ?? trailing
    let loadingIcon
    let startIcon
    let endIcon
    super([
      () => {
        if (toValue(loading))
          return (loadingIcon ??= new Icon('loading', { label: 'Loading' }).class('text-current'))
        const value = toValue(start)
        return typeof value === 'string' && value !== ''
          ? (startIcon ??= new Icon(start).class('text-current'))
          : value
      },
      content,
      () => {
        const value = toValue(end)
        return typeof value === 'string' && value !== ''
          ? (endIcon ??= new Icon(end).class('text-current'))
          : value
      },
    ])
    const unavailable = () => toValue(disabled) || toValue(loading)
    this.class([
      ui.tw.button.base,
      () => ui.tw.button.colors[toValue(color)]?.[toValue(variant)],
      () => ui.tw.button.sizes[toValue(size)],
      { [ui.tw.button.active]: active },
      { [ui.tw.button.disabled]: unavailable },
    ])
    this.data('color', color)
    this.data('variant', variant)
    this.data('size', size)
    this.attr('aria-label', label)
    this.attr('aria-pressed', () => (toValue(active) ? 'true' : null))
    this.attr('aria-busy', () => (toValue(loading) ? 'true' : null))
    this.attr('disabled', unavailable)
  }
}

export { Button as UIButton }
