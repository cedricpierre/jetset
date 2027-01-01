import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseH3(content)',
    'A level-three prose heading.',
    {
      content: text('Subsection title'),
    },
    ({ content }) => new UI.ProseH3(content),
  ),
}
