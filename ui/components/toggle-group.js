import { Box } from '../../dist/index.js'
import { mapOption } from './options.js'
import { ui } from './theme.js'

export class ToggleGroup extends Box {
  constructor(
    toggles,
    { label = 'Options', type = 'single', orientation = 'horizontal', disabled = false } = {},
  ) {
    super(toggles)
    this.attr('role', 'group').attr('aria-label', label)
    this.attr('data-type', type).attr('data-orientation', orientation)
    this.attr('aria-disabled', disabled)
    this.attr('inert', disabled)
    this.class([
      ui.tw.navigation.menu,
      mapOption(orientation, (value) =>
        value === 'vertical' ? 'flex-col items-stretch' : 'flex-row',
      ),
      mapOption(disabled, (value) => (value ? 'pointer-events-none opacity-50' : '')),
    ])
  }
}
