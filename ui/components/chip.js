import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Chip extends Box {
  #color

  #variant

  #disabled

  constructor(
    label,
    { removable = false, onRemove, color = 'neutral', variant = 'subtle', disabled = false } = {},
  ) {
    const colorState = reactive(color)
    const variantState = reactive(variant)
    const disabledState = reactive(disabled)
    const normalizedColor = () =>
      ui.tw.badge.colors[colorState.value] ? colorState.value : 'neutral'
    const normalizedVariant = () =>
      ui.tw.badge.colors[normalizedColor()][variantState.value] ? variantState.value : 'subtle'
    super(
      removable
        ? [
            label,
            new Box('×', 'button')
              .attr('type', 'button')
              .attr('aria-label', `Remove ${label}`)
              .attr('disabled', disabledState)
              .class([
                ui.tw.chip.remove,
                () => (disabledState.value ? ui.tw.switch.disabled : ''),
              ])
              .on('click', () => {
                if (!disabledState.value) onRemove?.()
              }),
          ]
        : label,
      'span',
    )
    this.#color = colorState
    this.#variant = variantState
    this.#disabled = disabledState
    this.class([
      ui.tw.chip.base,
      reactive(() => {
        const color = ui.tw.badge.colors[this.#color.value] ? this.#color.value : 'neutral'
        const variant = ui.tw.badge.colors[color][this.#variant.value]
          ? this.#variant.value
          : 'subtle'
        return ui.tw.badge.colors[color][variant]
      }),
      () => (this.#disabled.value ? ui.tw.switch.disabled : ''),
    ])
    this.attr('data-color', normalizedColor)
    this.attr('data-variant', normalizedVariant)
    this.attr('aria-disabled', () => (this.#disabled.value ? 'true' : null))
  }
}
