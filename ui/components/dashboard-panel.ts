import type { Content, Value } from '../../dist/index.js'
import { Card } from './card.js'

export class DashboardPanel extends Card {
  constructor(content: Content, { label = 'Dashboard panel' }: { label?: Value<string> } = {}) {
    super(content)
    this.attr('aria-label', label)
  }
}
