import * as UI from '../../components/index.js'
import { define, number } from '../playground-controls.js'

export default {
  playground: define(
    'Carousel(items?, { active, onSelect })',
    'Browse a collection of slides.',
    {
      active: number(0, [0, 1, 2]),
    },
    (props) =>
      new UI.Carousel(
        [new UI.Heading('Design', 3), new UI.Heading('Build', 3), new UI.Heading('Ship', 3)],
        props,
      ),
  ),
}
