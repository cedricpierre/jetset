import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PricingPlan extends Box {
  constructor(name, price, features, action) {
    super(
      [
        new Box(name, 'h3').style(ui.typography.h3),
        new Box(price, 'strong').style(ui.typography.h1),
        ...features.map((feature) => new Box(feature, 'li')),
        action,
      ],
      'article',
    )
    this.style({
      ...ui.surface.base,
      display: 'grid',
      gap: '1rem',
      padding: '1.5rem',
    })
  }
}
