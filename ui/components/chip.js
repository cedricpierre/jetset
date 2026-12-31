import { Box, toValue } from '../../dist/index.js'
import { colorVariant, mapOption } from './options.js'
import { ui } from './theme.js'

export class Chip extends Box {
  constructor(
    label,
    { removable = false, onRemove, color = 'neutral', variant = 'subtle', disabled = false } = {},
  ) {
    const recipe = colorVariant(color, variant, ui.tw.badge.colors, 'neutral', 'subtle')
    super(
      removable
        ? [
            label,
            new Box('×', 'button')
              .attr('type', 'button')
              .attr(
                'aria-label',
                mapOption(label, (value) => `Remove ${value}`),
              )
              .attr('disabled', disabled)
              .class([
                ui.tw.chip.remove,
                mapOption(disabled, (value) => (value ? ui.tw.switch.disabled : '')),
              ])
              .on('click', () => {
                if (!toValue(disabled)) onRemove?.()
              }),
          ]
        : label,
      'span',
    )
    this.class([
      ui.tw.chip.base,
      recipe.classes,
      mapOption(disabled, (value) => (value ? ui.tw.switch.disabled : '')),
    ])
    this.attr('data-color', recipe.color)
    this.attr('data-variant', recipe.variant)
    this.attr(
      'aria-disabled',
      mapOption(disabled, (value) => (value ? 'true' : null)),
    )
  }
}
