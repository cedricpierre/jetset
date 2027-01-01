import { DashboardSearchButton } from './dashboard-search-button.js'

export class ContentSearchButton extends DashboardSearchButton {
  constructor(onClick?: (event: MouseEvent) => void) {
    super(onClick)
    this.attr('aria-label', 'Search documentation')
  }
}
