import { Box, reactive } from '../../dist/index.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

export class Badge extends Box {
  #color

  #variant

  #size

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
    const colorState = reactive(color)
    const variantState = reactive(variant)
    const sizeState = reactive(size)
    const normalizedColor = () =>
      ui.tw.badge.colors[colorState.value] ? colorState.value : 'neutral'
    const normalizedVariant = () =>
      ui.tw.badge.colors[normalizedColor()][variantState.value] ? variantState.value : 'subtle'
    const leadingContent = dot
      ? new Box('', 'span').class([
          ui.tw.badge.dot.base,
          ui.tw.badge.dot[normalizedColor],
        ])
      : icon
        ? new Icon(icon).class('text-current')
        : leading
    super(
      [
        leadingContent,
        content,
        trailing,
      ].filter((part) => part !== undefined && part !== null && part !== ''),
      'span',
    )
    this.#color = colorState
    this.#variant = variantState
    this.#size = sizeState
    this.class([
      ui.tw.badge.base,
      reactive(() => ui.tw.badge.sizes[this.#size.value] ?? ui.tw.badge.sizes.md),
      reactive(() => {
        const color = ui.tw.badge.colors[this.#color.value] ? this.#color.value : 'neutral'
        const variant = ui.tw.badge.colors[color][this.#variant.value]
          ? this.#variant.value
          : 'subtle'
        return ui.tw.badge.colors[color][variant]
      }),
    ])
    this.attr('data-color', normalizedColor)
    this.attr('data-variant', normalizedVariant)
    this.attr('data-size', () => (ui.tw.badge.sizes[this.#size.value] ? this.#size.value : 'md'))
  }
}
