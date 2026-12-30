import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageColumns extends Box {
  constructor(columns) {
    super(columns, 'div')
    this.style({
      ...ui.layout.grid,
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 20rem), 1fr))',
    })
  }
}
