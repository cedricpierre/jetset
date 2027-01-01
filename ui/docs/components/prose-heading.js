import * as UI from '../../components/index.js'
import { define, number, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseHeading(content, level?)',
    'Choose a semantically appropriate heading level.',
    {
      content: text('A clear heading'),
      level: number(2, [1, 2, 3, 4, 5, 6], true),
    },
    ({ content, level }) => new UI.ProseHeading(content, level),
  ),
}
