import * as UI from '../../components/index.js'
import { choice, define } from '../playground-controls.js'

export default {
  playground: define(
    'ScrollArea(content, { maxHeight })',
    'Constrain content to a scrollable region.',
    {
      maxHeight: choice('8rem', ['5rem', '8rem', '12rem', '16rem']),
    },
    (props) =>
      new UI.ScrollArea(
        Array.from(
          {
            length: 10,
          },
          (_, i) => new UI.Card(`Activity ${i + 1}`),
        ),
        props,
      ),
  ),
}
