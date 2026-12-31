import { Box } from '../../dist/index.js'
import { colorVariant, mapOption } from './options.js'
import { ui } from './theme.js'

export class Banner extends Box {
  constructor(content, { color = 'primary', variant = 'soft', label, icon, action, onClose } = {}) {
    super(
      [
        ...(icon
          ? [
              icon,
            ]
          : []),
        new Box(content, 'div').class('min-w-0 flex-1'),
        ...(action
          ? [
              action,
            ]
          : []),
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
    const recipe = colorVariant(color, variant, ui.tw.alert.colors, 'primary', 'soft')
    this.class([
      ui.tw.banner.base,
      recipe.classes,
    ])
    this.attr('role', 'status')
    this.attr('data-ui', 'banner')
    this.attr('aria-label', label ?? mapOption(recipe.color, (value) => `Banner ${value}`))
    this.attr('data-color', recipe.color)
    this.attr('data-variant', recipe.variant)
    this.attr('data-has-icon', icon ? 'true' : null)
    this.attr('data-has-action', action ? 'true' : null)
    this.attr('data-dismissible', onClose ? 'true' : null)
  }
}
