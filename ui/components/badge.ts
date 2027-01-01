import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

export interface BadgeOptions {
  color?: Value<keyof typeof ui.tw.badge.colors>
  variant?: Value<keyof typeof ui.tw.badge.colors.neutral>
  size?: Value<keyof typeof ui.tw.badge.sizes>
  icon?: Value<string>
  dot?: Value<boolean>
  leading?: Content
  trailing?: Content
}

export class Badge extends Box {
  constructor(
    content: Content,
    {
      color = 'neutral',
      variant = 'subtle',
      size = 'md',
      icon,
      dot = false,
      leading,
      trailing,
    }: BadgeOptions = {},
  ) {
    const leadingContent = () => {
      const resolvedName = toValue(icon)
      return toValue(dot)
        ? new Box('', 'span').class([ui.tw.badge.dot.base, () => ui.tw.badge.dot[toValue(color)]])
        : resolvedName
          ? new Icon(resolvedName).class('text-current')
          : leading
    }
    super([leadingContent, content, trailing], 'span')
    this.class([
      ui.tw.badge.base,
      () => ui.tw.badge.sizes[toValue(size)],
      () => ui.tw.badge.colors[toValue(color)]?.[toValue(variant)],
    ])
    this.data('color', color)
    this.data('variant', variant)
    this.data('size', size)
  }
}
