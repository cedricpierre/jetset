import { Button as NativeButton, type Content, toValue, type Value } from '../../dist/index.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

export interface ButtonOptions {
  color?: Value<keyof typeof ui.tw.button.colors>
  variant?: Value<keyof typeof ui.tw.button.colors.primary>
  size?: Value<keyof typeof ui.tw.button.sizes>
  disabled?: Value<boolean>
  loading?: Value<boolean>
  active?: Value<boolean>
  icon?: Content
  leading?: Content
  trailing?: Content
  leadingIcon?: Content
  trailingIcon?: Content
  label?: Value<string | null | undefined>
}

export class Button extends NativeButton {
  constructor(
    content: Content = '',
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
    }: ButtonOptions = {},
  ) {
    const start = leadingIcon ?? icon ?? leading
    const end = trailingIcon ?? trailing
    super([
      () => {
        const value = toValue(start)
        if (typeof value === 'string' && value !== '') {
          return new Icon(value, { size }).class('text-current')
        }
        return value
      },
      content,
      () => {
        const value = toValue(end)
        if (typeof value !== 'string' || value === '') return value
        return new Icon(value, { size }).class('text-current')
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
