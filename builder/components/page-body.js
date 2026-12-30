import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageBody extends Box {
  constructor(content) {
    super(content, 'article')
    this.style({
      ...ui.typography.p,
      maxWidth: '72ch',
    })
  }
}
