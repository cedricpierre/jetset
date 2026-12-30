import { Button as NativeButton, reactive } from '../../dist/index.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

export class Button extends NativeButton {
  constructor(
    content = '',
    {
      color = 'primary',
      variant = 'solid',
      size = 'md',
      onClick,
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
    const legacyColors = {
      primary: 'primary',
      secondary: 'secondary',
      success: 'success',
      info: 'info',
      warning: 'warning',
      danger: 'error',
      error: 'error',
      neutral: 'neutral',
    }
    if (legacyColors[variant]) {
      color = legacyColors[variant]
      variant = 'solid'
    }
    const sizes = {
      small: 'sm',
      medium: 'md',
      large: 'lg',
    }
    const makeIcon = (name) =>
      typeof name === 'string' ? new Icon(name).class('text-current') : name
    size = sizes[size] ?? size
    const normalizedColor = ui.button.colors[color] ? color : 'primary'
    const normalizedVariant = ui.button.colors[normalizedColor][variant] ? variant : 'solid'
    const normalizedSize = ui.button.sizes[size] ? size : 'md'
    const left = loading
      ? makeIcon('loading').attr('aria-label', 'Loading').attr('aria-hidden', 'false')
      : leadingIcon
        ? makeIcon(leadingIcon)
        : icon
          ? makeIcon(icon)
          : leading
    const right = trailingIcon ? makeIcon(trailingIcon) : trailing
    const parts = [
      left,
      content,
      right,
    ].filter((part) => part !== undefined && part !== null && part !== '')
    super(parts.length > 1 || left || right ? parts : (parts[0] ?? ''))

    const focused = reactive(false)
    this.class([
      ui.tw.button.base,
      ui.tw.button.sizes[normalizedSize],
      ui.tw.button.colors[normalizedColor][normalizedVariant],
      active ? ui.tw.button.active : '',
      disabled || loading ? ui.tw.button.disabled : '',
      () => (focused.value ? ui.tw.button.focused : ''),
    ])
    this.attr('data-color', normalizedColor)
    this.attr('data-variant', normalizedVariant)
    this.attr('data-size', normalizedSize)
    if (label) this.attr('aria-label', label)
    if (active) this.attr('aria-pressed', 'true')
    if (loading) this.attr('aria-busy', 'true')
    this.disabled(disabled || loading)
    this.on('focus', () => (focused.value = true))
    this.on('blur', () => (focused.value = false))
    if (onClick) this.on('click', onClick)
  }
}

export { Button as UIButton }
