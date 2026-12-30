import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Chip extends Box {
  constructor(
    label,
    { removable = false, onRemove, color = 'neutral', variant = 'subtle', disabled = false } = {},
  ) {
    const normalizedColor = ui.tw.badge.colors[color] ? color : 'neutral'
    const normalizedVariant = ui.tw.badge.colors[normalizedColor][variant] ? variant : 'subtle'
    super(
      removable
        ? [
            label,
            new Box('×', 'button')
              .attr('type', 'button')
              .attr('aria-label', `Remove ${label}`)
              .attr('disabled', disabled)
              .class([
                ui.tw.chip.remove,
                disabled ? ui.tw.switch.disabled : '',
              ])
              .on('click', () => {
                if (!disabled) onRemove?.()
              }),
          ]
        : label,
      'span',
    )
    this.class([
      ui.tw.chip.base,
      ui.tw.badge.colors[normalizedColor][normalizedVariant],
      disabled ? ui.tw.switch.disabled : '',
    ])
    this.attr('data-color', normalizedColor)
    this.attr('data-variant', normalizedVariant)
    this.attr('aria-disabled', disabled ? 'true' : null)
  }
}
