import { Button as NativeButton, isReactive, toValue } from '../../dist/index.js'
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
    const loadingChanges = isReactive(loading) || typeof loading === 'function'
    const startContent =
      loadingChanges || isReactive(start) || typeof start === 'function'
        ? () => {
            if (toValue(loading))
              return new Icon('loading', { label: 'Loading' }).class('text-current')
            const value = toValue(start)
            return typeof value === 'string' && value !== ''
              ? new Icon(value).class('text-current')
              : value
          }
        : loading
          ? new Icon('loading', { label: 'Loading' }).class('text-current')
          : typeof start === 'string' && start !== ''
            ? new Icon(start).class('text-current')
            : start
    const endContent =
      isReactive(end) || typeof end === 'function'
        ? () => {
            const value = toValue(end)
            return typeof value === 'string' && value !== ''
              ? new Icon(value).class('text-current')
              : value
          }
        : typeof end === 'string' && end !== ''
          ? new Icon(end).class('text-current')
          : end
    super([startContent, content, endContent])
    const unavailable =
      isReactive(disabled) || typeof disabled === 'function' || loadingChanges
        ? () => toValue(disabled) || toValue(loading)
        : disabled || loading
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
    this.attr(
      'aria-pressed',
      isReactive(active) || typeof active === 'function'
        ? () => (toValue(active) ? 'true' : null)
        : active
          ? 'true'
          : null,
    )
    this.attr(
      'aria-busy',
      loadingChanges ? () => (toValue(loading) ? 'true' : null) : loading ? 'true' : null,
    )
    this.attr('disabled', unavailable)
  }
}

export { Button as UIButton }
