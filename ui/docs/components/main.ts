import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Main(content)',
    'The main content landmark of an application.',
    {
      content: text('Main content'),
    },
    ({ content }) => new UI.Main(new UI.Card(content)).class('min-h-0'),
  ),
}
