import * as UI from '../../components/index.js'
import { define, number, text } from '../playground-controls.js'

export default {
  playground: define(
    'Heading(content, level?)',
    'A native heading with shared typography.',
    {
      content: text('Build with Jetset'),
      level: number(2, [1, 2, 3, 4, 5, 6], true),
    },
    ({ content, level }) => new UI.Heading(content, level),
  ),
}
