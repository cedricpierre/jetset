import { Box, toValue } from '../../dist/index.js'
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
      () => (toValue(orientation) === 'vertical' ? 'flex-col items-stretch' : 'flex-row'),
      { ['pointer-events-none opacity-50']: disabled },
    ])
  }
}
