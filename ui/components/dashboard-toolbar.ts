import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class DashboardToolbar extends Box {
  constructor(content: Content) {
    super(content, 'div')
    this.attr('role', 'toolbar')
    this.class(ui.tw.dashboard.toolbar)
  }
}
