import { UIButton } from './button.js'

export class ColorModeButton extends UIButton {
  constructor(onToggle?: (event: MouseEvent) => void, mode = 'dark') {
    super(mode === 'dark' ? 'Light mode' : 'Dark mode', {
      variant: 'ghost',
    })
    if (onToggle) this.on('click', onToggle)
    this.attr('aria-label', `Switch from ${mode} mode`)
  }
}
