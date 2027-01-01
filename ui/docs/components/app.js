import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'App(content)',
    'Root layout for a styled Jetset application.',
    {
      content: text('Application content'),
    },
    ({ content }) =>
      new UI.App(new UI.Card(content)).style({
        minHeight: '0',
        padding: '1rem',
      }),
  ),
}
