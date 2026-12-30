import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class DashboardNavbar extends Box {
  constructor(content) {
    super(content, 'header')
    this.class(ui.tw.dashboard.navbar)
  }
}
