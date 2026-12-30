import { Separator } from './separator.js'

export class DashboardResizeHandle extends Separator {
  constructor() {
    super({
      orientation: 'vertical',
    })
    this.attr('aria-label', 'Resize panel').attr('tabindex', '0')
  }
}
