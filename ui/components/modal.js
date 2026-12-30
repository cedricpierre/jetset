import { Dialog } from '../../dist/index.js'
import { ui } from './theme.js'

export class Modal extends Dialog {
  constructor(content, { label = 'Dialog' } = {}) {
    super(content)
    this.attr('aria-label', label)
    this.style({
      ...ui.overlay.panel,
      margin: 'auto',
      color: ui.surface.base.color,
    })
  }
}
