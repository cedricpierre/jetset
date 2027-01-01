import { Box, isReactive, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Chip extends Box {
  constructor(
    label,
    { removable = false, onRemove, color = 'neutral', variant = 'subtle', disabled = false } = {},
  ) {
    super(
      removable
        ? [
            label,
            new Box('×', 'button')
              .attr('type', 'button')
              .attr(
                'aria-label',
                isReactive(label) || typeof label === 'function'
                  ? () => `Remove ${toValue(label)}`
                  : `Remove ${label}`,
              )
              .attr('disabled', disabled)
              .class([ui.tw.chip.remove, { [ui.tw.switch.disabled]: disabled }])
              .on('click', () => {
                if (!toValue(disabled)) onRemove?.()
              }),
          ]
        : label,
      'span',
    )
    this.class([
      ui.tw.chip.base,
      () => ui.tw.badge.colors[toValue(color)]?.[toValue(variant)],
      { [ui.tw.switch.disabled]: disabled },
    ])
    this.data('color', color)
    this.data('variant', variant)
    this.attr(
      'aria-disabled',
      isReactive(disabled) || typeof disabled === 'function'
        ? () => (toValue(disabled) ? 'true' : null)
        : disabled
          ? 'true'
          : null,
    )
  }
}
