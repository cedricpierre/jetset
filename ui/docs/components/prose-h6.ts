import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseH6(content)',
    'A level-six prose heading.',
    {
      content: text('Detail heading'),
    },
    ({ content }) => new UI.ProseH6(content),
  ),
}
