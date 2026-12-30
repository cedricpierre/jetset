import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class DashboardGroup extends Box {
  constructor(content) {
    super(content, 'div')
    this.style({
      minHeight: '100vh',
      display: 'grid',
      gridTemplateColumns: 'auto minmax(0, 1fr)',
      backgroundColor: ui.layout.app.backgroundColor,
    })
  }
}
