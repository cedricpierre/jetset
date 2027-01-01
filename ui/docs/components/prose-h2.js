import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseH2(content)',
    'A level-two prose heading.',
    {
      content: text('Section title'),
    },
    ({ content }) => new UI.ProseH2(content),
  ),
}
