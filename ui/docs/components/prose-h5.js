import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseH5(content)',
    'A level-five prose heading.',
    {
      content: text('Detail title'),
    },
    ({ content }) => new UI.ProseH5(content),
  ),
}
