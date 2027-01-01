import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageSection(title, content, description?)',
    'Organize content in a titled section.',
    {
      title: text('Features'),
      description: text('Everything you need.'),
      content: text('A native component'),
    },
    ({ title, description, content }) =>
      new UI.PageSection(title, new UI.Card(content), description),
  ),
}
