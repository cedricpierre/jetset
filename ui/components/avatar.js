import { Box, reactive } from '../../dist/index.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

export class Avatar extends Box {
  #color

  #size

  constructor(
    name = '',
    { image, alt = name, text, icon, color = 'primary', size = 'md', chip = false } = {},
  ) {
    const colorState = reactive(color)
    const sizeState = reactive(size)
    const fallback =
      text ??
      name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase()
    const visual = image
      ? new Box('', 'img').attr('src', image).attr('alt', alt).class(ui.tw.avatar.image)
      : icon
        ? new Icon(icon).class('text-current')
        : fallback
    const children = [
      visual,
    ]
    if (chip) {
      const chipColor = typeof chip === 'string' ? chip : 'success'
      children.push(
        new Box('', 'span').class([
          ui.tw.avatar.chip,
          ui.tw.avatar.chipColors[chipColor] ?? ui.tw.avatar.chipColors.success,
        ]),
      )
    }
    super(children, 'span')
    this.#color = colorState
    this.#size = sizeState
    if (alt) this.attr('aria-label', alt)
    if (!image) this.attr('role', 'img')
    this.attr('data-color', () =>
      ui.tw.avatar.colors[this.#color.value] ? this.#color.value : 'primary',
    )
    this.class([
      ui.tw.avatar.base,
      reactive(() => ui.tw.avatar.sizes[this.#size.value] ?? ui.tw.avatar.sizes.md),
      reactive(() => ui.tw.avatar.colors[this.#color.value] ?? ui.tw.avatar.colors.primary),
      chip ? 'overflow-visible' : 'overflow-hidden',
    ])
  }
}
