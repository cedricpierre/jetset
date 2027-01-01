import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Modal(content, { label, title, description, closeLabel, onClose })',
    'An accessible native dialog surface.',
    {
      title: text('Confirm changes'),
      description: text('Review the details before continuing.'),
      content: text('Your changes will be saved.'),
    },
    ({ content, ...options }) => {
      const modal = new UI.Modal(
        [new UI.Paragraph(content), new UI.Button('Close').on('click', () => modal.close())],
        options,
      )
      return new Box([new UI.Button('Open modal').on('click', () => modal.showModal()), modal])
    },
    'Open or close after mounting using showModal() and close().',
  ),
}
