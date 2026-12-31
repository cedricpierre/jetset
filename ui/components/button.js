import { Button as NativeButton, reactive } from '../../dist/index.js'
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
    this.#color = reactive(color)
    this.#variant = reactive(variant)
    this.#size = reactive(size)
    this.#loading = reactive(loading)
    this.#disabled = reactive(disabled)
    this.#active = reactive(active)
    this.#leadingIcon = reactive(leadingIcon ?? icon ?? leading)
    this.#trailingIcon = reactive(trailingIcon ?? trailing)

    this.class([
      ui.tw.button.base,
      reactive(() => ui.tw.button.colors[this.#color.value][this.#variant.value]),
      reactive(() => ui.tw.button.sizes[this.#size.value]),
      () => (this.#active.value ? ui.tw.button.active : ''),
      () => (this.#disabled.value || this.#loading.value ? ui.tw.button.disabled : ''),
    ])
    this.attr('data-color', this.#color)
    this.attr('data-variant', this.#variant)
    this.attr('data-size', this.#size)
    this.attr('aria-label', label)
    this.attr('aria-pressed', () => (this.#active.value ? 'true' : null))
    this.attr('aria-busy', () => (this.#loading.value ? 'true' : null))
    this.attr('disabled', () => this.#disabled.value || this.#loading.value)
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
