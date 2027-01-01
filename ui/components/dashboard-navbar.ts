import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class DashboardNavbar extends Box {
  constructor(content: Content) {
    super(content, 'header')
    this.class(ui.tw.dashboard.navbar)
  }
}
