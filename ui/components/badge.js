import { Box } from '../../dist/index.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

export class Badge extends Box {
  constructor(
    content,
    {
      color = 'neutral',
      variant = 'subtle',
      size = 'md',
      icon,
      dot = false,
      leading,
      trailing,
    } = {},
  ) {
    const normalizedColor = ui.tw.badge.colors[color] ? color : 'neutral'
    const normalizedVariant = ui.tw.badge.colors[normalizedColor][variant] ? variant : 'subtle'
    const leadingContent = dot
      ? new Box('', 'span').class([
          ui.tw.badge.dot.base,
          ui.tw.badge.dot[normalizedColor],
        ])
      : icon
        ? new Icon(icon).class('text-current')
        : leading
    super(
      [
        leadingContent,
        content,
        trailing,
      ].filter((part) => part !== undefined && part !== null && part !== ''),
      'span',
    )
    this.class([
      ui.tw.badge.base,
      ui.tw.badge.sizes[ui.tw.badge.sizes[size] ? size : 'md'],
      ui.tw.badge.colors[normalizedColor][normalizedVariant],
    ])
    this.attr('data-color', normalizedColor)
    this.attr('data-variant', normalizedVariant)
    this.attr('data-size', ui.tw.badge.sizes[size] ? size : 'md')
  }
}
