import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'DashboardSearch(value?)',
    'Render a dashboard search field.',
    {
      value: text(''),
    },
    ({ value }) => new UI.DashboardSearch(value),
  ),
}
