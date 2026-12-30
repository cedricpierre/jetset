import { Switch } from './switch.js'

export class ColorModeSwitch extends Switch {
  constructor(isDark, onToggle) {
    super(isDark, onToggle)
    this.attr('aria-label', 'Dark mode')
  }
}
