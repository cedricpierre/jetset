import { Toggle } from './toggle.js'

export class DashboardSidebarToggle extends Toggle {
  constructor(onClick: (pressed: boolean) => void) {
    super('Toggle sidebar', {
      onChange: onClick,
    })
    this.attr('aria-label', 'Toggle sidebar')
  }
}
