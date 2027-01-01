import { Box, isReactive, toValue } from '../../dist/index.js'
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
    const leadingContent =
      isReactive(dot) || typeof dot === 'function' || isReactive(icon) || typeof icon === 'function'
        ? () => {
            const resolvedName = toValue(icon)
            return toValue(dot)
              ? new Box('', 'span').class([
                  ui.tw.badge.dot.base,
                  () => ui.tw.badge.dot[toValue(color)],
                ])
              : resolvedName
                ? new Icon(resolvedName).class('text-current')
                : leading
          }
        : dot
          ? new Box('', 'span').class([ui.tw.badge.dot.base, () => ui.tw.badge.dot[toValue(color)]])
          : icon
            ? new Icon(icon).class('text-current')
            : leading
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
