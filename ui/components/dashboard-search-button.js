import { UIButton } from './button.js'

export class DashboardSearchButton extends UIButton {
  constructor(onClick) {
    super('Search', {
      variant: 'outline',
    })
    if (onClick) this.on('click', onClick)
    this.attr('aria-label', 'Open search')
  }
}
