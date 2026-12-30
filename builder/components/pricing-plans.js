import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PricingPlans extends Box {
  constructor(plans) {
    super(plans)
    this.style(ui.layout.grid)
  }
}
