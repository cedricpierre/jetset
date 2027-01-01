import { Box, isReactive, reactive, toValue } from '../../dist/index.js'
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
            isReactive(placement) || typeof placement === 'function'
              ? () => (toValue(placement) === 'bottom' ? 'bottom-auto top-[calc(100%+0.5rem)]' : '')
              : placement === 'bottom'
                ? 'bottom-auto top-[calc(100%+0.5rem)]'
                : '',
            isReactive(visible) || typeof visible === 'function'
              ? () => (toValue(visible) ? 'visible opacity-100' : 'invisible opacity-0')
              : visible
                ? 'visible opacity-100'
                : 'invisible opacity-0',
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
