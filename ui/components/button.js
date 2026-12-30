import { isReactive, Button as NativeButton, reactive, toValue } from '../../dist/index.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

export class Button extends NativeButton {
  #content

  #color

  #variant

  #size

  #loading

  #disabled

  #active

  #leadingIcon

  #trailingIcon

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
    super(content)
    this.#content = content
    this.#color = reactive(() => toValue(color) ?? 'primary')
    this.#variant = reactive(() => toValue(variant) ?? 'solid')
    this.#size = reactive(() => toValue(size) ?? 'md')
    this.#loading = reactive(() => toValue(loading) ?? false)
    this.#disabled = reactive(() => toValue(disabled) ?? false)
    this.#active = reactive(() => toValue(active) ?? false)
    this.#leadingIcon = reactive(() => toValue(leadingIcon) ?? toValue(icon) ?? toValue(leading))
    this.#trailingIcon = reactive(() => toValue(trailingIcon) ?? toValue(trailing))

    const focused = reactive(false)

    this.class([
      ui.tw.button.base,
      reactive(() => ui.tw.button.colors[this.#color.value][this.#variant.value]),
      reactive(() => ui.tw.button.sizes[this.#size.value]),
      () => (this.#active.value ? ui.tw.button.active : ''),
      () => (this.#disabled.value || this.#loading.value ? ui.tw.button.disabled : ''),
      () => (focused.value ? ui.tw.button.focused : ''),
    ])
    this.attr('data-color', this.#color)
    this.attr('data-variant', this.variant)
    this.attr('data-size', this.#size)
    if (label != null) this.attr('aria-label', label)
    this.attr('aria-pressed', () => (this.#active.value ? 'true' : null))
    this.attr('aria-busy', () => (this.#loading.value ? 'true' : null))
    this.disabled(() => this.#disabled.value || this.#loading.value)
    this.on('focus', () => (focused.value = true))
    this.on('blur', () => (focused.value = false))
    const clickHandler = isReactive(onClick) ? onClick.value : onClick
    if (clickHandler) this.on('click', clickHandler)
  }

  render() {
    return [
      () => this.#leadingContent(),
      this.#content,
      () => this.#trailingContent(),
    ]
  }

  #makeIcon(value) {
    return typeof value === 'string' ? new Icon(value).class('text-current') : value
  }

  #leadingContent() {
    if (this.#loading.value)
      return this.#makeIcon('loading').attr('aria-label', 'Loading').attr('aria-hidden', 'false')

    const value = this.#leadingIcon.value
    return value == null || value === '' ? value : this.#makeIcon(value)
  }

  #trailingContent() {
    const value = this.#trailingIcon.value
    return value == null || value === '' ? value : this.#makeIcon(value)
  }
}

export { Button as UIButton }
