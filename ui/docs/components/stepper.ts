import * as UI from '../../components/index.js'
import { define, number, orientation } from '../playground-controls.js'

export default {
  playground: define(
    'Stepper(steps, active?, { orientation, label })',
    'Highlight the current step in a process.',
    {
      active: number(1, [0, 1, 2]),
      orientation: orientation(),
    },
    ({ active, ...options }) => new UI.Stepper(['Account', 'Profile', 'Finish'], active, options),
  ),
}
