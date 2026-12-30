import { Sidebar } from './sidebar.js'

export class DashboardSidebar extends Sidebar {
  constructor(content, options) {
    super(content, options)
    this.attr('aria-label', 'Dashboard sidebar')
  }
}
