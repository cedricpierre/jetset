import * as UI from '../../components/index.js'
import { choice, define, flag, orientation } from '../playground-controls.js'

export default {
  playground: define(
    'ToggleGroup(toggles, { label, type, orientation, disabled })',
    'Group toggle buttons visually and semantically.',
    {
      orientation: orientation(),
      disabled: flag(),
      type: choice('single', ['single', 'multiple']),
    },
    (props) =>
      new UI.ToggleGroup(
        [
          new UI.Toggle('Bold', {
            pressed: true,
          }),
          new UI.Toggle('Italic'),
          new UI.Toggle('Code'),
        ],
        props,
      ),
    'The group exposes its type as metadata; selection ownership stays with the individual toggles.',
  ),
}
