import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageCard(title, description, content)',
    'Present a concise page or feature card.',
    {
      title: text('Documentation'),
      description: text('Explore the component library.'),
      content: text('Read the guide'),
    },
    ({ title, description, content }) =>
      new UI.PageCard(
        new UI.Heading(title, 3),
        new UI.Paragraph(description),
        new UI.Button(content, {
          variant: 'ghost',
        }),
      ),
  ),
}
