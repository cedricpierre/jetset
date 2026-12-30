import { Toggle } from './toggle.js'

export class DashboardSidebarCollapse extends Toggle {
  constructor(onClick) {
    super('Collapse sidebar', {
      onChange: onClick,
    })
    this.attr('aria-label', 'Collapse sidebar')
  }
}
