import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Page extends Box {
  constructor(content) {
    super(content, 'main')
    this.style({
      ...ui.layout.page,
      display: 'grid',
      gap: '2rem',
      paddingBlock: '2rem 5rem',
    })
  }
}
