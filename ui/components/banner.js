import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Banner extends Box {
  #color

  #variant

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
    const colorState = reactive(color)
    const variantState = reactive(variant)
    const normalizedColor = () =>
      ui.tw.alert.colors[colorState.value] ? colorState.value : 'primary'
    this.#color = colorState
    this.#variant = variantState
    this.class([
      ui.tw.banner.base,
      reactive(() => {
        const color = ui.tw.alert.colors[this.#color.value] ? this.#color.value : 'primary'
        const variant = ui.tw.alert.colors[color][this.#variant.value]
          ? this.#variant.value
          : 'soft'
        return ui.tw.alert.colors[color][variant]
      }),
    ])
    this.attr('role', 'status')
    this.attr('data-ui', 'banner')
    this.attr('aria-label', label ?? (() => `Banner ${normalizedColor()}`))
    this.attr('data-color', normalizedColor)
    this.attr('data-has-icon', icon ? 'true' : null)
    this.attr('data-has-action', action ? 'true' : null)
    this.attr('data-dismissible', onClose ? 'true' : null)
  }
}
