import { Box } from '../../dist/index.js'
import { Icon } from './icon.js'
import { colorVariant, combineOptions, mapOption, recipeKey } from './options.js'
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
    const recipe = colorVariant(color, variant, ui.tw.badge.colors, 'neutral', 'subtle')
    const resolvedSize = recipeKey(size, ui.tw.badge.sizes, 'md')
    const leadingContent = combineOptions(dot, icon, (hasDot, name) =>
      hasDot
        ? new Box('', 'span').class([
            ui.tw.badge.dot.base,
            mapOption(recipe.color, (key) => ui.tw.badge.dot[key]),
          ])
        : name
          ? new Icon(name).class('text-current')
          : leading,
    )
    super(
      [
        leadingContent,
        content,
        trailing,
      ],
      'span',
    )
    this.class([
      ui.tw.badge.base,
      mapOption(resolvedSize, (key) => ui.tw.badge.sizes[key]),
      recipe.classes,
    ])
    this.attr('data-color', recipe.color)
    this.attr('data-variant', recipe.variant)
    this.attr('data-size', resolvedSize)
  }
}
