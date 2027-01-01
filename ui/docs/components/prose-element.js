import * as UI from '../../components/index.js'
import { choice, define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseElement(content, tag, recipe?)',
    'A generic semantic prose primitive.',
    {
      content: text('Native prose content'),
      tag: choice('strong', ['strong', 'em', 'small', 'mark'], true),
    },
    ({ content, tag }) => new UI.ProseElement(content, tag),
  ),
}
