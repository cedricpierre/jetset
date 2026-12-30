import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class DashboardToolbar extends Box {
  constructor(content) {
    super(content, 'div')
    this.attr('role', 'toolbar')
    this.style({
      ...ui.layout.row,
      justifyContent: 'space-between',
      flexWrap: 'wrap',
    })
  }
}
