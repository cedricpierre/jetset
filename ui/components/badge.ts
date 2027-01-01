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
    super(
      [
        () => {
          const iconName = toValue(icon)
          if (toValue(dot))
            return new Box('', 'span').class([
              ui.tw.badge.dot.base,
              () => ui.tw.badge.dot[toValue(color)],
            ])
          return iconName ? new Icon(iconName).class('text-current') : leading
        },
        content,
        trailing,
      ],
      'span',
    )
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
