import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class PricingPlan extends Box {
  constructor(name: Content, price: Content, features: readonly Content[], action?: Content) {
    super(
      [
        new Box(name, 'h3').class(ui.tw.typography.h3),
        new Box(price, 'strong').class(ui.tw.typography.h1),
        ...features.map((feature) => new Box(feature, 'li')),
        action,
      ],
      'article',
    )
    this.class(ui.tw.pricingPlan)
  }
}
