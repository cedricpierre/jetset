import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class PricingPlans extends Box {
  constructor(plans: Content) {
    super(plans)
    this.class(ui.tw.layout.grid)
  }
}
