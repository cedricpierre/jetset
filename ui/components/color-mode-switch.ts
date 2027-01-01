import type { Value } from '../../dist/index.js'
import { Switch } from './switch.js'

export class ColorModeSwitch extends Switch {
  constructor(isDark?: Value<boolean>, onToggle?: (isDark: boolean) => void) {
    super(isDark, onToggle)
    this.attr('aria-label', 'Dark mode')
  }
}
