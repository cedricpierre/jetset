import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageCTA(title, description, action)',
    'Present a call to action inside a page.',
    {
      title: text('Ready to build?'),
      description: text('Start with a single widget.'),
      action: text('Get started'),
    },
    ({ title, description, action }) => new UI.PageCTA(title, description, new UI.Button(action)),
  ),
}
