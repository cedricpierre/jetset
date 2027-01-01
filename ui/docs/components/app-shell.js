import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'AppShell(content)',
    'Application shell with the shared canvas and typography.',
    {
      content: text('Your workspace'),
    },
    ({ content }) =>
      new UI.AppShell(new UI.Card(content)).style({
        minHeight: '0',
        padding: '1rem',
      }),
  ),
}
