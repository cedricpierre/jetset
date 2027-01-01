import * as UI from '../../components/index.js'
import { define, orientation } from '../playground-controls.js'

export default {
  playground: define(
    'FieldGroup(fields, { direction })',
    'Arrange related inputs together.',
    {
      direction: orientation('vertical'),
    },
    ({ direction }) =>
      new UI.FieldGroup(
        [
          new UI.Input('first', '', {
            placeholder: 'First name',
          }),
          new UI.Input('last', '', {
            placeholder: 'Last name',
          }),
        ],
        {
          direction,
        },
      ),
  ),
}
