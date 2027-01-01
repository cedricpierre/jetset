import * as UI from '../../components/index.js'
import { define, orientation, text } from '../playground-controls.js'

export default {
  playground: define(
    'Splitter(start, end, { orientation })',
    'Arrange two content areas in a row or column.',
    {
      orientation: orientation(),
      start: text('First panel'),
      end: text('Second panel'),
    },
    ({ orientation, start, end }) =>
      new UI.Splitter(new UI.Card(start), new UI.Card(end), {
        orientation,
      }),
    'This layout does not implement draggable resizing.',
  ),
}
