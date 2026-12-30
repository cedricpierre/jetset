import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

let nextTooltipId = 0

export class Tooltip extends Box {
  #visible

  #placement

  constructor(content, label, { placement = 'top' } = {}) {
    const visible = reactive(false)
    const placementState = reactive(placement)
    const id = `jetset-tooltip-${++nextTooltipId}`
    super(
      [
        content,
        new Box(label, 'span')
          .attr('id', id)
          .attr('role', 'tooltip')
          .class([
            ui.tw.tooltip.content,
            () => (this.#placement.value === 'bottom' ? 'bottom-auto top-[calc(100%+0.5rem)]' : ''),
            () => (this.#visible.value ? 'visible opacity-100' : 'invisible opacity-0'),
            'pointer-events-none transition-opacity',
          ]),
      ],
      'span',
    )
    this.#visible = visible
    this.#placement = placementState
    this.attr('aria-describedby', id)
    this.class(ui.tw.tooltip.base)
    this.on('mouseenter', () => (this.#visible.value = true))
    this.on('mouseleave', () => (this.#visible.value = false))
    this.on('focusin', () => (this.#visible.value = true))
    this.on('focusout', () => (this.#visible.value = false))
  }
}
