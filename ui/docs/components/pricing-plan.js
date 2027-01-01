import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PricingPlan(name, price, features, action)',
    'Present a pricing plan and its features.',
    {
      name: text('Pro'),
      price: text('$18 / month'),
    },
    ({ name, price }) =>
      new UI.PricingPlan(
        name,
        price,
        ['Unlimited projects', 'Team access', 'Priority support'],
        new UI.Button('Choose plan'),
      ),
  ),
}
