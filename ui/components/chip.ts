import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import type { BadgeOptions } from './badge.js'
import { ui } from './theme.js'

export interface ChipOptions extends Pick<BadgeOptions, 'color' | 'variant'> {
  removable?: boolean
  onRemove?: () => void
  disabled?: Value<boolean>
}

export class Chip extends Box {
  constructor(
    label: Content,
    {
      removable = false,
      onRemove,
      color = 'neutral',
      variant = 'subtle',
      disabled = false,
    }: ChipOptions = {},
  ) {
    super(
      removable
        ? [
            label,
            new Box('×', 'button')
              .attr('type', 'button')
              .attr('aria-label', () => `Remove ${toValue(label)}`)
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
    this.attr('aria-disabled', disabled)
  }
}
