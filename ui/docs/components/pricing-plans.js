import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PricingPlans(plans)',
    'Compare several pricing plans.',
    {
      price: text('$18 / month'),
    },
    ({ price }) =>
      new UI.PricingPlans([
        new UI.PricingPlan(
          'Starter',
          'Free',
          ['One project'],
          new UI.Button('Start', {
            variant: 'outline',
          }),
        ),
        new UI.PricingPlan('Pro', price, ['Unlimited projects'], new UI.Button('Upgrade')),
      ]),
  ),
}
