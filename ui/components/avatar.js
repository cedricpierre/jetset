import { Box } from '../../dist/index.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

export class Avatar extends Box {
  constructor(
    name = '',
    { image, alt = name, text, icon, color = 'primary', size = 'md', chip = false } = {},
  ) {
    const normalizedColor = ui.avatar.colors[color] ? color : 'primary'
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
    if (alt) this.attr('aria-label', alt)
    if (!image) this.attr('role', 'img')
    this.attr('data-color', normalizedColor)
    this.class([
      ui.tw.avatar.base,
      ui.tw.avatar.sizes[size] ?? ui.tw.avatar.sizes.md,
      ui.tw.avatar.colors[normalizedColor],
      chip ? 'overflow-visible' : 'overflow-hidden',
    ])
  }
}
