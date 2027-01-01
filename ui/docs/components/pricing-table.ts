import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PricingTable(columns, rows)',
    'Compare plan features in a table.',
    {
      price: text('$18 / month'),
    },
    ({ price }) =>
      new UI.PricingTable(
        ['Feature', 'Starter', 'Pro'],
        [
          ['Price', 'Free', price],
          ['Projects', '1', 'Unlimited'],
          ['Support', 'Community', 'Priority'],
        ],
      ),
  ),
}
