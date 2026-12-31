import { Box, reactive } from '../../dist/index.js'
import { mapOption } from './options.js'
import { ui } from './theme.js'

let nextTooltipId = 0

export class Tooltip extends Box {
  constructor(content, label, { placement = 'top' } = {}) {
    const visible = reactive(false)
    const id = `jetset-tooltip-${++nextTooltipId}`
    super(
      [
        content,
        new Box(label, 'span')
          .attr('id', id)
          .attr('role', 'tooltip')
          .class([
            ui.tw.tooltip.content,
            mapOption(placement, (value) =>
              value === 'bottom' ? 'bottom-auto top-[calc(100%+0.5rem)]' : '',
            ),
            mapOption(visible, (value) => (value ? 'visible opacity-100' : 'invisible opacity-0')),
            'pointer-events-none transition-opacity',
          ]),
      ],
      'span',
    )
    this.attr('aria-describedby', id)
    this.class(ui.tw.tooltip.base)
    this.on('mouseenter', () => (visible.value = true))
    this.on('mouseleave', () => (visible.value = false))
    this.on('focusin', () => (visible.value = true))
    this.on('focusout', () => (visible.value = false))
  }
}
