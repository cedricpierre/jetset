import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Page(content)',
    'Compose the content of a page.',
    {
      title: text('Project settings'),
    },
    ({ title }) =>
      new UI.Page([
        new UI.PageHeader(title, 'Manage your preferences.'),
        new UI.Card('Page content'),
      ]),
  ),
}
