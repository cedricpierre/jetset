import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Badge extends Box {
  constructor(content, { color = 'primary' } = {}) {
    super(content, 'span')
    this.style({
      ...ui.badge.base,
      ...ui.badge[color],
    })
  }
}
