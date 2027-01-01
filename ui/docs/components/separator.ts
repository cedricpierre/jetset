import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define, orientation } from '../playground-controls.js'

export default {
  playground: define(
    'Separator({ orientation })',
    'Divide related regions horizontally or vertically.',
    {
      orientation: orientation(),
    },
    (props) => new Box(new UI.Separator(props)).class('grid h-20 w-full place-items-center'),
  ),
}
