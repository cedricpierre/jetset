import { Button as NativeButton } from '../../dist/index.js'
import { ui } from './theme.js'

export class Button extends NativeButton {
  constructor(content, { variant = 'outline', size = 'medium', onClick, disabled = false } = {}) {
    super(content)
    this.style({
      ...ui.button.base,
      ...ui.button.variants[variant],
      ...ui.button.sizes[size],
    })
    this.disabled(disabled)
    if (onClick) this.on('click', onClick)
  }
}

export { Button as UIButton }
