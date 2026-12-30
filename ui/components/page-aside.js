import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageAside extends Box {
  constructor(content) {
    super(content, 'aside')
    this.style({
      ...ui.surface.base,
      padding: '1rem',
    })
  }
}
