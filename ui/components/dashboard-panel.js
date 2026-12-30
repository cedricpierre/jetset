import { Card } from './card.js'

export class DashboardPanel extends Card {
  constructor(content, { label = 'Dashboard panel' } = {}) {
    super(content)
    this.attr('aria-label', label)
  }
}
