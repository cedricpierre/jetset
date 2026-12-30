import { Box, reactive } from '../../dist/index.js'
import { Checkbox } from './checkbox.js'
import { ui } from './theme.js'

export class Switch extends Box {
  constructor(checked = false, onChange) {
    const state = reactive(checked)
    super(
      new Checkbox(state, {
        label: 'Switch',
      })
        .attr('role', 'switch')
        .on('change', () => onChange?.(state.value)),
      'label',
    )
    this.attr('aria-label', 'Switch').attr('aria-checked', () => String(state.value))
    this.style({
      ...ui.switch.base,
      backgroundColor: () =>
        state.value ? ui.switch.on.backgroundColor : ui.switch.off.backgroundColor,
    })
  }
}
