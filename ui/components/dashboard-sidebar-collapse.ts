import { Toggle } from './toggle.js'

export class DashboardSidebarCollapse extends Toggle {
  constructor(onClick: (pressed: boolean) => void) {
    super('Collapse sidebar', {
      onChange: onClick,
    })
    this.attr('aria-label', 'Collapse sidebar')
  }
}
