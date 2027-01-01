import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseH4(content)',
    'A level-four prose heading.',
    {
      content: text('Supporting title'),
    },
    ({ content }) => new UI.ProseH4(content),
  ),
}
