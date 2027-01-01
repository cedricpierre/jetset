import type { Content } from '../../dist/index.js'
import { Sidebar, type SidebarOptions } from './sidebar.js'

export class DashboardSidebar extends Sidebar {
  constructor(content: Content, options?: SidebarOptions) {
    super(content, options)
    this.attr('aria-label', 'Dashboard sidebar')
  }
}
