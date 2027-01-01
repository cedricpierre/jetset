import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface ToggleGroupOptions {
  label?: Value<string>
  type?: Value<'single' | 'multiple'>
  orientation?: Value<'horizontal' | 'vertical'>
  disabled?: Value<boolean>
}

export class ToggleGroup extends Box {
  constructor(
    toggles: Content,
    {
      label = 'Options',
      type = 'single',
      orientation = 'horizontal',
      disabled = false,
    }: ToggleGroupOptions = {},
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
