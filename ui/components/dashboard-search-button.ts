import { UIButton } from './button.js'

export class DashboardSearchButton extends UIButton {
  constructor(onClick?: (event: MouseEvent) => void) {
    super('Search', {
      variant: 'outline',
    })
    if (onClick) this.on('click', onClick)
    this.attr('aria-label', 'Open search')
  }
}
