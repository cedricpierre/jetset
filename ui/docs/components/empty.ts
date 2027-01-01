import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Empty(title, description, action, { icon })',
    'An empty state with a useful next action.',
    {
      title: text('No projects yet'),
      description: text('Create a project to get started.'),
    },
    ({ title, description }) =>
      new UI.Empty(
        title,
        description,
        new UI.Button('Create project', {
          icon: 'plus',
        }),
        {
          icon: new UI.Icon('sparkle'),
        },
      ),
  ),
}
