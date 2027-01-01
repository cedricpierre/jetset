import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ContentSurround(previous, next)',
    'Link to previous and next documentation pages.',
    {
      previous: text('Previous guide'),
      next: text('Next guide'),
    },
    ({ previous, next }) =>
      new UI.ContentSurround(
        {
          label: previous,
          href: '#/docs/components',
        },
        {
          label: next,
          href: '#/docs/typography',
        },
      ),
  ),
}
