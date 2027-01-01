import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseH1(content)',
    'A level-one prose heading.',
    {
      content: text('Page title'),
    },
    ({ content }) => new UI.ProseH1(content),
  ),
}
