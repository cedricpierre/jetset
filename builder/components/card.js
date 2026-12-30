import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Card extends Box {
  constructor(content, { inset = false } = {}) {
    super(content, 'section')
    this.style({
      ...ui.surface.base,
      ...ui.surface.card,
      ...(inset ? ui.surface.inset : {}),
    })
  }
}
