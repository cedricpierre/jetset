import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import type { AlertOptions } from './alert.js'
import { ui } from './theme.js'

export interface BannerOptions extends Pick<
  AlertOptions,
  'color' | 'variant' | 'action' | 'onClose'
> {
  label?: Value<string>
  icon?: Content
}

export class Banner extends Box {
  constructor(
    content: Content,
    { color = 'primary', variant = 'soft', label, icon, action, onClose }: BannerOptions = {},
  ) {
    super(
      [
        ...(icon ? [icon] : []),
        new Box(content, 'div').class('min-w-0 flex-1'),
        ...(action ? [action] : []),
        ...(onClose
          ? [
              new Box('×', 'button')
                .attr('type', 'button')
                .attr('aria-label', 'Dismiss banner')
                .class('cursor-pointer border-0 bg-transparent text-current')
                .on('click', onClose),
            ]
          : []),
      ],
      'aside',
    )
    this.class([ui.tw.banner.base, () => ui.tw.alert.colors[toValue(color)]?.[toValue(variant)]])
    this.attr('role', 'status')
    this.attr('data-ui', 'banner')
    this.attr('aria-label', label ?? (() => `Banner ${toValue(color)}`))
    this.data('color', color)
    this.data('variant', variant)
    this.attr('data-has-icon', icon ? 'true' : null)
    this.attr('data-has-action', action ? 'true' : null)
    this.attr('data-dismissible', onClose ? 'true' : null)
  }
}
