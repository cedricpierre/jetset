import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Main extends Box {
  constructor(content) {
    super(content, 'main')
    this.style({
      ...ui.layout.page,
      minWidth: '0',
    })
  }
}
