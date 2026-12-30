import { UIButton } from './button.js'

export class ColorModeButton extends UIButton {
  constructor(onToggle, mode = 'dark') {
    super(mode === 'dark' ? 'Light mode' : 'Dark mode', {
      variant: 'ghost',
      onClick: onToggle,
    })
    this.attr('aria-label', `Switch from ${mode} mode`)
  }
}
